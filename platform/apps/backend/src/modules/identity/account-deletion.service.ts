import { Injectable } from '@nestjs/common';
import type { QueryResultRow } from 'pg';
import { DatabaseService } from '../../platform/database/database.service';
import { UnitOfWork } from '../../platform/database/unit-of-work';
import { DomainError } from '../../platform/errors/domain-error';
import { currentRequestId } from '../../platform/http/request-context';
import { IDENTITY_ACCOUNT_DELETION_REQUESTED_TOPIC } from '../../platform/events/platform-events';
import { verifyPassword } from './credentials';
import { IdentityActionRateLimiter } from './identity-action-rate-limiter';

/** Grace period during which a user can cancel a pending deletion request. */
export const ACCOUNT_DELETION_GRACE_DAYS = 14;
export const ACCOUNT_DELETION_CONFIRMATION_PHRASE = 'DELETE';
const DELETION_BATCH_LIMIT = 10;

interface DeletionRow extends QueryResultRow {
  id: string;
  user_id: string;
  status: 'requested' | 'cancelled' | 'completed';
  requested_at: Date | string;
  scheduled_for: Date | string;
  resolved_at: Date | string | null;
  completed_at?: Date | string | null;
}

export interface AccountDeletionState {
  readonly id: string;
  readonly status: 'requested' | 'cancelled' | 'completed';
  readonly requestedAt: string;
  readonly scheduledFor: string;
  readonly resolvedAt: string | null;
  readonly completedAt?: string | null;
}

export interface AccountDeletionConfirmation {
  readonly password: unknown;
  readonly confirmation: unknown;
}

export interface AccountDeletionRequestOptions {
  readonly idempotencyKey?: string;
}

export interface AccountDeletionExecutionReport {
  readonly completed: number;
  readonly blockedByRetention: number;
  readonly deferred: number;
}

function toState(row: DeletionRow): AccountDeletionState {
  return {
    id: row.id,
    status: row.status,
    requestedAt: new Date(row.requested_at).toISOString(),
    scheduledFor: new Date(row.scheduled_for).toISOString(),
    resolvedAt: row.resolved_at === null ? null : new Date(row.resolved_at).toISOString(),
    ...(row.completed_at === undefined
      ? {}
      : { completedAt: row.completed_at === null ? null : new Date(row.completed_at).toISOString() }),
  };
}

function requireConfirmation(input: AccountDeletionConfirmation | undefined): string {
  if (input === undefined || input.confirmation !== ACCOUNT_DELETION_CONFIRMATION_PHRASE) {
    throw new DomainError(
      'VALIDATION_FAILED',
      `Account deletion requires an explicit confirmation value of "${ACCOUNT_DELETION_CONFIRMATION_PHRASE}".`,
    );
  }
  if (typeof input.password !== 'string' || input.password.length === 0 || input.password.length > 256) {
    throw new DomainError('UNAUTHENTICATED', 'Your current password is required to confirm account deletion.');
  }
  return input.password;
}

/**
 * P3-001 account deletion lifecycle.
 *
 * Requesting deletion requires the authenticated owner, an explicit
 * confirmation phrase and fresh password re-authentication. It is idempotent,
 * rate-limited, revokes every session and enters a 14-day cancellable grace
 * period. Completion anonymises the identity row and publishes a durable
 * erasure event so media and notifications purge their owned data through the
 * outbox; retention holds block irreversible completion until lifted.
 */
@Injectable()
export class AccountDeletionService {
  constructor(
    private readonly database: DatabaseService,
    private readonly unitOfWork: UnitOfWork,
    private readonly actionAttempts: IdentityActionRateLimiter,
  ) {}

  async requestDeletion(
    userId: string,
    currentSessionId: string,
    confirmation?: AccountDeletionConfirmation,
    options: AccountDeletionRequestOptions = {},
  ): Promise<AccountDeletionState> {
    const password = requireConfirmation(confirmation);

    const limit = await this.actionAttempts.consume('account_deletion', userId);
    if (!limit.allowed) {
      throw new DomainError('RATE_LIMITED', 'Too many account deletion attempts. Try again later.', {
        retryAfterSeconds: limit.retryAfterSeconds,
      });
    }

    const credential = await this.database.query<{ password_hash: string; account_status: string }>(
      'SELECT password_hash, account_status FROM identity_users WHERE id = $1 LIMIT 1',
      [userId],
    );
    const row = credential.rows[0];
    if (row === undefined || row.account_status === 'deleted') {
      throw new DomainError('UNAUTHENTICATED', 'The authenticated account no longer exists.');
    }
    if (!(await verifyPassword(password, row.password_hash))) {
      throw new DomainError('UNAUTHENTICATED', 'Your current password is incorrect.');
    }

    const outcome = await this.unitOfWork.run<{ state: AccountDeletionState }>(
      {
        module: 'identity',
        ...(options.idempotencyKey === undefined
          ? {}
          : { idempotencyKey: options.idempotencyKey, requestHash: `account-deletion:${userId}` }),
      },
      async (tx) => {
        const existing = await tx.query<DeletionRow>(
          `SELECT id, user_id, status, requested_at, scheduled_for, resolved_at, completed_at
             FROM identity_deletion_requests
            WHERE user_id = $1 AND status = 'requested'
            ORDER BY requested_at DESC
            LIMIT 1`,
          [userId],
        );
        if (existing.rows.length > 0) {
          return { response: { state: toState(existing.rows[0]!) } };
        }

        const inserted = await tx.query<DeletionRow>(
          `INSERT INTO identity_deletion_requests
             (user_id, status, scheduled_for, confirmation_method, confirmed_at)
           VALUES ($1, 'requested', now() + ($2 * interval '1 day'), 'password', now())
           RETURNING id, user_id, status, requested_at, scheduled_for, resolved_at, completed_at`,
          [userId, ACCOUNT_DELETION_GRACE_DAYS],
        );
        const state = toState(inserted.rows[0]!);
        await tx.query(
          `UPDATE identity_users
              SET account_status = 'deletion_pending', updated_at = now()
            WHERE id = $1 AND account_status = 'active'`,
          [userId],
        );
        // Preserve the current session during the grace period so the owner can inspect or cancel deletion.
        // All other sessions are revoked immediately.
        const revoked = await tx.query<{ id: string }>(
          `UPDATE identity_sessions
              SET revoked_at = now()
            WHERE user_id = $1 AND id <> $2 AND revoked_at IS NULL
            RETURNING id`,
          [userId, currentSessionId],
        );
        await tx.query(
          `INSERT INTO identity_audit_events (actor_user_id, event_type, request_id, metadata)
           VALUES ($1, 'identity.account_deletion_requested', $2, $3::jsonb)`,
          [
            userId,
            currentRequestId(),
            JSON.stringify({
              deletionRequestId: state.id,
              scheduledFor: state.scheduledFor,
              confirmationMethod: 'password',
              revokedSessions: revoked.rows.length,
            }),
          ],
        );
        return { response: { state } };
      },
    );
    return outcome.response.state;
  }

  async cancelDeletion(userId: string): Promise<AccountDeletionState> {
    const outcome = await this.unitOfWork.run<{ state: AccountDeletionState }>(
      { module: 'identity' },
      async (tx) => {
        const updated = await tx.query<DeletionRow>(
          `UPDATE identity_deletion_requests
              SET status = 'cancelled', resolved_at = now(), updated_at = now()
            WHERE user_id = $1 AND status = 'requested'
            RETURNING id, user_id, status, requested_at, scheduled_for, resolved_at, completed_at`,
          [userId],
        );
        // Foreign or unknown deletion requests are indistinguishable: the
        // lookup is always scoped by the authenticated user id.
        if (updated.rows.length === 0) {
          throw new DomainError('NOT_FOUND', 'No pending account deletion request.');
        }
        const state = toState(updated.rows[0]!);
        await tx.query(
          `UPDATE identity_users
              SET account_status = 'active', updated_at = now()
            WHERE id = $1 AND account_status = 'deletion_pending'`,
          [userId],
        );
        await tx.query(
          `INSERT INTO identity_audit_events (actor_user_id, event_type, request_id, metadata)
           VALUES ($1, 'identity.account_deletion_cancelled', $2, $3::jsonb)`,
          [userId, currentRequestId(), JSON.stringify({ deletionRequestId: state.id })],
        );
        return { response: { state } };
      },
    );
    return outcome.response.state;
  }

  async getDeletionStatus(userId: string): Promise<{ active: AccountDeletionState | null }> {
    const result = await this.database.query<DeletionRow>(
      `SELECT id, user_id, status, requested_at, scheduled_for, resolved_at, completed_at
         FROM identity_deletion_requests
        WHERE user_id = $1 AND status = 'requested'
        ORDER BY requested_at DESC
        LIMIT 1`,
      [userId],
    );
    return { active: result.rows.length > 0 ? toState(result.rows[0]!) : null };
  }

  /**
   * Completes due deletion requests. Safe to invoke repeatedly and from
   * multiple workers because due rows are locked with SKIP LOCKED. Retention
   * holds are never silently bypassed: held requests are left pending and
   * counted for operator follow-up.
   */
  async executeDueDeletions(limit: number = DELETION_BATCH_LIMIT): Promise<AccountDeletionExecutionReport> {
    const bounded = Math.max(1, Math.min(Math.trunc(limit), DELETION_BATCH_LIMIT));
    const blockedResult = await this.database.query<{ count: string }>(
      `SELECT count(*)::text AS count
         FROM identity_deletion_requests d
         JOIN identity_users u ON u.id = d.user_id
        WHERE d.status = 'requested'
          AND d.scheduled_for <= now()
          AND (d.retention_hold = true OR u.retention_hold = true)`,
    );
    const blockedByRetention = Number(blockedResult.rows[0]?.count ?? '0');

    const outcome = await this.unitOfWork.run<{ completed: number }>(
      { module: 'identity' },
      async (tx) => {
        const due = await tx.query<DeletionRow>(
          `SELECT d.id, d.user_id, d.status, d.requested_at, d.scheduled_for, d.resolved_at, d.completed_at
             FROM identity_deletion_requests d
             JOIN identity_users u ON u.id = d.user_id
            WHERE d.status = 'requested'
              AND d.scheduled_for <= now()
              AND d.retention_hold = false
              AND u.retention_hold = false
              AND u.account_status <> 'deleted'
            ORDER BY d.scheduled_for
            LIMIT $1
            FOR UPDATE OF d SKIP LOCKED`,
          [bounded],
        );

        const events: Array<{ topic: string; payload: Record<string, unknown>; idempotencyKey: string; headers: Record<string, string> }> = [];
        for (const request of due.rows) {
          const anonymizedEmail = `deleted+${request.user_id}@deleted.invalid`;
          const updatedUser = await tx.query(
            `UPDATE identity_users
                SET email = $2,
                    email_normalized = $2,
                    password_hash = 'disabled$account$deleted',
                    role = 'member',
                    email_verified_at = NULL,
                    account_status = 'deleted',
                    deleted_at = now(),
                    updated_at = now()
              WHERE id = $1 AND account_status <> 'deleted'
              RETURNING id`,
            [request.user_id, anonymizedEmail],
          );
          if (updatedUser.rowCount === 0) continue;

          const revoked = await tx.query<{ id: string }>(
            `UPDATE identity_sessions SET revoked_at = now()
              WHERE user_id = $1 AND revoked_at IS NULL RETURNING id`,
            [request.user_id],
          );
          await tx.query('DELETE FROM identity_mfa_factors WHERE user_id = $1', [request.user_id]);
          await tx.query('DELETE FROM identity_action_tokens WHERE user_id = $1', [request.user_id]);
          await tx.query('DELETE FROM identity_step_up_challenges WHERE user_id = $1', [request.user_id]);

          const completed = await tx.query(
            `UPDATE identity_deletion_requests
                SET status = 'completed', resolved_at = now(), completed_at = now(),
                    propagation_status = $2::jsonb, updated_at = now()
              WHERE id = $1 AND status = 'requested'
              RETURNING id`,
            [
              request.id,
              JSON.stringify({ identity: 'completed', downstream: 'outbox_dispatched' }),
            ],
          );
          if (completed.rowCount === 0) continue;

          await tx.query(
            `INSERT INTO identity_audit_events (actor_user_id, event_type, request_id, metadata)
             VALUES ($1, 'identity.account_deletion_completed', $2, $3::jsonb)`,
            [
              null,
              currentRequestId(),
              JSON.stringify({ deletionRequestId: request.id, revokedSessions: revoked.rows.length }),
            ],
          );
          events.push({
            topic: IDENTITY_ACCOUNT_DELETION_REQUESTED_TOPIC,
            payload: { userId: request.user_id, deletionRequestId: request.id },
            idempotencyKey: `identity.account.deletion_requested:${request.id}`,
            headers: { 'fynx-module': 'identity' },
          });
        }
        return { response: { completed: events.length }, events };
      },
    );

    const remaining = await this.database.query<{ count: string }>(
      `SELECT count(*)::text AS count
         FROM identity_deletion_requests
        WHERE status = 'requested' AND scheduled_for <= now()`,
    );
    const deferred = Math.max(0, Number(remaining.rows[0]?.count ?? '0') - blockedByRetention);
    return { completed: outcome.response.completed, blockedByRetention, deferred };
  }
}

import { Injectable } from '@nestjs/common';
import type { QueryResultRow } from 'pg';
import { DatabaseService } from '../../platform/database/database.service';
import { UnitOfWork } from '../../platform/database/unit-of-work';
import { DomainError } from '../../platform/errors/domain-error';
import { currentRequestId } from '../../platform/http/request-context';

/** Grace period during which a user can cancel a pending deletion request. */
export const ACCOUNT_DELETION_GRACE_DAYS = 14;

interface DeletionRow extends QueryResultRow {
  id: string;
  status: 'requested' | 'cancelled' | 'completed';
  requested_at: Date | string;
  scheduled_for: Date | string;
  resolved_at: Date | string | null;
}

export interface AccountDeletionState {
  readonly id: string;
  readonly status: 'requested' | 'cancelled' | 'completed';
  readonly requestedAt: string;
  readonly scheduledFor: string;
  readonly resolvedAt: string | null;
}

function toState(row: DeletionRow): AccountDeletionState {
  return {
    id: row.id,
    status: row.status,
    requestedAt: new Date(row.requested_at).toISOString(),
    scheduledFor: new Date(row.scheduled_for).toISOString(),
    resolvedAt: row.resolved_at === null ? null : new Date(row.resolved_at).toISOString(),
  };
}

/**
 * P2-008 account deletion interface.
 *
 * This exposes the user-initiated request, cancellation and status part of the
 * retention/deletion contract. Actual destructive erasure across every module
 * that holds user data is deliberately NOT performed here: each owning module
 * (media, notifications, marketplace/orders/ledger once implemented) must
 * expose and execute its own erasure step under a single audited workflow, and
 * financial/legal retention holds must be resolved by the Project Owner/legal
 * before irreversible deletion runs. Until that executor exists, a request
 * remains 'requested' and no data is silently removed.
 */
@Injectable()
export class AccountDeletionService {
  constructor(
    private readonly database: DatabaseService,
    private readonly unitOfWork: UnitOfWork,
  ) {}

  async requestDeletion(userId: string): Promise<AccountDeletionState> {
    const outcome = await this.unitOfWork.run<{ state: AccountDeletionState }>(
      { module: 'identity' },
      async (tx) => {
        const existing = await tx.query<DeletionRow>(
          `SELECT id, status, requested_at, scheduled_for, resolved_at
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
          `INSERT INTO identity_deletion_requests (user_id, status, scheduled_for)
           VALUES ($1, 'requested', now() + ($2 * interval '1 day'))
           RETURNING id, status, requested_at, scheduled_for, resolved_at`,
          [userId, ACCOUNT_DELETION_GRACE_DAYS],
        );
        const state = toState(inserted.rows[0]!);
        await tx.query(
          `INSERT INTO identity_audit_events (actor_user_id, event_type, request_id, metadata)
           VALUES ($1, 'identity.account_deletion_requested', $2, $3::jsonb)`,
          [
            userId,
            currentRequestId(),
            JSON.stringify({ deletionRequestId: state.id, scheduledFor: state.scheduledFor }),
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
            RETURNING id, status, requested_at, scheduled_for, resolved_at`,
          [userId],
        );
        // Foreign or unknown deletion requests are indistinguishable: the
        // lookup is always scoped by the authenticated user id.
        if (updated.rows.length === 0) {
          throw new DomainError('NOT_FOUND', 'No pending account deletion request.');
        }
        const state = toState(updated.rows[0]!);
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
      `SELECT id, status, requested_at, scheduled_for, resolved_at
         FROM identity_deletion_requests
        WHERE user_id = $1 AND status = 'requested'
        ORDER BY requested_at DESC
        LIMIT 1`,
      [userId],
    );
    return { active: result.rows.length > 0 ? toState(result.rows[0]!) : null };
  }
}

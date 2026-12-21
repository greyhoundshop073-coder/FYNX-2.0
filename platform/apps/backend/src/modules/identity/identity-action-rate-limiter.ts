import { Injectable } from '@nestjs/common';
import { UnitOfWork } from '../../platform/database/unit-of-work';
import { EnvService } from '../../platform/env';
import { hashLoginIdentifier } from './credentials';

export type IdentityActionScope = 'email_verification' | 'password_recovery' | 'account_deletion';

const MAX_REQUESTS_PER_WINDOW = 5;
const WINDOW_MINUTES = 60;
const COOLDOWN_MINUTES = 30;
const RECORD_RETENTION_HOURS = 24;

export interface ActionLimitDecision {
  readonly allowed: boolean;
  readonly attempts: number;
  readonly remaining: number;
  readonly retryAfterSeconds: number;
}

/**
 * Abuse limiter for account-recovery and verification requests. Records are
 * keyed by HMAC pseudonyms so neither email addresses nor user ids are stored
 * in plaintext, and the limiter is duplicate-safe under concurrent requests via
 * a single atomic upsert.
 */
@Injectable()
export class IdentityActionRateLimiter {
  private readonly secret: string;

  constructor(
    private readonly unitOfWork: UnitOfWork,
    envService: EnvService,
  ) {
    this.secret = envService.env.identityRateLimitSecret;
  }

  identifierHash(scope: IdentityActionScope, subject: string): string {
    return hashLoginIdentifier(`${scope}:${subject}`, this.secret);
  }

  async consume(scope: IdentityActionScope, subject: string): Promise<ActionLimitDecision> {
    const identifierHash = this.identifierHash(scope, subject);
    const outcome = await this.unitOfWork.run<ActionLimitDecision>({ module: 'identity' }, async (tx) => {
      const result = await tx.query<{ request_attempts: number; blocked: boolean; retry_after: number }>(
        `INSERT INTO identity_action_attempts
           (scope, identifier_hash, request_attempts, window_started_at, blocked_until, expires_at, updated_at)
         VALUES ($1, $2, 1, now(), NULL, now() + make_interval(hours => $5), now())
         ON CONFLICT (scope, identifier_hash) DO UPDATE
         SET
           window_started_at = CASE
             WHEN identity_action_attempts.blocked_until > now()
               THEN identity_action_attempts.window_started_at
             WHEN identity_action_attempts.window_started_at <= now() - make_interval(mins => $3)
               OR identity_action_attempts.blocked_until IS NOT NULL
               THEN now()
             ELSE identity_action_attempts.window_started_at
           END,
           request_attempts = CASE
             WHEN identity_action_attempts.blocked_until > now()
               THEN identity_action_attempts.request_attempts + 1
             WHEN identity_action_attempts.window_started_at <= now() - make_interval(mins => $3)
               OR identity_action_attempts.blocked_until IS NOT NULL
               THEN 1
             ELSE identity_action_attempts.request_attempts + 1
           END,
           blocked_until = CASE
             WHEN identity_action_attempts.blocked_until > now()
               THEN identity_action_attempts.blocked_until
             WHEN identity_action_attempts.window_started_at <= now() - make_interval(mins => $3)
               OR identity_action_attempts.blocked_until IS NOT NULL
               THEN NULL
             WHEN identity_action_attempts.request_attempts + 1 >= $4
               THEN now() + make_interval(mins => $6)
             ELSE NULL
           END,
           expires_at = now() + make_interval(hours => $5),
           updated_at = now()
         RETURNING request_attempts,
                   (blocked_until IS NOT NULL AND blocked_until > now()) AS blocked,
                   GREATEST(1, CEIL(EXTRACT(EPOCH FROM (COALESCE(blocked_until, now()) - now()))))::int AS retry_after`,
        [scope, identifierHash, WINDOW_MINUTES, MAX_REQUESTS_PER_WINDOW, RECORD_RETENTION_HOURS, COOLDOWN_MINUTES],
      );
      const row = result.rows[0];
      if (!row) throw new Error('Identity action rate-limit record was not returned.');
      return {
        response: {
          allowed: !row.blocked,
          attempts: row.request_attempts,
          remaining: row.blocked ? 0 : Math.max(0, MAX_REQUESTS_PER_WINDOW - row.request_attempts),
          retryAfterSeconds: row.blocked ? row.retry_after : 0,
        },
      };
    });
    return outcome.response;
  }
}

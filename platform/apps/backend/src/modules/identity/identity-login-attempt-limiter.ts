import { Injectable } from '@nestjs/common';
import { UnitOfWork } from '../../platform/database/unit-of-work';
import { EnvService } from '../../platform/env';
import { hashLoginIdentifier } from './credentials';

const FAILED_ATTEMPT_LIMIT = 8;
const FAILURE_WINDOW_MINUTES = 15;
const COOLDOWN_MINUTES = 2;
const RECORD_RETENTION_HOURS = 24;
const PRUNE_BATCH_SIZE = 100;

@Injectable()
export class IdentityLoginAttemptLimiter {
  private readonly secret: string;

  constructor(
    private readonly unitOfWork: UnitOfWork,
    envService: EnvService,
  ) {
    this.secret = envService.env.identityRateLimitSecret;
  }

  retryAfterSeconds(): number {
    return COOLDOWN_MINUTES * 60;
  }

  identifierHash(email: string): string {
    return hashLoginIdentifier(email, this.secret);
  }

  async isCoolingDown(email: string): Promise<boolean> {
    const identifierHash = this.identifierHash(email);

    // Bounded opportunistic cleanup keeps the table from growing indefinitely
    // without a separate cron service or a new paid worker dependency. Both
    // pruning and reads stay inside the identity module's transaction boundary.
    const outcome = await this.unitOfWork.run({ module: 'identity' }, async (tx) => {
      await tx.query(
        `WITH expired AS (
           SELECT identifier_hash
             FROM identity_login_attempts
            WHERE expires_at <= now()
            ORDER BY expires_at
            LIMIT $1
         )
         DELETE FROM identity_login_attempts AS attempts
          USING expired
          WHERE attempts.identifier_hash = expired.identifier_hash`,
        [PRUNE_BATCH_SIZE],
      );

      const result = await tx.query<{ cooling_down: boolean }>(
        `SELECT (blocked_until > now()) AS cooling_down
           FROM identity_login_attempts
          WHERE identifier_hash = $1
            AND window_started_at > now() - make_interval(mins => $2)
          LIMIT 1`,
        [identifierHash, FAILURE_WINDOW_MINUTES],
      );
      return { response: result.rows[0]?.cooling_down === true };
    });
    return outcome.response;
  }

  async recordFailure(email: string): Promise<void> {
    await this.unitOfWork.run({ module: 'identity' }, async (tx) => {
      await tx.query(
        `INSERT INTO identity_login_attempts
           (identifier_hash, window_started_at, failed_attempts, blocked_until, expires_at)
         VALUES ($1, now(), 1, NULL, now() + make_interval(hours => $2))
         ON CONFLICT (identifier_hash) DO UPDATE
         SET
           window_started_at = CASE
             WHEN identity_login_attempts.window_started_at
                  <= now() - make_interval(mins => $3)
               THEN now()
             ELSE identity_login_attempts.window_started_at
           END,
           failed_attempts = CASE
             WHEN identity_login_attempts.window_started_at
                  <= now() - make_interval(mins => $3)
               THEN 1
             ELSE identity_login_attempts.failed_attempts + 1
           END,
           blocked_until = CASE
             WHEN (
               CASE
                 WHEN identity_login_attempts.window_started_at
                      <= now() - make_interval(mins => $3)
                   THEN 1
                 ELSE identity_login_attempts.failed_attempts + 1
               END
             ) >= $4
               THEN now() + make_interval(mins => $5)
             ELSE NULL
           END,
           expires_at = now() + make_interval(hours => $2),
           updated_at = now()`,
        [
          this.identifierHash(email),
          RECORD_RETENTION_HOURS,
          FAILURE_WINDOW_MINUTES,
          FAILED_ATTEMPT_LIMIT,
          COOLDOWN_MINUTES,
        ],
      );
      return { response: undefined };
    });
  }
}

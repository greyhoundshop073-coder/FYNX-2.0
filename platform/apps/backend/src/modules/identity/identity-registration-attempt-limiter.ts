import { Injectable } from '@nestjs/common';
import { UnitOfWork } from '../../platform/database/unit-of-work';
import { EnvService } from '../../platform/env';
import { hashLoginIdentifier } from './credentials';

const REGISTRATION_ATTEMPT_LIMIT = 5;
const REGISTRATION_WINDOW_MINUTES = 60;
const REGISTRATION_COOLDOWN_MINUTES = 30;
const RECORD_RETENTION_HOURS = 24;
const PRUNE_BATCH_SIZE = 100;

interface RegistrationAttemptRow {
  registration_attempts: number;
  blocked_until: Date | string | null;
  blocked: boolean;
}

export interface RegistrationAttemptDecision {
  readonly allowed: boolean;
  readonly retryAfterSeconds: number | null;
}

/**
 * PostgreSQL is the shared source of truth so independent API replicas cannot
 * each grant a fresh in-memory registration allowance. The identifier is an
 * HMAC pseudonym; raw email addresses and forwarded-IP headers are not stored.
 */
@Injectable()
export class IdentityRegistrationAttemptLimiter {
  private readonly secret: string;

  constructor(
    private readonly unitOfWork: UnitOfWork,
    envService: EnvService,
  ) {
    this.secret = envService.env.identityRateLimitSecret;
  }

  async consume(email: string): Promise<RegistrationAttemptDecision> {
    const identifierHash = hashLoginIdentifier(email, this.secret);
    const outcome = await this.unitOfWork.run<RegistrationAttemptDecision>({ module: 'identity' }, async (tx) => {
      await tx.query(
        `WITH expired AS (
           SELECT identifier_hash
             FROM identity_registration_attempts
            WHERE expires_at <= now()
            ORDER BY expires_at
            LIMIT $1
         )
         DELETE FROM identity_registration_attempts AS attempts
          USING expired
          WHERE attempts.identifier_hash = expired.identifier_hash`,
        [PRUNE_BATCH_SIZE],
      );

      const result = await tx.query<RegistrationAttemptRow>(
        `INSERT INTO identity_registration_attempts
           (identifier_hash, window_started_at, registration_attempts, blocked_until, expires_at)
         VALUES ($1, now(), 1, NULL, now() + make_interval(hours => $2))
         ON CONFLICT (identifier_hash) DO UPDATE
         SET
           window_started_at = CASE
             WHEN identity_registration_attempts.blocked_until > now()
               THEN identity_registration_attempts.window_started_at
             WHEN identity_registration_attempts.window_started_at
                    <= now() - make_interval(mins => $3)
               OR identity_registration_attempts.blocked_until <= now()
               THEN now()
             ELSE identity_registration_attempts.window_started_at
           END,
           registration_attempts = CASE
             WHEN identity_registration_attempts.blocked_until > now()
               THEN identity_registration_attempts.registration_attempts + 1
             WHEN identity_registration_attempts.window_started_at
                    <= now() - make_interval(mins => $3)
               OR identity_registration_attempts.blocked_until <= now()
               THEN 1
             ELSE identity_registration_attempts.registration_attempts + 1
           END,
           blocked_until = CASE
             WHEN identity_registration_attempts.blocked_until > now()
               THEN identity_registration_attempts.blocked_until
             WHEN identity_registration_attempts.window_started_at
                    <= now() - make_interval(mins => $3)
               OR identity_registration_attempts.blocked_until <= now()
               THEN NULL
             WHEN identity_registration_attempts.registration_attempts + 1 >= $4
               THEN now() + make_interval(mins => $5)
             ELSE NULL
           END,
           expires_at = now() + make_interval(hours => $2),
           updated_at = now()
         RETURNING registration_attempts, blocked_until,
           (blocked_until > now() AND registration_attempts > $4) AS blocked`,
        [
          identifierHash,
          RECORD_RETENTION_HOURS,
          REGISTRATION_WINDOW_MINUTES,
          REGISTRATION_ATTEMPT_LIMIT,
          REGISTRATION_COOLDOWN_MINUTES,
        ],
      );
      const row = result.rows[0];
      if (row === undefined) {
        throw new Error('Registration throttle did not return its updated state.');
      }
      if (!row.blocked) return { response: { allowed: true, retryAfterSeconds: null } };

      const blockedUntilMs = row.blocked_until instanceof Date
        ? row.blocked_until.getTime()
        : Date.parse(String(row.blocked_until));
      return {
        response: {
          allowed: false,
          retryAfterSeconds: Number.isFinite(blockedUntilMs)
            ? Math.max(1, Math.ceil((blockedUntilMs - Date.now()) / 1000))
            : REGISTRATION_COOLDOWN_MINUTES * 60,
        },
      };
    });
    return outcome.response;
  }
}

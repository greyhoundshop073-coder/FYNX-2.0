import { Injectable } from '@nestjs/common';
import { randomBytes } from 'node:crypto';
import { DatabaseService } from '../../platform/database/database.service';
import { UnitOfWork } from '../../platform/database/unit-of-work';
import { DomainError } from '../../platform/errors/domain-error';
import { currentRequestId } from '../../platform/http/request-context';
import { NOTIFICATION_RECORD_REQUESTED_TOPIC } from '../../platform/events/platform-events';
import { IdentityLoginAttemptLimiter } from './identity-login-attempt-limiter';
import { IdentityRegistrationAttemptLimiter } from './identity-registration-attempt-limiter';
import { hashPassword, hashSessionToken, normalizeEmail, validatePassword, verifyPassword } from './credentials';

const SESSION_LIFETIME_MS = 30 * 24 * 60 * 60 * 1000;
// Compute a process-local dummy digest once so unknown email addresses still
// incur the same scrypt verification work as known accounts.
const DUMMY_PASSWORD_HASH = hashPassword(randomBytes(32).toString('base64url'));

export interface PublicIdentity {
  id: string;
  email: string;
  role: 'member' | 'support' | 'admin';
  createdAt: string;
}

export interface SessionGrant {
  accessToken: string;
  tokenType: 'Bearer';
  expiresAt: string;
  user: PublicIdentity;
}

export interface IdentitySessionSummary {
  id: string;
  createdAt: string;
  expiresAt: string;
  isCurrent: boolean;
}

interface IdentityRow {
  id: string;
  email: string;
  role: 'member' | 'support' | 'admin';
  created_at: Date | string;
}

interface CredentialRow extends IdentityRow {
  password_hash: string;
}

function publicIdentity(row: IdentityRow): PublicIdentity {
  return {
    id: row.id,
    email: row.email,
    role: row.role,
    createdAt: new Date(row.created_at).toISOString(),
  };
}

function invalidCredentials(): DomainError {
  return new DomainError('UNAUTHENTICATED', 'Email or password is incorrect.');
}

@Injectable()
export class IdentityService {
  constructor(
    private readonly database: DatabaseService,
    private readonly unitOfWork: UnitOfWork,
    private readonly loginAttempts: IdentityLoginAttemptLimiter,
    private readonly registrationAttempts: IdentityRegistrationAttemptLimiter,
  ) {}

  async register(emailInput: unknown, passwordInput: unknown): Promise<SessionGrant> {
    let email: string;
    try {
      email = normalizeEmail(emailInput);
      validatePassword(passwordInput);
    } catch (error) {
      throw new DomainError('VALIDATION_FAILED', error instanceof Error ? error.message : 'Invalid credentials.');
    }

    const registrationLimit = await this.registrationAttempts.consume(email);
    if (!registrationLimit.allowed) {
      throw new DomainError(
        'RATE_LIMITED',
        'Too many account creation attempts. Try again later.',
        { retryAfterSeconds: registrationLimit.retryAfterSeconds },
      );
    }

    const passwordHash = await hashPassword(passwordInput);
    const accessToken = randomBytes(32).toString('base64url');
    const tokenHash = hashSessionToken(accessToken);
    const expiresAt = new Date(Date.now() + SESSION_LIFETIME_MS);

    try {
      const outcome = await this.unitOfWork.run<{ user: PublicIdentity }>({ module: 'identity' }, async (tx) => {
        const inserted = await tx.query<IdentityRow>(
          `INSERT INTO identity_users (email, email_normalized, password_hash, role)
           VALUES ($1, $1, $2, 'member')
           RETURNING id, email, role, created_at`,
          [email, passwordHash],
        );
        const user = inserted.rows[0];
        if (!user) throw new DomainError('INTERNAL', 'Account creation did not return an identity.');
        await tx.query(
          'INSERT INTO identity_sessions (user_id, token_hash, expires_at) VALUES ($1, $2, $3)',
          [user.id, tokenHash, expiresAt],
        );
        await tx.query(
          `INSERT INTO identity_audit_events (actor_user_id, event_type, request_id, metadata)
           VALUES ($1, 'identity.registered', $2, '{}'::jsonb)`,
          [user.id, currentRequestId()],
        );
        return { response: { user: publicIdentity(user) } };
      });
      return { accessToken, tokenType: 'Bearer', expiresAt: expiresAt.toISOString(), user: outcome.response.user };
    } catch (error) {
      if (typeof error === 'object' && error !== null && 'code' in error && error.code === '23505') {
        throw new DomainError('CONFLICT', 'An account with this email address already exists.');
      }
      throw error;
    }
  }

  async login(emailInput: unknown, passwordInput: unknown): Promise<SessionGrant> {
    let email: string;
    try {
      email = normalizeEmail(emailInput);
      validatePassword(passwordInput);
    } catch {
      throw invalidCredentials();
    }

    if (await this.loginAttempts.isCoolingDown(email)) {
      // Preserve the generic failure path and similar password-work timing
      // without disclosing whether an account exists or is throttled.
      await verifyPassword(passwordInput, await DUMMY_PASSWORD_HASH);
      throw invalidCredentials();
    }

    const result = await this.database.query<CredentialRow>(
      `SELECT id, email, role, created_at, password_hash
         FROM identity_users
        WHERE email_normalized = $1
        LIMIT 1`,
      [email],
    );
    const user = result.rows[0];
    const passwordHash = user?.password_hash ?? (await DUMMY_PASSWORD_HASH);
    const passwordMatches = await verifyPassword(passwordInput, passwordHash);
    if (!user || !passwordMatches) {
      await this.loginAttempts.recordFailure(email);
      throw invalidCredentials();
    }

    const accessToken = randomBytes(32).toString('base64url');
    const tokenHash = hashSessionToken(accessToken);
    const expiresAt = new Date(Date.now() + SESSION_LIFETIME_MS);
    const loginIdentifierHash = this.loginAttempts.identifierHash(email);
    await this.unitOfWork.run({ module: 'identity' }, async (tx) => {
      const session = await tx.query<{ id: string }>(
        'INSERT INTO identity_sessions (user_id, token_hash, expires_at) VALUES ($1, $2, $3) RETURNING id',
        [user.id, tokenHash, expiresAt],
      );
      const sessionId = session.rows[0]?.id;
      if (sessionId === undefined) {
        throw new DomainError('INTERNAL', 'The authenticated session could not be persisted.');
      }
      await tx.query('UPDATE identity_users SET last_login_at = now(), updated_at = now() WHERE id = $1', [user.id]);
      await tx.query('DELETE FROM identity_login_attempts WHERE identifier_hash = $1', [loginIdentifierHash]);
      await tx.query(
        `INSERT INTO identity_audit_events (actor_user_id, event_type, request_id, metadata)
         VALUES ($1, 'identity.login_succeeded', $2, '{}'::jsonb)`,
        [user.id, currentRequestId()],
      );
      return {
        response: undefined,
        events: [{
          topic: NOTIFICATION_RECORD_REQUESTED_TOPIC,
          payload: {
            recipientUserId: user.id,
            type: 'security.sign_in',
            actorUserId: user.id,
            targetId: user.id,
            // One security notification per newly created session; no email,
            // bearer token, IP address, device fingerprint or credential data.
            dedupeKey: `security-sign-in:${sessionId}`,
          },
          idempotencyKey: `identity.security_sign_in:${sessionId}`,
          headers: { 'fynx-module': 'identity' },
        }],
      };
    });

    return { accessToken, tokenType: 'Bearer', expiresAt: expiresAt.toISOString(), user: publicIdentity(user) };
  }

  async authenticate(authorization: string | undefined): Promise<{ user: PublicIdentity; sessionId: string }> {
    if (!authorization || !authorization.startsWith('Bearer ')) throw invalidCredentials();
    const token = authorization.slice(7).trim();
    if (!/^[A-Za-z0-9_-]{40,64}$/.test(token)) throw invalidCredentials();

    const result = await this.database.query<IdentityRow & { session_id: string }>(
      `SELECT u.id, u.email, u.role, u.created_at, s.id AS session_id
         FROM identity_sessions s
         JOIN identity_users u ON u.id = s.user_id
        WHERE s.token_hash = $1
          AND s.revoked_at IS NULL
          AND s.expires_at > now()
        LIMIT 1`,
      [hashSessionToken(token)],
    );
    const row = result.rows[0];
    if (!row) throw invalidCredentials();
    return { user: publicIdentity(row), sessionId: row.session_id };
  }

  async listSessions(userId: string, currentSessionId: string): Promise<IdentitySessionSummary[]> {
    const result = await this.database.query<{
      id: string;
      created_at: Date | string;
      expires_at: Date | string;
    }>(
      `SELECT id, created_at, expires_at
         FROM identity_sessions
        WHERE user_id = $1
          AND revoked_at IS NULL
          AND expires_at > now()
        ORDER BY created_at DESC`,
      [userId],
    );
    return result.rows.map((row) => ({
      id: row.id,
      createdAt: new Date(row.created_at).toISOString(),
      expiresAt: new Date(row.expires_at).toISOString(),
      isCurrent: row.id === currentSessionId,
    }));
  }

  async revokeOtherSession(userId: string, sessionId: string, currentSessionId: string): Promise<boolean> {
    // Session IDs are opaque identifiers, not credentials. Reject malformed
    // values before PostgreSQL casts them; ownership is always checked in SQL.
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(sessionId)) {
      return false;
    }
    const outcome = await this.unitOfWork.run<{ revoked: boolean }>({ module: 'identity' }, async (tx) => {
      const revoked = await tx.query<{ id: string }>(
        `UPDATE identity_sessions
            SET revoked_at = now()
          WHERE id = $1
            AND user_id = $2
            AND id <> $3
            AND revoked_at IS NULL
            AND expires_at > now()
          RETURNING id`,
        [sessionId, userId, currentSessionId],
      );
      if (!revoked.rows[0]) return { response: { revoked: false } };
      await tx.query(
        `INSERT INTO identity_audit_events (actor_user_id, event_type, request_id, metadata)
         VALUES ($1, 'identity.session_revoked', $2, jsonb_build_object('target_session_id', $3::text))`,
        [userId, currentRequestId(), sessionId],
      );
      return { response: { revoked: true } };
    });
    return outcome.response.revoked;
  }

  async revokeSession(userId: string, sessionId: string): Promise<void> {
    await this.unitOfWork.run({ module: 'identity' }, async (tx) => {
      await tx.query(
        'UPDATE identity_sessions SET revoked_at = now() WHERE id = $1 AND user_id = $2 AND revoked_at IS NULL',
        [sessionId, userId],
      );
      await tx.query(
        `INSERT INTO identity_audit_events (actor_user_id, event_type, request_id, metadata)
         VALUES ($1, 'identity.session_revoked', $2, '{}'::jsonb)`,
        [userId, currentRequestId()],
      );
      return { response: undefined };
    });
  }
}

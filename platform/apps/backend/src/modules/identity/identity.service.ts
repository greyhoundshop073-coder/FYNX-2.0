import { Inject, Injectable } from '@nestjs/common';
import { randomBytes } from 'node:crypto';
import type { QueryResultRow } from 'pg';
import { DatabaseService } from '../../platform/database/database.service';
import { UnitOfWork } from '../../platform/database/unit-of-work';
import { EnvService } from '../../platform/env';
import { DomainError } from '../../platform/errors/domain-error';
import { currentRequestId } from '../../platform/http/request-context';
import { NOTIFICATION_RECORD_REQUESTED_TOPIC } from '../../platform/events/platform-events';
import { IdentityLoginAttemptLimiter } from './identity-login-attempt-limiter';
import { IdentityRegistrationAttemptLimiter } from './identity-registration-attempt-limiter';
import { IdentityActionRateLimiter } from './identity-action-rate-limiter';
import { IDENTITY_EMAIL_DELIVERY, type IdentityEmailDelivery } from './identity-email-delivery';
import {
  decideRoleChange,
  isIdentityRole,
  isStepUpPurpose,
  parseDeviceLabel,
  type IdentityRole,
  type StepUpPurpose,
} from './identity.policy';
import {
  createOpaqueToken,
  decryptSecret,
  encryptSecret,
  generateTotpSecret,
  hashPassword,
  hashSessionToken,
  isOpaqueTokenFormat,
  normalizeEmail,
  totpSecondsRemaining,
  validatePassword,
  verifyPassword,
  verifyTotp,
} from './credentials';

const SESSION_LIFETIME_MS = 30 * 24 * 60 * 60 * 1000;
const VERIFICATION_TOKEN_LIFETIME_MINUTES = 60 * 24;
const RECOVERY_TOKEN_LIFETIME_MINUTES = 60;
const STEP_UP_LIFETIME_MS = 5 * 60 * 1000;
const TOTP_ENROLLMENT_WINDOW_MINUTES = 15;
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
// Compute a process-local dummy digest once so unknown email addresses still
// incur the same scrypt verification work as known accounts.
const DUMMY_PASSWORD_HASH = hashPassword(randomBytes(32).toString('base64url'));

export interface PublicIdentity {
  id: string;
  email: string;
  role: IdentityRole;
  emailVerified: boolean;
  createdAt: string;
}

export interface SessionGrant {
  accessToken: string;
  tokenType: 'Bearer';
  expiresAt: string;
  user: PublicIdentity;
}

export interface SessionSummary {
  id: string;
  deviceLabel: string | null;
  createdAt: string;
  lastSeenAt: string;
  expiresAt: string;
  current: boolean;
}

export interface EmailWorkflowResult {
  status: 'accepted' | 'already_verified' | 'gated' | 'delivery_failed';
  delivery?: string;
  reason?: string;
  expiresAt?: string;
}

export interface RecoveryRequestResult {
  status: 'accepted';
  delivery: 'sent' | 'gated';
  reason?: string;
  expiresAt?: string;
}

interface IdentityRow {
  id: string;
  email: string;
  role: IdentityRole;
  email_verified_at: Date | string | null;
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
    emailVerified: row.email_verified_at !== null && row.email_verified_at !== undefined,
    createdAt: new Date(row.created_at).toISOString(),
  };
}

function invalidCredentials(): DomainError {
  return new DomainError('UNAUTHENTICATED', 'Email or password is incorrect.');
}

function requireUuid(value: unknown, message: string): string {
  if (typeof value !== 'string' || !UUID_PATTERN.test(value)) {
    throw new DomainError('VALIDATION_FAILED', message);
  }
  return value;
}

function normalizeEmailOrThrow(emailInput: unknown): string {
  try {
    return normalizeEmail(emailInput);
  } catch (error) {
    throw new DomainError('VALIDATION_FAILED', error instanceof Error ? error.message : 'Email address is invalid.');
  }
}

@Injectable()
export class IdentityService {
  constructor(
    private readonly database: DatabaseService,
    private readonly unitOfWork: UnitOfWork,
    private readonly loginAttempts: IdentityLoginAttemptLimiter,
    private readonly registrationAttempts: IdentityRegistrationAttemptLimiter,
    private readonly actionAttempts: IdentityActionRateLimiter,
    private readonly envService: EnvService,
    @Inject(IDENTITY_EMAIL_DELIVERY) private readonly emailDelivery: IdentityEmailDelivery,
  ) {}

  async register(emailInput: unknown, passwordInput: unknown, deviceLabelInput?: unknown): Promise<SessionGrant> {
    let email: string;
    let deviceLabel: string | null;
    try {
      email = normalizeEmail(emailInput);
      validatePassword(passwordInput);
      deviceLabel = parseDeviceLabel(deviceLabelInput);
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
           RETURNING id, email, role, email_verified_at, created_at`,
          [email, passwordHash],
        );
        const user = inserted.rows[0];
        if (!user) throw new DomainError('INTERNAL', 'Account creation did not return an identity.');
        await tx.query(
          'INSERT INTO identity_sessions (user_id, token_hash, expires_at, device_label) VALUES ($1, $2, $3, $4)',
          [user.id, tokenHash, expiresAt, deviceLabel],
        );
        await tx.query(
          `INSERT INTO identity_audit_events (actor_user_id, event_type, request_id, metadata)
           VALUES ($1, 'identity.registered', $2, '{}'::jsonb)`,
          [user.id, currentRequestId()],
        );
        return { response: { user: publicIdentity(user) }, events: [] };
      });
      return { accessToken, tokenType: 'Bearer', expiresAt: expiresAt.toISOString(), user: outcome.response.user };
    } catch (error) {
      // The unique normalized-email index is the source of truth under races;
      // translate it into one generic contract instead of leaking driver detail.
      if (error instanceof Error && 'code' in error && (error as { code?: string }).code === '23505') {
        throw new DomainError('CONFLICT', 'An account with this email address already exists.');
      }
      throw error;
    }
  }

  async login(emailInput: unknown, passwordInput: unknown, deviceLabelInput?: unknown): Promise<SessionGrant> {
    let email: string;
    let deviceLabel: string | null;
    try {
      email = normalizeEmail(emailInput);
      deviceLabel = parseDeviceLabel(deviceLabelInput);
    } catch (error) {
      throw new DomainError('VALIDATION_FAILED', error instanceof Error ? error.message : 'Invalid credentials.');
    }
    if (typeof passwordInput !== 'string' || passwordInput.length === 0 || passwordInput.length > 256) {
      throw invalidCredentials();
    }

    if (await this.loginAttempts.isCoolingDown(email)) {
      throw new DomainError('RATE_LIMITED', 'Too many sign-in attempts. Try again later.', {
        retryAfterSeconds: this.loginAttempts.retryAfterSeconds(),
      });
    }

    const result = await this.database.query<CredentialRow>(
      `SELECT id, email, role, email_verified_at, created_at, password_hash
         FROM identity_users
        WHERE email_normalized = $1
          AND account_status <> 'deleted'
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
        'INSERT INTO identity_sessions (user_id, token_hash, expires_at, device_label) VALUES ($1, $2, $3, $4) RETURNING id',
        [user.id, tokenHash, expiresAt, deviceLabel],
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
    if (!isOpaqueTokenFormat(token)) throw invalidCredentials();

    const result = await this.database.query<IdentityRow & { session_id: string }>(
      `SELECT u.id, u.email, u.role, u.email_verified_at, u.created_at, s.id AS session_id
         FROM identity_sessions s
         JOIN identity_users u ON u.id = s.user_id
        WHERE s.token_hash = $1
          AND s.revoked_at IS NULL
          AND s.expires_at > now()
          AND u.account_status <> 'deleted'
        LIMIT 1`,
      [hashSessionToken(token)],
    );
    const row = result.rows[0];
    if (!row) throw invalidCredentials();
    // Throttled liveness marker; avoids a write on every single API call.
    await this.database.query(
      `UPDATE identity_sessions
          SET last_seen_at = now()
        WHERE id = $1 AND last_seen_at < now() - interval '30 seconds'`,
      [row.session_id],
    );
    return { user: publicIdentity(row), sessionId: row.session_id };
  }

  async listSessions(userId: string, currentSessionId: string): Promise<SessionSummary[]> {
    const result = await this.database.query<{
      id: string;
      device_label: string | null;
      created_at: Date | string;
      last_seen_at: Date | string;
      expires_at: Date | string;
    }>(
      `SELECT id, device_label, created_at, last_seen_at, expires_at
         FROM identity_sessions
        WHERE user_id = $1
          AND revoked_at IS NULL
          AND expires_at > now()
        ORDER BY created_at DESC`,
      [userId],
    );
    return result.rows.map((row) => ({
      id: row.id,
      deviceLabel: row.device_label,
      createdAt: new Date(row.created_at).toISOString(),
      lastSeenAt: new Date(row.last_seen_at).toISOString(),
      expiresAt: new Date(row.expires_at).toISOString(),
      current: row.id === currentSessionId,
    }));
  }

  async revokeSession(userId: string, sessionId: string): Promise<boolean> {
    const outcome = await this.unitOfWork.run<{ revoked: boolean }>({ module: 'identity' }, async (tx) => {
      const updated = await tx.query<{ id: string }>(
        'UPDATE identity_sessions SET revoked_at = now() WHERE id = $1 AND user_id = $2 AND revoked_at IS NULL RETURNING id',
        [sessionId, userId],
      );
      const revoked = updated.rows.length > 0;
      if (revoked) {
        await tx.query(
          `INSERT INTO identity_audit_events (actor_user_id, event_type, request_id, metadata)
           VALUES ($1, 'identity.session_revoked', $2, $3::jsonb)`,
          [userId, currentRequestId(), JSON.stringify({ sessionId })],
        );
      }
      return { response: { revoked } };
    });
    return outcome.response.revoked;
  }

  /**
   * Revokes one owned session by id. Session ids become visible in listings, so
   * ownership is re-checked here and foreign ids are indistinguishable from
   * unknown ids (single NOT_FOUND contract).
   */
  async revokeSessionById(userId: string, sessionIdInput: unknown, currentSessionId: string): Promise<{ sessionId: string; revoked: true }> {
    const sessionId = requireUuid(sessionIdInput, 'Session id is invalid.');
    if (sessionId === currentSessionId) {
      throw new DomainError('CONFLICT', 'The current session cannot be revoked from the active-session list.');
    }
    const revoked = await this.revokeSession(userId, sessionId);
    if (!revoked) throw new DomainError('NOT_FOUND', 'Session not found.');
    return { sessionId, revoked: true as const };
  }

  async revokeAllSessions(userId: string, keepCurrentSessionId?: string): Promise<number> {
    const outcome = await this.unitOfWork.run<{ revokedCount: number }>({ module: 'identity' }, async (tx) => {
      const updated = await tx.query<{ id: string }>(
        `UPDATE identity_sessions
            SET revoked_at = now()
          WHERE user_id = $1
            AND revoked_at IS NULL
            AND ($2::uuid IS NULL OR id <> $2::uuid)
          RETURNING id`,
        [userId, keepCurrentSessionId ?? null],
      );
      const revokedCount = updated.rows.length;
      await tx.query(
        `INSERT INTO identity_audit_events (actor_user_id, event_type, request_id, metadata)
         VALUES ($1, 'identity.sessions_revoked', $2, $3::jsonb)`,
        [userId, currentRequestId(), JSON.stringify({ revokedCount, keptCurrent: Boolean(keepCurrentSessionId) })],
      );
      return { response: { revokedCount } };
    });
    return outcome.response.revokedCount;
  }

  async rotateSession(userId: string, currentSessionId: string, deviceLabelInput?: unknown): Promise<SessionGrant> {
    let deviceLabel: string | null;
    try {
      deviceLabel = parseDeviceLabel(deviceLabelInput);
    } catch (error) {
      throw new DomainError('VALIDATION_FAILED', error instanceof Error ? error.message : 'Invalid device label.');
    }
    const accessToken = randomBytes(32).toString('base64url');
    const tokenHash = hashSessionToken(accessToken);
    const expiresAt = new Date(Date.now() + SESSION_LIFETIME_MS);

    const outcome = await this.unitOfWork.run<{ user: PublicIdentity }>({ module: 'identity' }, async (tx) => {
      const updated = await tx.query<{ id: string }>(
        `UPDATE identity_sessions
            SET token_hash = $1,
                rotated_at = now(),
                last_seen_at = now(),
                expires_at = $2,
                device_label = COALESCE($3, device_label)
          WHERE id = $4 AND user_id = $5 AND revoked_at IS NULL AND expires_at > now()
          RETURNING id`,
        [tokenHash, expiresAt, deviceLabel, currentSessionId, userId],
      );
      if (updated.rows.length === 0) {
        throw new DomainError('UNAUTHENTICATED', 'The session is no longer active.');
      }
      const userResult = await tx.query<IdentityRow>(
        'SELECT id, email, role, email_verified_at, created_at FROM identity_users WHERE id = $1',
        [userId],
      );
      const user = userResult.rows[0];
      if (!user) throw new DomainError('UNAUTHENTICATED', 'The session is no longer active.');
      await tx.query(
        `INSERT INTO identity_audit_events (actor_user_id, event_type, request_id, metadata)
         VALUES ($1, 'identity.session_rotated', $2, $3::jsonb)`,
        [userId, currentRequestId(), JSON.stringify({ sessionId: currentSessionId })],
      );
      return { response: { user: publicIdentity(user) } };
    });
    // The previous bearer value is invalidated by overwriting token_hash above.
    return { accessToken, tokenType: 'Bearer', expiresAt: expiresAt.toISOString(), user: outcome.response.user };
  }

  // --- Email verification -------------------------------------------------

  async requestEmailVerification(userId: string): Promise<EmailWorkflowResult> {
    const userResult = await this.database.query<IdentityRow>(
      'SELECT id, email, role, email_verified_at, created_at FROM identity_users WHERE id = $1 LIMIT 1',
      [userId],
    );
    const user = userResult.rows[0];
    if (!user) throw new DomainError('UNAUTHENTICATED', 'The authenticated account no longer exists.');
    if (user.email_verified_at !== null) {
      return { status: 'already_verified' };
    }

    const limit = await this.actionAttempts.consume('email_verification', userId);
    if (!limit.allowed) {
      throw new DomainError('RATE_LIMITED', 'Too many verification requests. Try again later.', {
        retryAfterSeconds: limit.retryAfterSeconds,
      });
    }

    if (!this.emailDelivery.isConfigured()) {
      return { status: 'gated', reason: 'email_provider_not_configured' };
    }

    const { token, tokenHash } = createOpaqueToken();
    const expiresAt = new Date(Date.now() + VERIFICATION_TOKEN_LIFETIME_MINUTES * 60 * 1000);
    await this.unitOfWork.run({ module: 'identity' }, async (tx) => {
      await tx.query(
        `UPDATE identity_action_tokens
            SET consumed_at = now()
          WHERE user_id = $1 AND purpose = 'email_verification' AND consumed_at IS NULL`,
        [userId],
      );
      await tx.query(
        `INSERT INTO identity_action_tokens (user_id, purpose, token_hash, expires_at)
         VALUES ($1, 'email_verification', $2, $3)`,
        [userId, tokenHash, expiresAt],
      );
      await tx.query(
        `INSERT INTO identity_audit_events (actor_user_id, event_type, request_id, metadata)
         VALUES ($1, 'identity.email_verification_requested', $2, '{}'::jsonb)`,
        [userId, currentRequestId()],
      );
      return { response: undefined };
    });

    const delivery = await this.emailDelivery.send({
      to: user.email,
      purpose: 'email_verification',
      token,
      expiresAt: expiresAt.toISOString(),
    });
    if (!delivery.delivered) {
      return { status: 'delivery_failed', delivery: this.emailDelivery.providerId };
    }
    return { status: 'accepted', delivery: this.emailDelivery.providerId, expiresAt: expiresAt.toISOString() };
  }

  async confirmEmailVerification(userId: string, tokenInput: unknown): Promise<{ emailVerified: true }> {
    if (!isOpaqueTokenFormat(tokenInput)) {
      throw new DomainError('VALIDATION_FAILED', 'Verification token is invalid or expired.');
    }
    const tokenHash = hashSessionToken(tokenInput);
    const outcome = await this.unitOfWork.run<{ emailVerified: true }>({ module: 'identity' }, async (tx) => {
      const consumed = await tx.query<{ id: string }>(
        `UPDATE identity_action_tokens
            SET consumed_at = now()
          WHERE token_hash = $1
            AND user_id = $2
            AND purpose = 'email_verification'
            AND consumed_at IS NULL
            AND expires_at > now()
          RETURNING id`,
        [tokenHash, userId],
      );
      if (consumed.rows.length === 0) {
        throw new DomainError('VALIDATION_FAILED', 'Verification token is invalid or expired.');
      }
      await tx.query(
        `UPDATE identity_users
            SET email_verified_at = COALESCE(email_verified_at, now()), updated_at = now()
          WHERE id = $1`,
        [userId],
      );
      await tx.query(
        `INSERT INTO identity_audit_events (actor_user_id, event_type, request_id, metadata)
         VALUES ($1, 'identity.email_verified', $2, '{}'::jsonb)`,
        [userId, currentRequestId()],
      );
      return { response: { emailVerified: true as const } };
    });
    return outcome.response;
  }

  // --- Account recovery ---------------------------------------------------

  /**
   * Always returns the same generic acceptance shape so account existence is
   * not observable. Tokens are only minted when a delivery provider is configured.
   */
  async requestPasswordRecovery(emailInput: unknown): Promise<RecoveryRequestResult> {
    let email: string;
    try {
      email = normalizeEmail(emailInput);
    } catch {
      // Invalid addresses receive the same generic outcome.
      return this.emailDelivery.isConfigured()
        ? { status: 'accepted', delivery: 'sent' }
        : { status: 'accepted', delivery: 'gated', reason: 'email_provider_not_configured' };
    }

    const limit = await this.actionAttempts.consume('password_recovery', email);
    if (!limit.allowed) {
      throw new DomainError('RATE_LIMITED', 'Too many recovery requests. Try again later.', {
        retryAfterSeconds: limit.retryAfterSeconds,
      });
    }

    if (!this.emailDelivery.isConfigured()) {
      return { status: 'accepted', delivery: 'gated', reason: 'email_provider_not_configured' };
    }

    const userResult = await this.database.query<IdentityRow>(
      'SELECT id, email, role, email_verified_at, created_at FROM identity_users WHERE email_normalized = $1 LIMIT 1',
      [email],
    );
    const user = userResult.rows[0];
    const expiresAt = new Date(Date.now() + RECOVERY_TOKEN_LIFETIME_MINUTES * 60 * 1000);
    if (user) {
      const { token, tokenHash } = createOpaqueToken();
      await this.unitOfWork.run({ module: 'identity' }, async (tx) => {
        await tx.query(
          `UPDATE identity_action_tokens
              SET consumed_at = now()
            WHERE user_id = $1 AND purpose = 'password_recovery' AND consumed_at IS NULL`,
          [user.id],
        );
        await tx.query(
          `INSERT INTO identity_action_tokens (user_id, purpose, token_hash, expires_at)
           VALUES ($1, 'password_recovery', $2, $3)`,
          [user.id, tokenHash, expiresAt],
        );
        await tx.query(
          `INSERT INTO identity_audit_events (actor_user_id, event_type, request_id, metadata)
           VALUES ($1, 'identity.recovery_requested', $2, '{}'::jsonb)`,
          [user.id, currentRequestId()],
        );
        return { response: undefined };
      });
      await this.emailDelivery.send({
        to: user.email,
        purpose: 'password_recovery',
        token,
        expiresAt: expiresAt.toISOString(),
      });
    }
    return { status: 'accepted', delivery: 'sent' };
  }

  async confirmPasswordRecovery(
    emailInput: unknown,
    tokenInput: unknown,
    newPasswordInput: unknown,
  ): Promise<{ status: 'password_reset'; revokedSessions: number }> {
    let email: string;
    try {
      email = normalizeEmail(emailInput);
      validatePassword(newPasswordInput);
    } catch (error) {
      throw new DomainError('VALIDATION_FAILED', error instanceof Error ? error.message : 'Recovery input is invalid.');
    }
    if (!isOpaqueTokenFormat(tokenInput)) {
      throw new DomainError('VALIDATION_FAILED', 'Recovery token is invalid or expired.');
    }
    const tokenHash = hashSessionToken(tokenInput);
    const newPasswordHash = await hashPassword(newPasswordInput);
    const loginIdentifierHash = this.loginAttempts.identifierHash(email);

    const outcome = await this.unitOfWork.run<{ revokedSessions: number }>({ module: 'identity' }, async (tx) => {
      const tokenResult = await tx.query<{ user_id: string }>(
        `SELECT t.user_id
           FROM identity_action_tokens t
           JOIN identity_users u ON u.id = t.user_id
          WHERE t.token_hash = $1
            AND t.purpose = 'password_recovery'
            AND t.consumed_at IS NULL
            AND t.expires_at > now()
            AND u.email_normalized = $2
          LIMIT 1
          FOR UPDATE OF t`,
        [tokenHash, email],
      );
      const userId = tokenResult.rows[0]?.user_id;
      if (userId === undefined) {
        throw new DomainError('VALIDATION_FAILED', 'Recovery token is invalid or expired.');
      }
      await tx.query(
        `UPDATE identity_action_tokens SET consumed_at = now() WHERE user_id = $1 AND purpose = 'password_recovery' AND consumed_at IS NULL`,
        [userId],
      );
      await tx.query('UPDATE identity_users SET password_hash = $1, updated_at = now() WHERE id = $2', [
        newPasswordHash,
        userId,
      ]);
      const revoked = await tx.query<{ id: string }>(
        'UPDATE identity_sessions SET revoked_at = now() WHERE user_id = $1 AND revoked_at IS NULL RETURNING id',
        [userId],
      );
      await tx.query('DELETE FROM identity_login_attempts WHERE identifier_hash = $1', [loginIdentifierHash]);
      await tx.query(
        `INSERT INTO identity_audit_events (actor_user_id, event_type, request_id, metadata)
         VALUES ($1, 'identity.recovery_completed', $2, $3::jsonb)`,
        [userId, currentRequestId(), JSON.stringify({ revokedSessions: revoked.rows.length })],
      );
      return { response: { revokedSessions: revoked.rows.length } };
    });
    return { status: 'password_reset', revokedSessions: outcome.response.revokedSessions };
  }

  // --- MFA foundations ----------------------------------------------------

  private requireMfaKey(): string {
    const key = this.envService.env.identityMfaEncryptionKey;
    if (!key) {
      throw new DomainError(
        'SERVICE_UNAVAILABLE',
        'Multi-factor authentication is unavailable until its encryption key is configured.',
        { reason: 'mfa_encryption_not_configured' },
      );
    }
    return key;
  }

  async enrollTotp(userId: string): Promise<{
    factorId: string;
    factorType: 'totp';
    status: 'pending';
    secret: string;
    otpauthUri: string;
    activationExpiresAt: string;
  }> {
    const key = this.requireMfaKey();
    const userResult = await this.database.query<{ email: string }>(
      'SELECT email FROM identity_users WHERE id = $1 LIMIT 1',
      [userId],
    );
    const email = userResult.rows[0]?.email;
    if (!email) throw new DomainError('UNAUTHENTICATED', 'The authenticated account no longer exists.');

    const secret = generateTotpSecret();
    const ciphertext = encryptSecret(secret, key);
    const activationExpiresAt = new Date(Date.now() + TOTP_ENROLLMENT_WINDOW_MINUTES * 60 * 1000);

    const outcome = await this.unitOfWork.run<{ factorId: string }>({ module: 'identity' }, async (tx) => {
      const live = await tx.query<{ id: string; factor_type: string; status: string }>(
        `SELECT id, factor_type, status
           FROM identity_mfa_factors
          WHERE user_id = $1 AND status IN ('pending', 'active')
          FOR UPDATE`,
        [userId],
      );
      if (live.rows.some((row) => row.factor_type === 'totp' && row.status === 'active')) {
        throw new DomainError('CONFLICT', 'A TOTP authenticator is already active for this account.');
      }
      await tx.query(
        `UPDATE identity_mfa_factors
            SET status = 'revoked', revoked_at = now(), secret_ciphertext = NULL
          WHERE user_id = $1 AND factor_type = 'totp' AND status = 'pending'`,
        [userId],
      );
      const inserted = await tx.query<{ id: string }>(
        `INSERT INTO identity_mfa_factors (user_id, factor_type, status, label, secret_ciphertext)
         VALUES ($1, 'totp', 'pending', 'Authenticator app', $2)
         RETURNING id`,
        [userId, ciphertext],
      );
      const factorId = inserted.rows[0]?.id;
      if (factorId === undefined) throw new DomainError('INTERNAL', 'MFA factor could not be persisted.');
      return { response: { factorId } };
    });

    const label = encodeURIComponent(`FYNX:${email}`);
    const otpauthUri = `otpauth://totp/${label}?secret=${secret}&issuer=FYNX&algorithm=SHA1&digits=6&period=30`;
    return {
      factorId: outcome.response.factorId,
      factorType: 'totp',
      status: 'pending',
      secret,
      otpauthUri,
      activationExpiresAt: activationExpiresAt.toISOString(),
    };
  }

  async activateTotp(userId: string, factorIdInput: unknown, codeInput: unknown): Promise<{ factorId: string; status: 'active' }> {
    const key = this.requireMfaKey();
    const factorId = requireUuid(factorIdInput, 'MFA factor id is invalid.');
    if (typeof codeInput !== 'string' || !/^[0-9]{6}$/.test(codeInput.trim())) {
      throw new DomainError('VALIDATION_FAILED', 'Verification code is invalid.');
    }
    const code = codeInput.trim();

    const outcome = await this.unitOfWork.run<{ factorId: string; status: 'active' }>({ module: 'identity' }, async (tx) => {
      const factorResult = await tx.query<{ id: string; secret_ciphertext: string }>(
        `SELECT id, secret_ciphertext
           FROM identity_mfa_factors
          WHERE id = $1
            AND user_id = $2
            AND factor_type = 'totp'
            AND status = 'pending'
            AND created_at > now() - make_interval(mins => $3)
          FOR UPDATE`,
        [factorId, userId, TOTP_ENROLLMENT_WINDOW_MINUTES],
      );
      const factor = factorResult.rows[0];
      if (!factor) {
        throw new DomainError('VALIDATION_FAILED', 'Enrollment could not be activated. Start a new enrollment.');
      }
      let secret: string;
      try {
        secret = decryptSecret(factor.secret_ciphertext, key);
      } catch {
        throw new DomainError('INTERNAL', 'The MFA secret could not be verified.');
      }
      if (!verifyTotp(secret, code)) {
        throw new DomainError('VALIDATION_FAILED', 'Verification code is invalid.');
      }
      await tx.query(
        `UPDATE identity_mfa_factors SET status = 'active', activated_at = now() WHERE id = $1`,
        [factor.id],
      );
      await tx.query(
        `INSERT INTO identity_audit_events (actor_user_id, event_type, request_id, metadata)
         VALUES ($1, 'identity.mfa_enrolled', $2, $3::jsonb)`,
        [userId, currentRequestId(), JSON.stringify({ factorId: factor.id, factorType: 'totp' })],
      );
      return { response: { factorId: factor.id, status: 'active' as const } };
    });
    return outcome.response;
  }

  async listMfaFactors(userId: string): Promise<
    Array<{ id: string; factorType: 'totp' | 'passkey'; status: 'pending' | 'active' | 'revoked'; label: string | null; createdAt: string; activatedAt: string | null }>
  > {
    const result = await this.database.query<{
      id: string;
      factor_type: 'totp' | 'passkey';
      status: 'pending' | 'active' | 'revoked';
      label: string | null;
      created_at: Date | string;
      activated_at: Date | string | null;
    }>(
      `SELECT id, factor_type, status, label, created_at, activated_at
         FROM identity_mfa_factors
        WHERE user_id = $1 AND status <> 'revoked'
        ORDER BY created_at DESC`,
      [userId],
    );
    return result.rows.map((row) => ({
      id: row.id,
      factorType: row.factor_type,
      status: row.status,
      label: row.label,
      createdAt: new Date(row.created_at).toISOString(),
      activatedAt: row.activated_at ? new Date(row.activated_at).toISOString() : null,
    }));
  }

  async revokeMfaFactor(userId: string, factorIdInput: unknown): Promise<{ factorId: string; status: 'revoked' }> {
    const factorId = requireUuid(factorIdInput, 'MFA factor id is invalid.');
    const outcome = await this.unitOfWork.run<{ factorId: string; status: 'revoked' }>({ module: 'identity' }, async (tx) => {
      const updated = await tx.query<{ id: string; factor_type: string }>(
        `UPDATE identity_mfa_factors
            SET status = 'revoked', revoked_at = now(), secret_ciphertext = NULL
          WHERE id = $1 AND user_id = $2 AND status <> 'revoked'
          RETURNING id, factor_type`,
        [factorId, userId],
      );
      const factor = updated.rows[0];
      if (!factor) throw new DomainError('NOT_FOUND', 'MFA factor not found.');
      await tx.query(
        `INSERT INTO identity_audit_events (actor_user_id, event_type, request_id, metadata)
         VALUES ($1, 'identity.mfa_revoked', $2, $3::jsonb)`,
        [userId, currentRequestId(), JSON.stringify({ factorId: factor.id, factorType: factor.factor_type })],
      );
      return { response: { factorId: factor.id, status: 'revoked' as const } };
    });
    return outcome.response;
  }

  /** Passkeys need an approved WebAuthn relying-party configuration; keep gated. */
  async enrollPasskey(): Promise<never> {
    throw new DomainError(
      'SERVICE_UNAVAILABLE',
      'Passkey enrollment is unavailable until an approved WebAuthn relying party is configured.',
      { reason: 'passkey_provider_not_configured' },
    );
  }

  // --- Step-up & role protection -----------------------------------------

  async issueStepUp(
    userId: string,
    sessionId: string,
    purposeInput: unknown,
    passwordInput: unknown,
    codeInput: unknown,
  ): Promise<{ stepUpToken: string; expiresAt: string; purpose: StepUpPurpose; expiresInSeconds: number }> {
    const purpose = purposeInput === undefined || purposeInput === null ? 'role_change' : purposeInput;
    if (!isStepUpPurpose(purpose)) {
      throw new DomainError('VALIDATION_FAILED', 'Step-up purpose is invalid.');
    }
    if (typeof passwordInput !== 'string' || passwordInput.length === 0 || passwordInput.length > 256) {
      throw new DomainError('UNAUTHENTICATED', 'Re-authentication failed.');
    }
    const userResult = await this.database.query<{ password_hash: string }>(
      'SELECT password_hash FROM identity_users WHERE id = $1 LIMIT 1',
      [userId],
    );
    const user = userResult.rows[0];
    if (!user || !(await verifyPassword(passwordInput, user.password_hash))) {
      throw new DomainError('UNAUTHENTICATED', 'Re-authentication failed.');
    }

    const factors = await this.database.query<{ factor_type: string; secret_ciphertext: string | null }>(
      `SELECT factor_type, secret_ciphertext
         FROM identity_mfa_factors
        WHERE user_id = $1 AND status = 'active'`,
      [userId],
    );
    const activeTotp = factors.rows.find((row) => row.factor_type === 'totp' && row.secret_ciphertext);
    if (activeTotp?.secret_ciphertext) {
      const key = this.requireMfaKey();
      let secret: string;
      try {
        secret = decryptSecret(activeTotp.secret_ciphertext, key);
      } catch {
        throw new DomainError('INTERNAL', 'The MFA secret could not be verified.');
      }
      if (!verifyTotp(secret, typeof codeInput === 'string' ? codeInput.trim() : codeInput)) {
        throw new DomainError('VALIDATION_FAILED', 'Step-up verification code is invalid.');
      }
    } else if (factors.rows.some((row) => row.factor_type === 'passkey')) {
      throw new DomainError(
        'SERVICE_UNAVAILABLE',
        'Step-up verification for this factor is unavailable until passkey verification is configured.',
        { reason: 'passkey_provider_not_configured' },
      );
    }

    const { token, tokenHash } = createOpaqueToken();
    const expiresAt = new Date(Date.now() + STEP_UP_LIFETIME_MS);
    await this.unitOfWork.run({ module: 'identity' }, async (tx) => {
      await tx.query(
        `INSERT INTO identity_step_up_challenges (user_id, session_id, purpose, challenge_hash, expires_at)
         VALUES ($1, $2, $3, $4, $5)`,
        [userId, sessionId, purpose, tokenHash, expiresAt],
      );
      await tx.query(
        `INSERT INTO identity_audit_events (actor_user_id, event_type, request_id, metadata)
         VALUES ($1, 'identity.step_up_issued', $2, $3::jsonb)`,
        [userId, currentRequestId(), JSON.stringify({ purpose })],
      );
      return { response: undefined };
    });
    return {
      stepUpToken: token,
      expiresAt: expiresAt.toISOString(),
      purpose,
      expiresInSeconds: Math.floor(STEP_UP_LIFETIME_MS / 1000),
    };
  }

  async changeRole(
    actor: { id: string; role: IdentityRole },
    sessionId: string,
    targetUserIdInput: unknown,
    nextRoleInput: unknown,
    stepUpTokenInput: unknown,
  ): Promise<{ user: PublicIdentity; changed: boolean }> {
    if (actor.role !== 'admin') {
      throw new DomainError('FORBIDDEN', 'Only an admin can change account roles.');
    }
    const targetUserId = requireUuid(targetUserIdInput, 'Target user id is invalid.');
    if (!isIdentityRole(nextRoleInput)) {
      throw new DomainError('VALIDATION_FAILED', 'Role must be one of member, support or admin.');
    }
    const nextRole: IdentityRole = nextRoleInput;
    if (!isOpaqueTokenFormat(stepUpTokenInput)) {
      throw new DomainError('FORBIDDEN', 'Step-up verification is required for this action.', {
        stepUpRequired: true,
      });
    }
    const challengeHash = hashSessionToken(stepUpTokenInput);

    const outcome = await this.unitOfWork.run<
      | { rejected: { reason: string; message: string; httpCode: 'FORBIDDEN' | 'CONFLICT' }; user?: undefined; changed?: undefined }
      | { rejected?: undefined; user: PublicIdentity; changed: boolean }
    >({ module: 'identity' }, async (tx) => {
      const consumed = await tx.query<{ id: string }>(
        `UPDATE identity_step_up_challenges
            SET consumed_at = now()
          WHERE challenge_hash = $1
            AND user_id = $2
            AND session_id = $3
            AND purpose = 'role_change'
            AND consumed_at IS NULL
            AND expires_at > now()
          RETURNING id`,
        [challengeHash, actor.id, sessionId],
      );
      const challengeId = consumed.rows[0]?.id;
      if (challengeId === undefined) {
        throw new DomainError('FORBIDDEN', 'Step-up verification is required for this action.', {
          stepUpRequired: true,
        });
      }
      await tx.query(
        `INSERT INTO identity_audit_events (actor_user_id, event_type, request_id, metadata)
         VALUES ($1, 'identity.step_up_consumed', $2, $3::jsonb)`,
        [actor.id, currentRequestId(), JSON.stringify({ purpose: 'role_change' })],
      );

      const targetResult = await tx.query<IdentityRow>(
        'SELECT id, email, role, email_verified_at, created_at FROM identity_users WHERE id = $1 FOR UPDATE',
        [targetUserId],
      );
      const target = targetResult.rows[0];
      if (!target) throw new DomainError('NOT_FOUND', 'Target account not found.');

      if (target.role === nextRole) {
        return { response: { user: publicIdentity(target), changed: false } };
      }

      let otherActiveAdminCount = 0;
      if (target.role === 'admin' && nextRole !== 'admin') {
        const admins = await tx.query<{ total: number }>(
          `SELECT COUNT(*)::int AS total FROM identity_users WHERE role = 'admin' AND id <> $1`,
          [target.id],
        );
        otherActiveAdminCount = admins.rows[0]?.total ?? 0;
      }
      const decision = decideRoleChange({
        actorId: actor.id,
        targetId: target.id,
        targetRole: target.role,
        nextRole,
        otherActiveAdminCount,
      });
      if (!decision.allowed) {
        await tx.query(
          `INSERT INTO identity_audit_events (actor_user_id, event_type, request_id, metadata)
           VALUES ($1, 'identity.role_change_rejected', $2, $3::jsonb)`,
          [actor.id, currentRequestId(), JSON.stringify({ targetUserId: target.id, nextRole, reason: decision.reason })],
        );
        return {
          response: {
            rejected: { reason: decision.reason, message: decision.message, httpCode: decision.httpCode },
          },
        };
      }

      const updated = await tx.query<IdentityRow>(
        `UPDATE identity_users SET role = $1, updated_at = now() WHERE id = $2
         RETURNING id, email, role, email_verified_at, created_at`,
        [nextRole, target.id],
      );
      const user = updated.rows[0];
      if (!user) throw new DomainError('INTERNAL', 'Role change did not return the updated account.');
      await tx.query(
        `INSERT INTO identity_audit_events (actor_user_id, event_type, request_id, metadata)
         VALUES ($1, 'identity.role_changed', $2, $3::jsonb)`,
        [actor.id, currentRequestId(), JSON.stringify({ targetUserId: target.id, previousRole: target.role, nextRole })],
      );
      return { response: { user: publicIdentity(user), changed: true } };
    });

    if (outcome.response.rejected) {
      throw new DomainError(outcome.response.rejected.httpCode, outcome.response.rejected.message, {
        reason: outcome.response.rejected.reason,
      });
    }
    return { user: outcome.response.user, changed: outcome.response.changed };
  }
}

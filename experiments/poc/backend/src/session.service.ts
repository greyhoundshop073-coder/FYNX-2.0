import { createHash, randomBytes } from 'node:crypto';
import { PoolClient } from 'pg';
import {
  Injectable,
  InternalServerErrorException,
  Logger,
  OnModuleInit,
  Optional,
  UnauthorizedException,
} from '@nestjs/common';
import { PostgresPoolService } from './postgres-pool.service';
import { applyMigrations } from './migrations';
import { sessionTtlMs } from './config';

export type SyntheticSession = { subjectId: string; expiresAt: number; revoked: boolean };

/** Internal record: rotation metadata never leaves this service. */
type SessionRecord = SyntheticSession & {
  familyId: string;
  rotation: number;
  replacedBy: string | null;
};

export type RefreshedSession = {
  /** Newly issued bearer token. Returned once and never persisted in clear. */
  token: string;
  subjectId: string;
  expiresAt: number;
  rotation: number;
  synthetic: true;
};

const DEMO_SESSIONS: Array<[string, SyntheticSession]> = [
  ['demo-token-user-a', { subjectId: 'user-a', expiresAt: Number.MAX_SAFE_INTEGER, revoked: false }],
  ['demo-token-user-b', { subjectId: 'user-b', expiresAt: Number.MAX_SAFE_INTEGER, revoked: false }],
  ['demo-token-user-c', { subjectId: 'user-c', expiresAt: Number.MAX_SAFE_INTEGER, revoked: false }],
  ['demo-token-staff-a', { subjectId: 'staff-a', expiresAt: Number.MAX_SAFE_INTEGER, revoked: false }],
  ['demo-token-expired', { subjectId: 'user-a', expiresAt: 0, revoked: false }],
  ['demo-token-revoked', { subjectId: 'user-a', expiresAt: Number.MAX_SAFE_INTEGER, revoked: true }],
];

function tokenHash(token: string): string {
  return createHash('sha256').update(token, 'utf8').digest('hex');
}

function newSessionToken(): string {
  // 256 bits of entropy, URL-safe, distinguishable from synthetic demo tokens.
  return `fynx_poc_${randomBytes(32).toString('base64url')}`;
}

@Injectable()
export class SessionService implements OnModuleInit {
  private readonly logger = new Logger('SessionService');
  private readonly sessions = new Map<string, SessionRecord>(
    DEMO_SESSIONS.map(([token, session]) => {
      const hash = tokenHash(token);
      return [
        token,
        {
          ...session,
          familyId: `family-${hash.slice(0, 24)}`,
          rotation: 0,
          replacedBy: null,
        },
      ] as const;
    }),
  );
  private readonly persistent: boolean;

  constructor(@Optional() private readonly database?: PostgresPoolService) {
    this.persistent = process.env.POC_MODE === 'true' && Boolean(process.env.DATABASE_URL) && Boolean(database);
  }

  private assertPocMode(): void {
    if (process.env.POC_MODE !== 'true') {
      throw new InternalServerErrorException('Synthetic session service requires POC_MODE=true');
    }
  }

  private get ttlMs(): number {
    return sessionTtlMs();
  }

  async onModuleInit(): Promise<void> {
    // Refuse to bootstrap demo credentials in any non-POC environment.
    this.assertPocMode();
    if (!this.persistent || !this.database) return;

    // Ordered, recorded migrations replace ad-hoc CREATE TABLE bootstrapping so
    // an existing POC database upgrades in place and the applied revision is
    // auditable. Concurrent API/worker startup is serialized by an advisory lock.
    await applyMigrations(this.database.pool);

    for (const [token, session] of DEMO_SESSIONS) {
      await this.database.pool.query(
        `INSERT INTO public.fynx_poc_sessions
           (token_hash, subject_id, expires_at_ms, revoked, family_id, rotation)
         VALUES ($1, $2, $3, $4, $5, 0) ON CONFLICT (token_hash) DO NOTHING`,
        [tokenHash(token), session.subjectId, String(session.expiresAt), session.revoked, `family-${tokenHash(token).slice(0, 24)}`],
      );
    }
  }

  async authenticate(token: string | undefined): Promise<SyntheticSession> {
    this.assertPocMode();
    if (!token) throw new UnauthorizedException('Missing synthetic bearer token');
    if (this.persistent && this.database) {
      const result = await this.database.pool.query<{ subject_id: string; expires_at_ms: string; revoked: boolean }>(
        `SELECT subject_id, expires_at_ms, revoked FROM public.fynx_poc_sessions WHERE token_hash = $1`,
        [tokenHash(token)],
      );
      const row = result.rows[0];
      if (!row || row.revoked || Number(row.expires_at_ms) <= Date.now()) {
        throw new UnauthorizedException('Invalid, expired or revoked session');
      }
      return { subjectId: row.subject_id, expiresAt: Number(row.expires_at_ms), revoked: row.revoked };
    }
    const session = this.sessions.get(token);
    if (!session || session.revoked || session.expiresAt <= Date.now()) {
      throw new UnauthorizedException('Invalid, expired or revoked session');
    }
    return { subjectId: session.subjectId, expiresAt: session.expiresAt, revoked: session.revoked };
  }

  /**
   * Authenticate against the session row inside the caller's transaction.
   * FOR SHARE conflicts with the UPDATE used by revokeCurrentSession, so the
   * protected operation and session revocation have a single database order.
   */
  async authenticateInTransaction(
    client: PoolClient,
    token: string | undefined,
  ): Promise<SyntheticSession> {
    this.assertPocMode();
    if (!token) throw new UnauthorizedException('Missing synthetic bearer token');
    if (!this.persistent || !this.database) {
      throw new InternalServerErrorException(
        'Transactional session authorization requires persistent POC session storage',
      );
    }

    const result = await client.query<{
      subject_id: string;
      expires_at_ms: string;
      revoked: boolean;
    }>(
      `SELECT subject_id, expires_at_ms, revoked
       FROM public.fynx_poc_sessions
       WHERE token_hash = $1
       FOR SHARE`,
      [tokenHash(token)],
    );
    const row = result.rows[0];
    if (!row || row.revoked || Number(row.expires_at_ms) <= Date.now()) {
      throw new UnauthorizedException('Invalid, expired or revoked session');
    }
    return {
      subjectId: row.subject_id,
      expiresAt: Number(row.expires_at_ms),
      revoked: row.revoked,
    };
  }

  /**
   * Rotate a session: issue a new token with a fresh expiry and revoke the one
   * presented. The previous token records `replaced_by`, so presenting it again
   * is treated as token theft (reuse detection) and the whole rotation family is
   * revoked. Rotation is the only way a session lifetime is extended.
   */
  async refreshSession(token: string | undefined): Promise<RefreshedSession> {
    this.assertPocMode();
    if (!token) throw new UnauthorizedException('Missing synthetic bearer token');
    const issuedAt = Date.now();
    const expiresAt = issuedAt + this.ttlMs;

    if (this.persistent && this.database) {
      const oldHash = tokenHash(token);
      const client = await this.database.pool.connect();
      try {
        await client.query('BEGIN');
        const current = await client.query<{
          subject_id: string;
          expires_at_ms: string;
          revoked: boolean;
          family_id: string;
          rotation: number;
          replaced_by: string | null;
        }>(
          `SELECT subject_id, expires_at_ms, revoked, family_id, rotation, replaced_by
           FROM public.fynx_poc_sessions
           WHERE token_hash = $1
           FOR UPDATE`,
          [oldHash],
        );
        const row = current.rows[0];
        if (!row) {
          await client.query('ROLLBACK');
          throw new UnauthorizedException('Invalid, expired or revoked session');
        }

        if (row.revoked) {
          if (row.replaced_by !== null) {
            // Reuse of an already-rotated token: assume compromise and revoke
            // every session descended from the same rotation family.
            await client.query(
              `UPDATE public.fynx_poc_sessions
               SET revoked = true, revoked_at = now()
               WHERE family_id = $1 AND revoked = false`,
              [row.family_id],
            );
            await client.query('COMMIT');
            this.logger.warn(`session_reuse_detected subject=${row.subject_id}`);
            throw new UnauthorizedException('Session was already rotated; the session family was revoked');
          }
          await client.query('ROLLBACK');
          throw new UnauthorizedException('Invalid, expired or revoked session');
        }

        if (Number(row.expires_at_ms) <= issuedAt) {
          await client.query(
            `UPDATE public.fynx_poc_sessions SET revoked = true, revoked_at = now()
             WHERE token_hash = $1 AND revoked = false`,
            [oldHash],
          );
          await client.query('COMMIT');
          throw new UnauthorizedException('Invalid, expired or revoked session');
        }

        const rotatedToken = newSessionToken();
        const rotatedHash = tokenHash(rotatedToken);
        const rotation = row.rotation + 1;

        const rotated = await client.query(
          `UPDATE public.fynx_poc_sessions
           SET revoked = true, revoked_at = now(), replaced_by = $2
           WHERE token_hash = $1 AND revoked = false`,
          [oldHash, rotatedHash],
        );
        if (rotated.rowCount !== 1) {
          await client.query('ROLLBACK');
          throw new UnauthorizedException('Session is no longer active');
        }

        await client.query(
          `INSERT INTO public.fynx_poc_sessions
             (token_hash, subject_id, expires_at_ms, revoked, family_id, rotation, issued_at)
           VALUES ($1, $2, $3, false, $4, $5, now())`,
          [rotatedHash, row.subject_id, String(expiresAt), row.family_id, rotation],
        );
        await client.query('COMMIT');
        return {
          token: rotatedToken,
          subjectId: row.subject_id,
          expiresAt,
          rotation,
          synthetic: true,
        };
      } catch (error) {
        await client.query('ROLLBACK').catch(() => undefined);
        throw error;
      } finally {
        client.release();
      }
    }

    const record = this.sessions.get(token);
    if (!record) throw new UnauthorizedException('Invalid, expired or revoked session');
    if (record.revoked) {
      if (record.replacedBy !== null) {
        for (const candidate of this.sessions.values()) {
          if (candidate.familyId === record.familyId) candidate.revoked = true;
        }
        this.logger.warn(`session_reuse_detected subject=${record.subjectId}`);
        throw new UnauthorizedException('Session was already rotated; the session family was revoked');
      }
      throw new UnauthorizedException('Invalid, expired or revoked session');
    }
    if (record.expiresAt <= issuedAt) {
      record.revoked = true;
      throw new UnauthorizedException('Invalid, expired or revoked session');
    }

    const rotatedToken = newSessionToken();
    record.revoked = true;
    record.replacedBy = tokenHash(rotatedToken);
    const rotation = record.rotation + 1;
    this.sessions.set(rotatedToken, {
      subjectId: record.subjectId,
      expiresAt,
      revoked: false,
      familyId: record.familyId,
      rotation,
      replacedBy: null,
    });
    return { token: rotatedToken, subjectId: record.subjectId, expiresAt, rotation, synthetic: true };
  }

  async revokeCurrentSession(token: string | undefined): Promise<{ revoked: true }> {
    await this.authenticate(token);
    if (this.persistent && this.database && token) {
      const result = await this.database.pool.query(
        `UPDATE public.fynx_poc_sessions SET revoked = true, revoked_at = now()
         WHERE token_hash = $1 AND revoked = false AND expires_at_ms > $2`,
        [tokenHash(token), String(Date.now())],
      );
      if (result.rowCount !== 1) throw new UnauthorizedException('Session is no longer active');
    } else if (token) {
      // authenticate() yields before this mutation. Re-check the authoritative
      // in-memory record after that await so simultaneous revocations cannot
      // both report success for the same active session.
      const session = this.sessions.get(token);
      if (!session || session.revoked || session.expiresAt <= Date.now()) {
        throw new UnauthorizedException('Session is no longer active');
      }
      session.revoked = true;
    }
    return { revoked: true };
  }

  /**
   * Read a private resource for its owner.
   *
   * With persistent session storage the authorization check runs inside a
   * transaction that holds the session row lock (FOR SHARE), so a concurrent
   * revokeCurrentSession cannot commit between the ownership check and the
   * read. Without that lock the check was a plain TOCTOU window.
   */
  async getPrivateResource(ownerId: string, token: string | undefined) {
    if (this.persistent && this.database) {
      const client = await this.database.pool.connect();
      try {
        await client.query('BEGIN');
        const session = await this.authenticateInTransaction(client, token);
        if (session.subjectId !== ownerId) {
          throw new UnauthorizedException('Resource is not accessible to this principal');
        }
        await client.query('COMMIT');
        return { ownerId, resourceId: `private-${ownerId}`, synthetic: true };
      } catch (error) {
        await client.query('ROLLBACK').catch(() => undefined);
        throw error;
      } finally {
        client.release();
      }
    }
    const session = await this.authenticate(token);
    if (session.subjectId !== ownerId) throw new UnauthorizedException('Resource is not accessible to this principal');
    return { ownerId, resourceId: `private-${ownerId}`, synthetic: true };
  }
}

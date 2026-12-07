import { createHash } from 'node:crypto';
import { PoolClient } from 'pg';
import { Injectable, InternalServerErrorException, OnModuleInit, Optional, UnauthorizedException } from '@nestjs/common';
import { PostgresPoolService } from './postgres-pool.service';

export type SyntheticSession = { subjectId: string; expiresAt: number; revoked: boolean };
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

@Injectable()
export class SessionService implements OnModuleInit {
  private readonly sessions = new Map<string, SyntheticSession>(
    DEMO_SESSIONS.map(([token, session]) => [token, { ...session }] as const),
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
  async onModuleInit(): Promise<void> {
    // Refuse to bootstrap demo credentials in any non-POC environment.
    this.assertPocMode();
    if (!this.persistent || !this.database) return;
    await this.database.pool.query(`
      CREATE TABLE IF NOT EXISTS public.fynx_poc_sessions (
        token_hash char(64) PRIMARY KEY, subject_id text NOT NULL,
        expires_at_ms bigint NOT NULL, revoked boolean NOT NULL DEFAULT false,
        created_at timestamptz NOT NULL DEFAULT now(), revoked_at timestamptz
      )`);
    for (const [token, session] of DEMO_SESSIONS) {
      await this.database.pool.query(
        `INSERT INTO public.fynx_poc_sessions (token_hash, subject_id, expires_at_ms, revoked)
         VALUES ($1, $2, $3, $4) ON CONFLICT (token_hash) DO NOTHING`,
        [tokenHash(token), session.subjectId, String(session.expiresAt), session.revoked],
      );
    }
  }
  async authenticate(token: string | undefined): Promise<SyntheticSession> {
    this.assertPocMode();
    if (!token) throw new UnauthorizedException('Missing synthetic bearer token');
    if (this.persistent && this.database) {
      const result = await this.database.pool.query<{subject_id:string;expires_at_ms:string;revoked:boolean}>(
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
    return { ...session };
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

  async revokeCurrentSession(token: string | undefined): Promise<{revoked:true}> {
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

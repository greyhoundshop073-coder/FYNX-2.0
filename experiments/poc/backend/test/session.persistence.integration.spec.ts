import { createHash } from 'node:crypto';
import { UnauthorizedException } from '@nestjs/common';
import { Pool } from 'pg';
import { PostgresPoolService } from '../src/postgres-pool.service';
import { SessionService } from '../src/session.service';

describe('PostgreSQL durable synthetic session revocation', () => {
  let pool: Pool;
  let database: PostgresPoolService;
  let sessions: SessionService;

  beforeAll(async () => {
    if (process.env.POC_MODE !== 'true' || !process.env.DATABASE_URL) {
      throw new Error('Refusing session persistence tests outside isolated POC PostgreSQL');
    }
    pool = new Pool({ connectionString: process.env.DATABASE_URL, max: 4 });
    database = { pool, onModuleDestroy: async () => pool.end() } as PostgresPoolService;
    sessions = new SessionService(database);
    await sessions.onModuleInit();
  });

  afterAll(async () => {
    await pool?.end();
  });

  beforeEach(async () => {
    // The first scenario revokes USER-A. Restore only this active fixture so
    // repeated suite runs are independent; expired and pre-revoked fixtures
    // are intentionally not changed.
    const rawToken = 'demo-token-user-a';
    const hash = createHash('sha256').update(rawToken, 'utf8').digest('hex');
    await pool.query(
      `UPDATE public.fynx_poc_sessions
       SET revoked = false, revoked_at = NULL
       WHERE token_hash = $1 AND expires_at_ms > $2`,
      [hash, Date.now()],
    );
  });

  it('stores only token hashes and keeps revocation across fresh service instances', async () => {
    const rawToken = 'demo-token-user-a';
    const tokenHash = createHash('sha256').update(rawToken, 'utf8').digest('hex');

    const stored = await pool.query(
      'SELECT token_hash, subject_id, revoked FROM public.fynx_poc_sessions WHERE token_hash = $1',
      [tokenHash],
    );
    expect(stored.rowCount).toBe(1);
    expect(stored.rows[0]).toMatchObject({ token_hash: tokenHash, subject_id: 'user-a', revoked: false });
    expect(JSON.stringify(stored.rows)).not.toContain(rawToken);

    await expect(sessions.authenticate(rawToken)).resolves.toMatchObject({ subjectId: 'user-a' });
    await expect(sessions.revokeCurrentSession(rawToken)).resolves.toEqual({ revoked: true });

    // A newly constructed service has no shared in-memory revocation state.
    // It must reject the token by reading the persisted database record.
    const restartedSessions = new SessionService(database);
    await restartedSessions.onModuleInit();
    await expect(restartedSessions.authenticate(rawToken)).rejects.toThrow('Invalid, expired or revoked session');
    await expect(restartedSessions.authenticate('demo-token-user-b')).resolves.toMatchObject({ subjectId: 'user-b' });
  });

  it('does not allow an expired session to be revived by initialization', async () => {
    const expiredToken = 'demo-token-expired';
    const hash = createHash('sha256').update(expiredToken, 'utf8').digest('hex');
    const row = await pool.query(
      'SELECT expires_at_ms FROM public.fynx_poc_sessions WHERE token_hash = $1',
      [hash],
    );
    expect(row.rowCount).toBe(1);
    expect(Number(row.rows[0].expires_at_ms)).toBe(0);

    const restartedSessions = new SessionService(database);
    await restartedSessions.onModuleInit();
    await expect(restartedSessions.authenticate(expiredToken)).rejects.toThrow('Invalid, expired or revoked session');
  });

  it('allows only one concurrent caller to revoke the same persisted session', async () => {
    const rawToken = 'demo-token-user-c';
    const hash = createHash('sha256').update(rawToken, 'utf8').digest('hex');

    // Restore this dedicated synthetic fixture so the test is repeatable.
    await pool.query(
      `UPDATE public.fynx_poc_sessions
       SET revoked = false, revoked_at = NULL
       WHERE token_hash = $1`,
      [hash],
    );

    const attempts = await Promise.allSettled([
      sessions.revokeCurrentSession(rawToken),
      sessions.revokeCurrentSession(rawToken),
    ]);
    expect(attempts.filter((attempt) => attempt.status === 'fulfilled')).toHaveLength(1);
    const rejected = attempts.filter((attempt) => attempt.status === 'rejected');
    expect(rejected).toHaveLength(1);
    if (rejected[0]?.status === 'rejected') {
      expect(rejected[0].reason).toBeInstanceOf(UnauthorizedException);
    } else {
      throw new Error('Expected one concurrent persisted revocation to be rejected');
    }

    const stored = await pool.query(
      `SELECT revoked, revoked_at
       FROM public.fynx_poc_sessions
       WHERE token_hash = $1`,
      [hash],
    );
    expect(stored.rowCount).toBe(1);
    expect(stored.rows[0]).toMatchObject({ revoked: true });
    expect(stored.rows[0].revoked_at).toBeTruthy();
    await expect(sessions.authenticate('demo-token-user-b')).resolves.toMatchObject({ subjectId: 'user-b' });
  });

});

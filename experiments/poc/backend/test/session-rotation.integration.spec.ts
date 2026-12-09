import { createHash, randomUUID } from 'node:crypto';
import { UnauthorizedException } from '@nestjs/common';
import { Pool } from 'pg';
import { PostgresPoolService } from '../src/postgres-pool.service';
import { SessionService } from '../src/session.service';
import { MIGRATION_LEDGER_TABLE, applyMigrations } from '../src/migrations';

function hashOf(token: string): string {
  return createHash('sha256').update(token, 'utf8').digest('hex');
}

describe('PostgreSQL session rotation, expiry and reuse detection', () => {
  let pool: Pool;
  let sessions: SessionService;
  const families: string[] = [];

  beforeAll(async () => {
    if (process.env.POC_MODE !== 'true' || !process.env.DATABASE_URL) {
      throw new Error('Refusing session rotation tests outside isolated POC PostgreSQL');
    }
    pool = new Pool({ connectionString: process.env.DATABASE_URL, max: 4 });
    const database = { pool, onModuleDestroy: async () => pool.end() } as PostgresPoolService;
    sessions = new SessionService(database);
    await sessions.onModuleInit();
  });

  afterAll(async () => {
    if (families.length > 0) {
      await pool.query('DELETE FROM public.fynx_poc_sessions WHERE family_id = ANY($1)', [families]);
    }
    await pool?.end();
  });

  /** Seeds a session row for a subject and returns the raw token. */
  async function seedSession(options: {
    subjectId: string;
    expiresAtMs: number;
    revoked?: boolean;
  }): Promise<{ token: string; familyId: string }> {
    const token = `fynx_poc_test_${randomUUID().replace(/-/g, '')}`;
    const familyId = `test-family-${randomUUID()}`;
    families.push(familyId);
    await pool.query(
      `INSERT INTO public.fynx_poc_sessions
         (token_hash, subject_id, expires_at_ms, revoked, family_id, rotation, issued_at)
       VALUES ($1, $2, $3, $4, $5, 0, now())`,
      [hashOf(token), options.subjectId, String(options.expiresAtMs), options.revoked ?? false, familyId],
    );
    return { token, familyId };
  }

  it('records applied schema revisions in a ledger and is idempotent', async () => {
    const first = await applyMigrations(pool);
    expect(first.alreadyApplied).toEqual(
      expect.arrayContaining(['0001_session_store', '0002_session_rotation']),
    );

    const ledger = await pool.query<{ id: string }>(
      `SELECT id FROM ${MIGRATION_LEDGER_TABLE} ORDER BY id`,
    );
    expect(ledger.rows.map((row) => row.id)).toEqual(
      expect.arrayContaining(['0001_session_store', '0002_session_rotation']),
    );

    const second = await applyMigrations(pool);
    expect(second.applied).toEqual([]);
    expect(second.alreadyApplied).toHaveLength(first.alreadyApplied.length);
  });

  it('enforces the rotation non-negative constraint at the database level', async () => {
    const { familyId } = await seedSession({ subjectId: 'user-rot', expiresAtMs: Date.now() + 60_000 });
    await expect(
      pool.query(
        `INSERT INTO public.fynx_poc_sessions
           (token_hash, subject_id, expires_at_ms, revoked, family_id, rotation)
         VALUES ($1, $2, $3, false, $4, -1)`,
        [hashOf(`negative-${familyId}`), 'user-rot', String(Date.now() + 60_000), familyId],
      ),
    ).rejects.toThrow(/fynx_poc_sessions_rotation_non_negative/);
  });

  it('issues a rotated token, invalidates the previous one and extends expiry', async () => {
    const seeded = await seedSession({ subjectId: 'user-rot', expiresAtMs: Date.now() + 5_000 });

    const refreshed = await sessions.refreshSession(seeded.token);
    expect(refreshed.subjectId).toBe('user-rot');
    expect(refreshed.rotation).toBe(1);
    expect(refreshed.expiresAt).toBeGreaterThan(Date.now() + 5_000);
    expect(refreshed.token).not.toBe(seeded.token);

    // New token authenticates; the old one does not.
    await expect(sessions.authenticate(refreshed.token)).resolves.toMatchObject({
      subjectId: 'user-rot',
    });
    await expect(sessions.authenticate(seeded.token)).rejects.toBeInstanceOf(UnauthorizedException);

    const oldRow = await pool.query<{ revoked: boolean; replaced_by: string | null }>(
      `SELECT revoked, replaced_by FROM public.fynx_poc_sessions WHERE token_hash = $1`,
      [hashOf(seeded.token)],
    );
    expect(oldRow.rows[0].revoked).toBe(true);
    expect(oldRow.rows[0].replaced_by).toBe(hashOf(refreshed.token));
  });

  it('treats reuse of a rotated token as theft and revokes the whole family', async () => {
    const seeded = await seedSession({ subjectId: 'user-rot', expiresAtMs: Date.now() + 60_000 });
    const refreshed = await sessions.refreshSession(seeded.token);

    await expect(sessions.refreshSession(seeded.token)).rejects.toThrow(
      /already rotated; the session family was revoked/,
    );

    // The stolen-family response must invalidate the legitimate token too.
    await expect(sessions.authenticate(refreshed.token)).rejects.toBeInstanceOf(UnauthorizedException);
    const family = await pool.query<{ revoked: boolean }>(
      `SELECT revoked FROM public.fynx_poc_sessions WHERE family_id = $1`,
      [seeded.familyId],
    );
    expect(family.rows.every((row) => row.revoked)).toBe(true);
  });

  it('refuses to refresh an expired session and revokes it', async () => {
    const seeded = await seedSession({ subjectId: 'user-rot', expiresAtMs: Date.now() - 1_000 });

    await expect(sessions.refreshSession(seeded.token)).rejects.toBeInstanceOf(UnauthorizedException);

    const row = await pool.query<{ revoked: boolean }>(
      `SELECT revoked FROM public.fynx_poc_sessions WHERE token_hash = $1`,
      [hashOf(seeded.token)],
    );
    expect(row.rows[0].revoked).toBe(true);
  });

  it('refuses to refresh a session revoked by logout', async () => {
    const seeded = await seedSession({ subjectId: 'user-rot', expiresAtMs: Date.now() + 60_000 });
    await expect(sessions.revokeCurrentSession(seeded.token)).resolves.toEqual({ revoked: true });
    await expect(sessions.refreshSession(seeded.token)).rejects.toBeInstanceOf(UnauthorizedException);
  });

  it('keeps rotation and authentication consistent under concurrent refreshes', async () => {
    const seeded = await seedSession({ subjectId: 'user-rot', expiresAtMs: Date.now() + 60_000 });

    const results = await Promise.allSettled([
      sessions.refreshSession(seeded.token),
      sessions.refreshSession(seeded.token),
    ]);
    const fulfilled = results.filter((result) => result.status === 'fulfilled');

    // Row locking must serialize the pair: at most one rotation can win.
    expect(fulfilled.length).toBe(1);
    const winner = (fulfilled[0] as PromiseFulfilledResult<{ token: string; rotation: number }>).value;
    expect(winner.rotation).toBe(1);

    const rows = await pool.query<{ rotation: number }>(
      `SELECT rotation FROM public.fynx_poc_sessions WHERE family_id = $1 ORDER BY rotation`,
      [seeded.familyId],
    );
    expect(rows.rows.map((row) => row.rotation)).toEqual([0, 1]);
  });
});

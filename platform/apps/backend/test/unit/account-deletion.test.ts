import { AccountDeletionService } from '../../src/modules/identity/account-deletion.service';
import { hashPassword } from '../../src/modules/identity/credentials';

type Row = Record<string, unknown>;
interface Tx {
  query(sql: string, values?: unknown[]): Promise<{ rows: Row[]; rowCount: number }>;
}

const USER_ID = '00000000-0000-4000-8000-0000000000a1';
const ROW = {
  id: '00000000-0000-4000-8000-0000000000d1',
  user_id: USER_ID,
  status: 'requested',
  requested_at: '2026-12-16T00:00:00.000Z',
  scheduled_for: '2026-12-30T00:00:00.000Z',
  resolved_at: null,
  completed_at: null,
};

function makeService(queue: Row[][], allowed = true) {
  const captured: { sql: string; values?: unknown[] }[] = [];
  let txCalls = 0;
  const tx: Tx = {
    async query(sql: string, values?: unknown[]) {
      txCalls += 1;
      captured.push({ sql, values });
      const rows = queue.shift() ?? [];
      return { rows, rowCount: rows.length };
    },
  };
  const unitOfWork = {
    async run(_ctx: unknown, fn: (tx: Tx, events: unknown[]) => Promise<{ response: unknown; events?: unknown[] }>) {
      const events: unknown[] = [];
      const outcome = await fn(tx, events);
      return { ...outcome, events: outcome.events ?? events };
    },
  };
  const database = {
    async query(sql: string, values?: unknown[]) {
      captured.push({ sql, values });
      const rows = queue.shift() ?? [];
      return { rows, rowCount: rows.length };
    },
  };
  const actionAttempts = {
    async consume(scope: string, subject: string) {
      captured.push({ sql: 'action_limit', values: [scope, subject] });
      return allowed
        ? { allowed: true, attempts: 1, remaining: 4, retryAfterSeconds: 0 }
        : { allowed: false, attempts: 5, remaining: 0, retryAfterSeconds: 1800 };
    },
  };
  const service = new AccountDeletionService(database as never, unitOfWork as never, actionAttempts as never);
  return { service, captured, getTxCalls: () => txCalls };
}

describe('AccountDeletionService (P3-001 lifecycle)', () => {
  let passwordHash: string;
  beforeAll(async () => {
    passwordHash = await hashPassword('CorrectHorseBattery1!');
  });

  it('requires an explicit confirmation phrase and non-empty password before any DB or limiter work', async () => {
    const { service, captured } = makeService([]);
    await expect(service.requestDeletion(USER_ID, '00000000-0000-4000-8000-0000000000c1', { password: 'x', confirmation: '' })).rejects.toMatchObject({
      code: 'VALIDATION_FAILED',
    });
    await expect(service.requestDeletion(USER_ID, '00000000-0000-4000-8000-0000000000c1', { password: '', confirmation: 'DELETE' })).rejects.toMatchObject({
      code: 'UNAUTHENTICATED',
    });
    expect(captured).toHaveLength(0);
  });

  it('rejects when the account-deletion action rate limit is exhausted', async () => {
    const { service, captured } = makeService([], false);
    await expect(
      service.requestDeletion(USER_ID, '00000000-0000-4000-8000-0000000000c1', { password: 'CorrectHorseBattery1!', confirmation: 'DELETE' }),
    ).rejects.toMatchObject({ code: 'RATE_LIMITED' });
    expect(captured[0]).toMatchObject({ sql: 'action_limit', values: ['account_deletion', USER_ID] });
    expect(captured).toHaveLength(1);
  });

  it('requires fresh password re-authentication and rejects incorrect passwords', async () => {
    const { service, captured } = makeService([[{ password_hash: passwordHash, account_status: 'active' }]]);
    await expect(
      service.requestDeletion(USER_ID, '00000000-0000-4000-8000-0000000000c1', { password: 'WrongPassword1!', confirmation: 'DELETE' }),
    ).rejects.toMatchObject({ code: 'UNAUTHENTICATED' });
    expect(captured.some((c) => c.sql.includes('identity_deletion_requests'))).toBe(false);
  });

  it('creates a pending deletion, marks the account, revokes sessions and audits the request', async () => {
    const { service, captured, getTxCalls } = makeService([
      [{ password_hash: passwordHash, account_status: 'active' }],
      [],
      [ROW],
      [{ id: 'session-1' }, { id: 'session-2' }],
      [],
    ]);
    const state = await service.requestDeletion(USER_ID, '00000000-0000-4000-8000-0000000000c1', {
      password: 'CorrectHorseBattery1!',
      confirmation: 'DELETE',
      },
      { idempotencyKey: 'delete-1' },
    );
    expect(state).toEqual({
      id: ROW.id,
      status: 'requested',
      requestedAt: ROW.requested_at,
      scheduledFor: ROW.scheduled_for,
      resolvedAt: null,
      completedAt: null,
    });
    expect(getTxCalls()).toBe(5);
    const txSql = captured.filter((c) => c.sql !== 'action_limit').slice(1);
    expect(String(txSql[0]!.sql)).toContain("status = 'requested'");
    expect(txSql[1]!.values).toEqual([USER_ID, 14]);
    expect(String(txSql[1]!.sql)).toContain('INSERT INTO identity_deletion_requests');
    expect(String(txSql[2]!.sql)).toContain("account_status = 'deletion_pending'");
    expect(String(txSql[3]!.sql)).toContain('UPDATE identity_sessions');
    expect(txSql[3]!.values).toEqual([USER_ID, '00000000-0000-4000-8000-0000000000c1']);
    expect(String(txSql[3]!.sql)).toContain('id <> $2');
    expect(String(txSql[4]!.sql)).toContain('identity.account_deletion_requested');
    expect(txSql[4]!.values?.[2]).toContain('revokedSessions');
  });

  it('returns the existing pending request instead of creating a duplicate', async () => {
    const { service, captured, getTxCalls } = makeService([
      [{ password_hash: passwordHash, account_status: 'deletion_pending' }],
      [ROW],
    ]);
    const state = await service.requestDeletion(USER_ID, '00000000-0000-4000-8000-0000000000c1', {
      password: 'CorrectHorseBattery1!',
      confirmation: 'DELETE',
    });
    expect(state.id).toBe(ROW.id);
    expect(getTxCalls()).toBe(1);
    expect(captured.some((c) => c.sql.includes('identity.account_deletion_requested'))).toBe(false);
  });

  it('cancels only the caller request and rejects when none exists', async () => {
    const cancelled = { ...ROW, status: 'cancelled', resolved_at: '2026-12-16T01:00:00.000Z' };
    const first = makeService([[cancelled], [], []]);
    const result = await first.service.cancelDeletion(USER_ID);
    expect(result.status).toBe('cancelled');
    expect(first.captured[0]!.values).toEqual([USER_ID]);
    expect(String(first.captured[1]!.sql)).toContain("account_status = 'active'");
    expect(String(first.captured[2]!.sql)).toContain('identity.account_deletion_cancelled');

    const second = makeService([[]]);
    await expect(second.service.cancelDeletion(USER_ID)).rejects.toMatchObject({ code: 'NOT_FOUND' });
  });

  it('reports pending status scoped to the authenticated user', async () => {
    const { service, captured } = makeService([[ROW]]);
    await expect(service.getDeletionStatus(USER_ID)).resolves.toEqual({
      active: expect.objectContaining({ id: ROW.id, status: 'requested' }),
    });
    expect(captured[0]!.values).toEqual([USER_ID]);
  });

  it('completes due deletions, anonymises the account and publishes an erasure event once', async () => {
    const { service, captured } = makeService([
      [{ count: '1' }], // retention-blocked count
      [ROW], // due request
      [{ id: USER_ID }], // anonymised user
      [{ id: 'session-1' }], // revoked sessions
      [],
      [],
      [],
      [{ id: ROW.id }], // completed request
      [], // audit
      [{ count: '0' }], // remaining due
    ]);
    const report = await service.executeDueDeletions();
    expect(report).toEqual({ completed: 1, blockedByRetention: 1, deferred: 0 });

    const eventSql = captured.filter((c) => c.sql.includes('identity.account_deletion_completed'));
    expect(eventSql).toHaveLength(1);
    const anonymized = captured.find((c) => c.sql.includes("password_hash = 'disabled$account$deleted'"));
    expect(anonymized?.values).toEqual([USER_ID, `deleted+${USER_ID}@deleted.invalid`]);
    expect(captured.some((c) => c.sql.includes('DELETE FROM identity_mfa_factors'))).toBe(true);
    expect(captured.some((c) => c.sql.includes('SKIP LOCKED'))).toBe(true);
    expect(captured.some((c) => c.sql.includes('retention_hold = false'))).toBe(true);
  });
});

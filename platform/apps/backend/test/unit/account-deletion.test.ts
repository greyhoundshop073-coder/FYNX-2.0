import { AccountDeletionService } from '../../src/modules/identity/account-deletion.service';

type Row = Record<string, unknown>;
interface Tx {
  query(sql: string, values?: unknown[]): Promise<{ rows: Row[]; rowCount: number }>;
}

function makeService(queue: Row[][]) {
  const captured: { sql: string; values?: unknown[] }[] = [];
  const tx: Tx = {
    async query(sql: string, values?: unknown[]) {
      captured.push({ sql, values });
      const rows = queue.shift() ?? [];
      return { rows, rowCount: rows.length };
    },
  };
  const unitOfWork = {
    async run(_ctx: unknown, fn: (tx: Tx) => Promise<{ response: unknown }>) {
      return fn(tx);
    },
  };
  const database = {
    async query(sql: string, values?: unknown[]) {
      captured.push({ sql, values });
      const rows = queue.shift() ?? [];
      return { rows, rowCount: rows.length };
    },
  };
  const service = new AccountDeletionService(database as never, unitOfWork as never);
  return { service, captured };
}

const USER_ID = '00000000-0000-4000-8000-0000000000u1';
const ROW = {
  id: '00000000-0000-4000-8000-0000000000d1',
  status: 'requested',
  requested_at: '2026-12-16T00:00:00.000Z',
  scheduled_for: '2026-12-30T00:00:00.000Z',
  resolved_at: null,
};

describe('AccountDeletionService (P2-008 retention/deletion interface)', () => {
  it('creates a 14-day pending request scoped to the authenticated user and audits it', async () => {
    const { service, captured } = makeService([[], [ROW], []]);
    const state = await service.requestDeletion(USER_ID);
    expect(state).toEqual({
      id: ROW.id,
      status: 'requested',
      requestedAt: '2026-12-16T00:00:00.000Z',
      scheduledFor: '2026-12-30T00:00:00.000Z',
      resolvedAt: null,
    });
    expect(captured[0]!.values).toEqual([USER_ID]);
    expect(String(captured[0]!.sql)).toContain("status = 'requested'");
    expect(captured[1]!.values).toEqual([USER_ID, 14]);
    expect(captured[2]!.values?.[0]).toBe(USER_ID);
    expect(String(captured[2]!.sql)).toContain('identity.account_deletion_requested');
  });

  it('returns the existing pending request instead of creating a duplicate', async () => {
    const { service, captured } = makeService([[ROW]]);
    const state = await service.requestDeletion(USER_ID);
    expect(state.id).toBe(ROW.id);
    expect(captured).toHaveLength(1);
    expect(String(captured[0]!.sql)).toContain('SELECT');
  });

  it('cancels only the caller request and rejects when none exists', async () => {
    const cancelled = { ...ROW, status: 'cancelled', resolved_at: '2026-12-16T01:00:00.000Z' };
    const first = makeService([[cancelled], []]);
    const result = await first.service.cancelDeletion(USER_ID);
    expect(result.status).toBe('cancelled');
    expect(first.captured[0]!.values).toEqual([USER_ID]);
    expect(String(first.captured[1]!.sql)).toContain('identity.account_deletion_cancelled');

    const second = makeService([[]]);
    await expect(second.service.cancelDeletion(USER_ID)).rejects.toMatchObject({ code: 'NOT_FOUND' });
  });

  it('reports status scoped to the authenticated user', async () => {
    const { service, captured } = makeService([[ROW]]);
    await expect(service.getDeletionStatus(USER_ID)).resolves.toEqual({
      active: expect.objectContaining({ id: ROW.id, status: 'requested' }),
    });
    expect(captured[0]!.values).toEqual([USER_ID]);
  });
});

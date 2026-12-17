import { describe, expect, it, jest } from '@jest/globals';
import { MediaLifecycleService } from '../../src/modules/media/media-lifecycle.service';
import type { MediaStorageProvider } from '../../src/modules/media/media-storage.provider';

type QueryResult = { rows: unknown[]; rowCount: number };
type QueryHandler = (sql: string, values?: unknown[]) => QueryResult;

function make(handler: QueryHandler, storage: MediaStorageProvider | null = null) {
  const query = jest.fn(async (sql: string, values?: unknown[]) => handler(sql, values));
  const database = { withTransaction: jest.fn(async (_m: string, fn: (tx: { query: typeof query }) => Promise<unknown>) => fn({ query })) };
  const events: { topic: string; idempotencyKey: string; payload: Record<string, unknown>; headers?: Record<string, string> }[] = [];
  const run = jest.fn(async (_options: { module: string }, work: () => Promise<{ response: unknown; events?: typeof events }>) => {
    const result = await work();
    events.push(...(result.events ?? []));
    return { response: result.response, replayed: false };
  });
  return {
    service: new MediaLifecycleService(database as never, { run } as never, storage),
    query,
    database,
    events,
    run,
  };
}

const ASSET_ID = '00000000-0000-4000-8000-0000000000aa';
const OWNER_ID = '00000000-0000-4000-8000-0000000000bb';

function fakeStorage(overrides: Partial<MediaStorageProvider> = {}): MediaStorageProvider {
  return {
    provider: 'verified-test-provider',
    createUploadGrant: jest.fn(async () => ({ url: 'https://storage.invalid/upload', expiresAt: new Date() })),
    createDownloadGrant: jest.fn(async () => ({ url: 'https://storage.invalid/download', expiresAt: new Date() })),
    deleteObject: jest.fn(async () => undefined),
    ...overrides,
  } as unknown as MediaStorageProvider;
}

describe('MediaLifecycleService ownership, expiry, cleanup and retention (P2-005)', () => {
  it('hides foreign assets behind NOT_FOUND when cancelling', async () => {
    const { service } = make((sql) => {
      if (sql.includes('FOR UPDATE')) return { rows: [{ id: ASSET_ID, owner_user_id: 'someone-else', status: 'upload_pending' }], rowCount: 1 };
      return { rows: [], rowCount: 0 };
    });
    await expect(service.cancelUpload(OWNER_ID, ASSET_ID)).rejects.toMatchObject({ code: 'NOT_FOUND' });
  });

  it('rejects cancelling an asset that is not a pending upload', async () => {
    const { service } = make((sql) => {
      if (sql.includes('FOR UPDATE')) return { rows: [{ id: ASSET_ID, owner_user_id: OWNER_ID, status: 'ready' }], rowCount: 1 };
      return { rows: [], rowCount: 0 };
    });
    await expect(service.cancelUpload(OWNER_ID, ASSET_ID)).rejects.toMatchObject({ code: 'CONFLICT' });
  });

  it('cancels an owned pending upload and marks storage cleanup as pending', async () => {
    const calls: string[] = [];
    const { service } = make((sql) => {
      calls.push(sql);
      if (sql.includes('SELECT')) return { rows: [{ id: ASSET_ID, owner_user_id: OWNER_ID, status: 'upload_pending' }], rowCount: 1 };
      return { rows: [], rowCount: 1 };
    });
    await expect(service.cancelUpload(OWNER_ID, ASSET_ID)).resolves.toEqual({ assetId: ASSET_ID, status: 'expired' });
    expect(calls.some((sql) => sql.includes("status = 'expired'") && sql.includes('storage_cleanup_pending = true'))).toBe(true);
  });

  it('rejects a malformed asset id before touching the database', async () => {
    const { service, database } = make(() => ({ rows: [], rowCount: 0 }));
    await expect(service.cancelUpload(OWNER_ID, 'not-a-uuid')).rejects.toMatchObject({ code: 'VALIDATION_FAILED' });
    expect(database.withTransaction).not.toHaveBeenCalled();
  });

  it('caps a huge sweep limit at the maximum batch size', async () => {
    const captured: unknown[][] = [];
    const { service } = make((_sql, values) => {
      captured.push(values ?? []);
      return { rows: [{ id: ASSET_ID }], rowCount: 1 };
    });
    await expect(service.expireStaleUploads(5000)).resolves.toEqual({ expiredUploads: 1 });
    expect(captured[0]).toEqual([200]);
  });

  it('uses SKIP LOCKED and a bounded limit when expiring uploads', async () => {
    let seen = '';
    const { service } = make((sql, values) => {
      if (sql.includes('WITH due')) {
        seen = sql;
        expect(values).toEqual([25]);
        return { rows: [{ id: ASSET_ID }], rowCount: 1 };
      }
      return { rows: [], rowCount: 0 };
    });
    await service.expireStaleUploads(25);
    expect(seen).toContain('FOR UPDATE SKIP LOCKED');
    expect(seen).toContain("status = 'expired'");
  });

  it('never reports object deletion without a verified storage provider', async () => {
    const { service } = make((sql) => {
      if (sql.includes('count(*)')) return { rows: [{ count: '3' }], rowCount: 1 };
      return { rows: [], rowCount: 0 };
    }, null);
    await expect(service.cleanupPendingObjectDeletes(50)).resolves.toEqual({ deleted: 0, pending: 3 });
  });

  it('holds the row lock across the provider delete and pending-flag clear', async () => {
    const order: string[] = [];
    const storage = fakeStorage({
      deleteObject: jest.fn(async () => {
        order.push('delete');
      }),
    });
    const { service, query, database } = make((sql) => {
      if (sql.includes('storage_cleanup_pending = true AND object_key IS NOT NULL')) {
        order.push('select');
        return { rows: [{ id: ASSET_ID, object_key: 'media/locked' }], rowCount: 1 };
      }
      if (sql.includes('SET storage_cleanup_pending = false')) {
        order.push('update');
        return { rows: [], rowCount: 1 };
      }
      if (sql.includes('count(*)')) return { rows: [{ count: '0' }], rowCount: 1 };
      return { rows: [], rowCount: 0 };
    }, storage);
    database.withTransaction.mockImplementation(async (_m: string, fn: (tx: { query: typeof query }) => Promise<unknown>) => {
      order.push('begin');
      try {
        return await fn({ query });
      } finally {
        order.push('end');
      }
    });
    await expect(service.cleanupPendingObjectDeletes(10)).resolves.toEqual({ deleted: 1, pending: 0 });
    expect(order.slice(0, 5)).toEqual(['begin', 'select', 'delete', 'update', 'end']);
  });

  it('keeps cleanup pending when storage delete fails and clears it on success', async () => {
    let deleteAttempts = 0;
    const storage = fakeStorage({
      deleteObject: jest.fn(async () => {
        deleteAttempts += 1;
        if (deleteAttempts === 1) throw new Error('storage unavailable');
        return undefined;
      }),
    });
    const { service, query } = make((sql) => {
      if (sql.includes('storage_cleanup_pending = true AND object_key IS NOT NULL')) {
        return { rows: [{ id: ASSET_ID, object_key: 'media/aa' }], rowCount: 1 };
      }
      if (sql.includes('SET storage_cleanup_pending = false')) return { rows: [], rowCount: 1 };
      if (sql.includes('count(*)')) return { rows: [{ count: '1' }], rowCount: 1 };
      return { rows: [], rowCount: 0 };
    }, storage);
    await expect(service.cleanupPendingObjectDeletes(10)).resolves.toEqual({ deleted: 0, pending: 1 });
    await expect(service.cleanupPendingObjectDeletes(10)).resolves.toEqual({ deleted: 1, pending: 1 });
    expect(storage.deleteObject).toHaveBeenCalledWith('media/aa');
    expect(query).not.toHaveBeenCalledWith(expect.stringContaining('storage_key'), expect.anything());
  });

  it('moves ready assets past retention to delete_pending with a default 365-day window', async () => {
    let seenSql = '';
    let seenValues: unknown[] | undefined;
    const { service } = make((sql, values) => {
      seenSql = sql;
      seenValues = values;
      return { rows: [{ id: ASSET_ID }], rowCount: 1 };
    });
    await expect(service.applyRetention(9999)).resolves.toEqual({ moved: 1 });
    expect(seenValues).toEqual([200, 365]);
    expect(seenSql).toContain("status = 'delete_pending'");
    expect(seenSql).toContain('FOR UPDATE SKIP LOCKED');
  });

  it('requests missing inspections through idempotent outbox events', async () => {
    const { service, events, run } = make((sql) => {
      if (sql.includes("status = 'uploaded'")) return { rows: [{ id: ASSET_ID }], rowCount: 1 };
      return { rows: [], rowCount: 0 };
    });
    await expect(service.requestMissingInspections(10)).resolves.toEqual({ inspectionsRequested: 1 });
    expect(run).toHaveBeenCalledWith({ module: 'media' }, expect.any(Function));
    expect(events).toEqual([{
      topic: 'media.asset.inspection_requested',
      idempotencyKey: `media-inspection:${ASSET_ID}:v1`,
      payload: { assetId: ASSET_ID },
      headers: { 'fynx-module': 'media' },
    }]);
  });
});

import { OutboxDispatcher } from '../../src/platform/outbox/outbox.dispatcher';
import type { OutboxRecord, OutboxService } from '../../src/platform/outbox/outbox.service';

function record(overrides: Partial<OutboxRecord> = {}): OutboxRecord {
  return {
    id: '00000000-0000-4000-8000-000000000001',
    topic: 'system.echo.requested',
    payload: { message: 'hello' },
    headers: {},
    idempotencyKey: 'key-1',
    status: 'in_flight',
    attempts: 1,
    availableAt: new Date(),
    lockedBy: 'worker-test',
    lockedAt: new Date(),
    leaseToken: 'lease-token-1',
    lastError: null,
    createdAt: new Date(),
    deliveredAt: null,
    ...overrides,
  };
}

interface FakeOutbox {
  outbox: OutboxService;
  claimed: OutboxRecord[][];
  delivered: string[];
  failed: { id: string; error: string; maxAttempts: number }[];
}

function fakeOutbox(batches: OutboxRecord[][]): FakeOutbox {
  const claimed: OutboxRecord[][] = [];
  const delivered: string[] = [];
  const failed: { id: string; error: string; maxAttempts: number }[] = [];
  const outbox = {
    async claimBatch() {
      const next = batches.shift() ?? [];
      claimed.push(next);
      return next;
    },
    async markDelivered(id: string, leaseToken: string) {
      expect(leaseToken).toBe('lease-token-1');
      delivered.push(id);
      return true;
    },
    async markFailed(id: string, leaseToken: string, error: string, maxAttempts: number) {
      expect(leaseToken).toBe('lease-token-1');
      failed.push({ id, error, maxAttempts });
      return record({ id, status: 'pending' });
    },
  } as unknown as OutboxService;
  return { outbox, claimed, delivered, failed };
}

const quietLogger = { log: () => undefined, warn: () => undefined, error: () => undefined };

describe('outbox dispatcher', () => {
  it('delivers a claimed message exactly once per run', async () => {
    const fake = fakeOutbox([[record()]]);
    const dispatcher = new OutboxDispatcher({
      outbox: fake.outbox,
      handlers: new Map([['system.echo.requested', async () => undefined]]),
      workerId: 'worker-test',
      batchSize: 10,
      maxAttempts: 5,
      lockSeconds: 60,
      pollMs: 10,
      logger: quietLogger,
    });

    await expect(dispatcher.runOnce()).resolves.toEqual({ claimed: 1, delivered: 1, failed: 0 });
    expect(fake.delivered).toEqual(['00000000-0000-4000-8000-000000000001']);
    expect(fake.failed).toEqual([]);
  });

  it('records the handler error and keeps the attempt budget', async () => {
    const fake = fakeOutbox([[record({ attempts: 2 })]]);
    const dispatcher = new OutboxDispatcher({
      outbox: fake.outbox,
      handlers: new Map([
        [
          'system.echo.requested',
          async () => {
            throw new Error('downstream unavailable');
          },
        ],
      ]),
      workerId: 'worker-test',
      batchSize: 10,
      maxAttempts: 5,
      lockSeconds: 60,
      pollMs: 10,
      logger: quietLogger,
    });

    await expect(dispatcher.runOnce()).resolves.toEqual({ claimed: 1, delivered: 0, failed: 1 });
    expect(fake.failed).toEqual([
      { id: '00000000-0000-4000-8000-000000000001', error: 'downstream unavailable', maxAttempts: 5 },
    ]);
    expect(fake.delivered).toEqual([]);
  });

  it('dead-letters a topic with no registered handler instead of retrying forever', async () => {
    const fake = fakeOutbox([[record({ topic: 'unknown.topic' })]]);
    const dispatcher = new OutboxDispatcher({
      outbox: fake.outbox,
      handlers: new Map(),
      workerId: 'worker-test',
      batchSize: 10,
      maxAttempts: 5,
      lockSeconds: 60,
      pollMs: 10,
      logger: quietLogger,
    });

    await dispatcher.runOnce();
    expect(fake.failed).toHaveLength(1);
    expect(fake.failed[0]?.maxAttempts).toBe(1);
    expect(fake.failed[0]?.error).toContain('No handler registered for topic "unknown.topic"');
  });

  it('stops after the current batch when the abort signal fires', async () => {
    const controller = new AbortController();
    const fake = fakeOutbox([
      [record()],
      [],
    ]);
    const dispatcher = new OutboxDispatcher({
      outbox: fake.outbox,
      handlers: new Map([
        [
          'system.echo.requested',
          async () => {
            controller.abort();
          },
        ],
      ]),
      workerId: 'worker-test',
      batchSize: 10,
      maxAttempts: 5,
      lockSeconds: 60,
      pollMs: 10,
      logger: quietLogger,
    });

    await expect(dispatcher.start(controller.signal)).resolves.toBeUndefined();
    expect(fake.claimed).toHaveLength(1);
    expect(fake.delivered).toHaveLength(1);
  });
  it('does not wait for the poll interval when shutdown arrives during an empty claim', async () => {
    const controller = new AbortController();
    const outbox = {
      async claimBatch() {
        controller.abort();
        return [];
      },
    } as unknown as OutboxService;
    const dispatcher = new OutboxDispatcher({
      outbox,
      handlers: new Map(),
      workerId: 'worker-test',
      batchSize: 10,
      maxAttempts: 5,
      lockSeconds: 60,
      pollMs: 30_000,
      logger: quietLogger,
    });

    const startedAt = Date.now();
    await expect(dispatcher.start(controller.signal)).resolves.toBeUndefined();
    expect(Date.now() - startedAt).toBeLessThan(500);
  });

});

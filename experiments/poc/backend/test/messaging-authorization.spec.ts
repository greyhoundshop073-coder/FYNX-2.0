import { ConflictException, ForbiddenException, UnauthorizedException } from '@nestjs/common';
import { MessagingService } from '../src/messaging.service';
import { SessionService } from '../src/session.service';
import { PostgresPoolService } from '../src/postgres-pool.service';

/**
 * FYNX-P0-005 regression: messaging authorization and idempotency.
 *
 * Defect: conversation membership was locked with FOR KEY SHARE, which only
 * conflicts with updates that change key columns and therefore does NOT block
 * `UPDATE conversation_members SET active = false`. A membership revocation
 * could commit between the authorization check and the message write.
 */

type QueryLog = Array<{ sql: string; params?: unknown[] }>;

const SESSION_ROW = {
  subject_id: 'user-a',
  expires_at_ms: String(Number.MAX_SAFE_INTEGER),
  revoked: false,
};

const MESSAGE_ROW = {
  id: '41',
  conversation_id: 'conv-1',
  sender_id: 'user-a',
  body: 'hello',
  context_product_id: null,
  created_at: new Date('2024-01-01T00:00:00Z'),
};

function makeClient(options: {
  log: QueryLog;
  messageInsertRowCount?: number;
  existingMessage?: typeof MESSAGE_ROW;
  membershipRowCount?: number;
}) {
  const log = options.log;
  const client = {
    release: () => undefined,
    query: async (sql: string, params?: unknown[]) => {
      const text = String(sql).replace(/\s+/g, ' ').trim();
      log.push({ sql: text, params });
      if (/^(BEGIN|COMMIT|ROLLBACK)/i.test(text)) return { rows: [], rowCount: null };
      if (/fynx_poc_sessions/.test(text)) return { rows: [SESSION_ROW], rowCount: 1 };
      if (/conversation_members/.test(text)) {
        const rowCount = options.membershipRowCount ?? 1;
        return { rows: rowCount ? [{}] : [], rowCount };
      }
      if (/INSERT INTO "[a-z0-9_]+"\."messages"/.test(text)) {
        const rowCount = options.messageInsertRowCount ?? 1;
        return { rows: rowCount ? [MESSAGE_ROW] : [], rowCount };
      }
      if (/SELECT id, conversation_id, sender_id, body, context_product_id, created_at/.test(text)) {
        return options.existingMessage
          ? { rows: [options.existingMessage], rowCount: 1 }
          : { rows: [], rowCount: 0 };
      }
      if (/INSERT INTO "[a-z0-9_]+"\."outbox"/.test(text)) return { rows: [], rowCount: 1 };
      return { rows: [], rowCount: 0 };
    },
  };
  return client;
}

function makeDatabase(client: unknown): PostgresPoolService {
  return {
    pool: {
      connect: async () => client,
      query: async (sql: string) => {
        const text = String(sql);
        if (/fynx_poc_sessions/.test(text)) return { rows: [SESSION_ROW], rowCount: 1 };
        return { rows: [], rowCount: 0 };
      },
    },
  } as unknown as PostgresPoolService;
}

function build(log: QueryLog, overrides: Parameters<typeof makeClient>[0] extends never ? never : Partial<Parameters<typeof makeClient>[0]> = {}) {
  const client = makeClient({ log, ...overrides });
  const database = makeDatabase(client);
  const sessions = new SessionService(database);
  const marketplace = {
    assertProductConversationContext: async () => undefined,
  } as unknown as ConstructorParameters<typeof MessagingService>[1];
  return new MessagingService(database, marketplace, sessions);
}

describe('messaging membership locking and idempotency', () => {
  const originalEnv = { ...process.env };

  beforeAll(() => {
    process.env.POC_MODE = 'true';
    process.env.DATABASE_URL = 'postgres://poc@127.0.0.1:55432/fynx_poc';
  });

  afterAll(() => {
    process.env = { ...originalEnv };
  });

  it('locks the membership row with FOR SHARE so revocation serializes with a send', async () => {
    const log: QueryLog = [];
    const service = build(log);

    const result = await service.sendMessage({
      conversationId: 'conv-1',
      sessionToken: 'demo-token-user-a',
      idempotencyKey: 'idem-1',
      body: 'hello',
    });

    expect(result.duplicate).toBe(false);
    const membersQuery = log.find((entry) => /conversation_members/.test(entry.sql));
    expect(membersQuery).toBeDefined();
    expect(membersQuery!.sql).toContain('FOR SHARE');
    expect(membersQuery!.sql).not.toContain('FOR KEY SHARE');
  });

  it('writes the message and its outbox event in one transaction', async () => {
    const log: QueryLog = [];
    const service = build(log);

    await service.sendMessage({
      conversationId: 'conv-1',
      sessionToken: 'demo-token-user-a',
      idempotencyKey: 'idem-2',
      body: 'hello',
    });

    const indexOf = (pattern: RegExp) => log.findIndex((entry) => pattern.test(entry.sql));
    const begin = indexOf(/^BEGIN/);
    const messageInsert = indexOf(/INSERT INTO "[a-z0-9_]+"\."messages"/);
    const outboxInsert = indexOf(/INSERT INTO "[a-z0-9_]+"\."outbox"/);
    const commit = indexOf(/^COMMIT/);

    expect(begin).toBe(0);
    expect(messageInsert).toBeGreaterThan(begin);
    expect(outboxInsert).toBeGreaterThan(messageInsert);
    expect(commit).toBeGreaterThan(outboxInsert);
    expect(log[messageInsert].sql).toContain('ON CONFLICT (conversation_id, sender_id, idempotency_key)');
    expect(log[commit + 1]).toBeUndefined();
  });

  it('replays a repeated idempotency key without writing a second message or event', async () => {
    const log: QueryLog = [];
    const service = build(log, { messageInsertRowCount: 0, existingMessage: MESSAGE_ROW });

    const result = await service.sendMessage({
      conversationId: 'conv-1',
      sessionToken: 'demo-token-user-a',
      idempotencyKey: '  idem-3  ',
      body: 'hello',
    });

    expect(result.duplicate).toBe(true);
    expect(result.message.id).toBe('41');
    expect(log.some((entry) => /INSERT INTO "[a-z0-9_]+"\."outbox"/.test(entry.sql))).toBe(false);
  });

  it('rejects a reused idempotency key carrying a different payload', async () => {
    const log: QueryLog = [];
    const service = build(log, {
      messageInsertRowCount: 0,
      existingMessage: { ...MESSAGE_ROW, body: 'different' },
    });

    await expect(
      service.sendMessage({
        conversationId: 'conv-1',
        sessionToken: 'demo-token-user-a',
        idempotencyKey: 'idem-4',
        body: 'hello',
      }),
    ).rejects.toBeInstanceOf(ConflictException);
    expect(log.some((entry) => /^ROLLBACK/.test(entry.sql))).toBe(true);
  });

  it('refuses a sender who is not a member of the conversation', async () => {
    const log: QueryLog = [];
    const service = build(log, { membershipRowCount: 0 });

    await expect(
      service.sendMessage({
        conversationId: 'conv-1',
        sessionToken: 'demo-token-user-a',
        idempotencyKey: 'idem-5',
        body: 'hello',
      }),
    ).rejects.toBeInstanceOf(ForbiddenException);
    expect(log.some((entry) => /^ROLLBACK/.test(entry.sql))).toBe(true);
  });

  it('refuses a missing idempotency key at the service boundary', async () => {
    const log: QueryLog = [];
    const service = build(log);

    await expect(
      service.sendMessage({
        conversationId: 'conv-1',
        sessionToken: 'demo-token-user-a',
        idempotencyKey: '   ',
        body: 'hello',
      }),
    ).rejects.toBeInstanceOf(ConflictException);
  });
});

describe('private resource authorization uses the locking transaction', () => {
  const originalEnv = { ...process.env };

  beforeAll(() => {
    process.env.POC_MODE = 'true';
    process.env.DATABASE_URL = 'postgres://poc@127.0.0.1:55432/fynx_poc';
  });

  afterAll(() => {
    process.env = { ...originalEnv };
  });

  it('authorizes inside a transaction that holds FOR SHARE on the session row', async () => {
    const log: QueryLog = [];
    const client = makeClient({ log });
    const service = new SessionService(makeDatabase(client));

    const resource = await service.getPrivateResource('user-a', 'demo-token-user-a');

    expect(resource.ownerId).toBe('user-a');
    const sessionQuery = log.find((entry) => /fynx_poc_sessions/.test(entry.sql));
    expect(sessionQuery!.sql).toContain('FOR SHARE');
    expect(log[0].sql).toMatch(/^BEGIN/);
    expect(log.some((entry) => /^COMMIT/.test(entry.sql))).toBe(true);
  });

  it('rejects a cross-owner read and rolls the transaction back', async () => {
    const log: QueryLog = [];
    const client = makeClient({ log });
    const service = new SessionService(makeDatabase(client));

    await expect(service.getPrivateResource('user-b', 'demo-token-user-a')).rejects.toBeInstanceOf(
      UnauthorizedException,
    );
    expect(log.some((entry) => /^ROLLBACK/.test(entry.sql))).toBe(true);
  });
});

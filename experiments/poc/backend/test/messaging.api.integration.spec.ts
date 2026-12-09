import { createHash } from 'node:crypto';
import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { AddressInfo } from 'node:net';
import { Pool } from 'pg';
import { AppModule } from '../src/app.module';
import { readConversationMessages as readExpoMessages, sendConversationMessage as sendExpoMessage } from '../../mobile/expo/src/api/messaging';

describe('PostgreSQL-backed messaging HTTP API', () => {
  let app: INestApplication | undefined;
  let ddlPool: Pool;
  let baseUrl: string;
  const schema = `fynx_message_api_${process.pid}_${Date.now()}`;
  const table = (name: string) => `"${schema}"."${name}"`;
  const endpoint = '/poc/conversations/CONVO-A/messages';

  beforeAll(async () => {
    if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL is required for the messaging API integration test');
    process.env.POC_MODE = 'true';
    process.env.POC_MESSAGING_SCHEMA = schema;
    process.env.POC_MARKETPLACE_SCHEMA = schema;

    ddlPool = new Pool({ connectionString: process.env.DATABASE_URL, max: 4 });
    await ddlPool.query(`CREATE SCHEMA "${schema}"`);
    await ddlPool.query(
      `CREATE TABLE ${table('conversations')} (
        id text PRIMARY KEY,
        created_at timestamptz NOT NULL DEFAULT now()
      )`,
    );
    await ddlPool.query(
      `CREATE TABLE ${table('conversation_members')} (
        conversation_id text NOT NULL REFERENCES ${table('conversations')}(id) ON DELETE CASCADE,
        user_id text NOT NULL,
        PRIMARY KEY (conversation_id, user_id)
      )`,
    );
    await ddlPool.query(
      `CREATE TABLE ${table('messages')} (
        id bigserial PRIMARY KEY,
        conversation_id text NOT NULL REFERENCES ${table('conversations')}(id) ON DELETE CASCADE,
        sender_id text NOT NULL,
        idempotency_key text NOT NULL,
        body text NOT NULL CHECK (length(trim(body)) > 0),
        context_product_id text,
        created_at timestamptz NOT NULL DEFAULT now(),
        UNIQUE (conversation_id, sender_id, idempotency_key)
      )`,
    );
    await ddlPool.query(
      `CREATE TABLE ${table('outbox')} (
        id bigserial PRIMARY KEY,
        event_key text NOT NULL UNIQUE,
        event_type text NOT NULL,
        aggregate_id text NOT NULL,
        payload jsonb NOT NULL,
        created_at timestamptz NOT NULL DEFAULT now(),
        published_at timestamptz
      )`,
    );
    await ddlPool.query(
      `CREATE TABLE ${table('listings')} (
        product_id text PRIMARY KEY,
        seller_shop_id text NOT NULL,
        title text NOT NULL,
        description text NOT NULL,
        category text NOT NULL,
        status text NOT NULL CHECK (status IN ('ACTIVE', 'UNLISTED', 'DELETED')),
        created_at timestamptz NOT NULL DEFAULT now()
      )`,
    );
    await ddlPool.query(
      `CREATE TABLE ${table('listing_variants')} (
        variant_id text PRIMARY KEY,
        product_id text NOT NULL REFERENCES ${table('listings')}(product_id) ON DELETE CASCADE,
        label text NOT NULL,
        sku text NOT NULL,
        price_minor bigint NOT NULL CHECK (price_minor > 0),
        currency char(3) NOT NULL,
        available_stock integer NOT NULL CHECK (available_stock >= 0)
      )`,
    );
    await ddlPool.query(
      `INSERT INTO ${table('listings')} (product_id, seller_shop_id, title, description, category, status)
       VALUES
         ('PRODUCT-A', 'SHOP-A', 'Synthetic blue jacket', 'Synthetic blue jacket listing', 'fashion', 'ACTIVE'),
         ('PRODUCT-B', 'SHOP-A', 'Synthetic cotton shirt', 'Synthetic cotton shirt listing', 'fashion', 'ACTIVE')`,
    );
    await ddlPool.query(
      `INSERT INTO ${table('listing_variants')}
       (variant_id, product_id, label, sku, price_minor, currency, available_stock)
       VALUES
         ('VARIANT-A-BLUE', 'PRODUCT-A', 'Blue', 'SKU-A-BLUE', 150000, 'NGN', 2),
         ('VARIANT-A-LAST', 'PRODUCT-A', 'Limited edition', 'SKU-A-LAST', 180000, 'NGN', 1),
         ('VARIANT-B-ONE', 'PRODUCT-B', 'Standard', 'SKU-B-ONE', 90000, 'NGN', 5)`,
    );
    await ddlPool.query(`INSERT INTO ${table('conversations')} (id)
      VALUES ('CONVO-A'), ('CONVO-NO-SELLER'), ('CONVO-FORMER-STAFF')`);
    await ddlPool.query(
      `INSERT INTO ${table('conversation_members')} (conversation_id, user_id)
       VALUES ('CONVO-A', 'user-a'), ('CONVO-A', 'user-b'),
              ('CONVO-NO-SELLER', 'user-b'), ('CONVO-NO-SELLER', 'user-c'),
              ('CONVO-FORMER-STAFF', 'user-a'), ('CONVO-FORMER-STAFF', 'staff-a')`,
    );

    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication();
    await app.listen(0, '0.0.0.0');
    const address = app.getHttpServer().address() as AddressInfo;
    baseUrl = `http://127.0.0.1:${address.port}`;
  }, 20_000);

  afterAll(async () => {
    if (app) await app.close();
    if (ddlPool) {
      await ddlPool.query(`DROP SCHEMA IF EXISTS "${schema}" CASCADE`).catch(() => undefined);
      await ddlPool.end();
    }
    delete process.env.POC_MESSAGING_SCHEMA;
    delete process.env.POC_MARKETPLACE_SCHEMA;
  });

  beforeEach(async () => {
    // Each HTTP test starts with the same isolated conversation state. Without
    // this reset, earlier sends leak into later history/cursor assertions.
    await ddlPool.query(`TRUNCATE TABLE ${table('messages')}, ${table('outbox')} RESTART IDENTITY`);
    await ddlPool.query(
      `INSERT INTO ${table('conversation_members')} (conversation_id, user_id)
       VALUES ('CONVO-A', 'user-a'), ('CONVO-A', 'user-b')
       ON CONFLICT (conversation_id, user_id) DO NOTHING`,
    );
  });

  beforeEach(async () => {
    // Keep synthetic session state independent between API scenarios.
    for (const token of ['demo-token-user-a', 'demo-token-user-b', 'demo-token-user-c', 'demo-token-staff-a']) {
      const hash = createHash('sha256').update(token, 'utf8').digest('hex');
      await ddlPool.query(
        `UPDATE public.fynx_poc_sessions SET revoked = false, revoked_at = NULL WHERE token_hash = $1`,
        [hash],
      );
    }
  });

  async function http(
    method: 'GET' | 'POST',
    path: string,
    token?: string,
    body?: Record<string, unknown>,
  ): Promise<Response> {
    const headers: Record<string, string> = {};
    if (token) headers.authorization = `Bearer ${token}`;
    if (body !== undefined) headers['content-type'] = 'application/json';
    return fetch(`${baseUrl}${path}`, {
      method,
      headers,
      ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
    });
  }

  it('requires a valid session and server-side conversation membership', async () => {
    const payload = { idempotencyKey: 'outsider-1', body: 'must not persist' };
    expect((await http('POST', endpoint, undefined, payload)).status).toBe(401);
    expect((await http('POST', endpoint, 'demo-token-user-c', payload)).status).toBe(403);
    expect((await http('GET', endpoint, 'demo-token-user-c')).status).toBe(403);

    const count = await ddlPool.query(`SELECT count(*)::int AS count FROM ${table('messages')}`);
    expect(count.rows[0].count).toBe(0);
  });

  it('runs the Expo TASK-06 client against PostgreSQL messaging with idempotent replay and history read', async () => {
    const key = 'expo-client-message-0001';
    const first = await sendExpoMessage(
      baseUrl,
      'demo-token-user-b',
      'CONVO-A',
      key,
      'Message sent through the Expo mobile API client',
      'PRODUCT-A',
    );
    expect(first.duplicate).toBe(false);
    expect(first.message).toMatchObject({
      conversationId: 'CONVO-A',
      senderId: 'user-b',
      body: 'Message sent through the Expo mobile API client',
      contextProductId: 'PRODUCT-A',
    });

    const replay = await sendExpoMessage(
      baseUrl,
      'demo-token-user-b',
      'CONVO-A',
      key,
      'Message sent through the Expo mobile API client',
      'PRODUCT-A',
    );
    expect(replay.duplicate).toBe(true);
    expect(String(replay.message.id)).toBe(String(first.message.id));

    const history = await readExpoMessages(baseUrl, 'demo-token-user-b', 'CONVO-A');
    expect(history.messages.some((message) => String(message.id) === String(first.message.id))).toBe(true);
  });

  it('keeps the Expo messaging client behind backend session and membership authorization', async () => {
    await expect(sendExpoMessage(
      baseUrl,
      'demo-token-user-c',
      'CONVO-A',
      'expo-client-outsider-0002',
      'This message must not persist',
    )).rejects.toMatchObject({ name: 'MessagingApiError', status: 403 });

    await expect(readExpoMessages(baseUrl, 'demo-token-expired', 'CONVO-A'))
      .rejects.toMatchObject({ name: 'MessagingApiError', status: 401 });
  });

  it('persists messages and suppresses a duplicate HTTP submission', async () => {
    const payload = {
      idempotencyKey: 'http-user-b-product-enquiry-1',
      body: 'Synthetic buyer enquiry from USER-B about PRODUCT-A',
      contextProductId: 'PRODUCT-A',
    };
    const firstResponse = await http('POST', endpoint, 'demo-token-user-b', payload);
    expect(firstResponse.status).toBe(201);
    const first = await firstResponse.json() as {
      message: { id: string; conversationId: string; senderId: string; body: string; contextProductId: string };
      duplicate: boolean;
    };
    expect(first.duplicate).toBe(false);
    expect(first.message).not.toHaveProperty('priceMinor');
    expect(first.message).not.toHaveProperty('availableStock');
    expect(first.message).not.toHaveProperty('orderStatus');
    expect(first.message).toMatchObject({
      conversationId: 'CONVO-A',
      senderId: 'user-b',
      body: payload.body,
      contextProductId: 'PRODUCT-A',
    });

    const duplicateResponse = await http('POST', endpoint, 'demo-token-user-b', payload);
    expect(duplicateResponse.status).toBe(201);
    const duplicate = await duplicateResponse.json() as typeof first;
    expect(duplicate.duplicate).toBe(true);
    expect(duplicate.message.id).toBe(first.message.id);

    // Whitespace variants are the same caller-supplied idempotency identity.
    const whitespaceReplay = await http('POST', endpoint, 'demo-token-user-b', {
      ...payload,
      idempotencyKey: `  ${payload.idempotencyKey}  `,
    });
    expect(whitespaceReplay.status).toBe(201);
    const whitespaceDuplicate = await whitespaceReplay.json() as typeof first;
    expect(whitespaceDuplicate.duplicate).toBe(true);
    expect(whitespaceDuplicate.message.id).toBe(first.message.id);

    const changedBody = await http('POST', endpoint, 'demo-token-user-b', {
      ...payload,
      body: 'Changed content must not reuse the original idempotency key',
    });
    expect(changedBody.status).toBe(409);

    const changedProduct = await http('POST', endpoint, 'demo-token-user-b', {
      ...payload,
      contextProductId: 'PRODUCT-B',
    });
    expect(changedProduct.status).toBe(409);

    const outbox = await ddlPool.query(
      `SELECT count(*)::int AS count, min(event_type) AS event_type
       FROM ${table('outbox')} WHERE aggregate_id = $1`,
      [first.message.id],
    );
    expect(outbox.rows[0].count).toBe(1);
    expect(outbox.rows[0].event_type).toBe('message.created');
  });

  it('serializes concurrent duplicate HTTP submissions into one durable message and outbox event', async () => {
    const payload = {
      idempotencyKey: 'http-concurrent-user-a-message-1',
      body: 'Concurrent synthetic message from USER-A',
      contextProductId: 'PRODUCT-A',
    };
    const responses = await Promise.all(
      Array.from({ length: 16 }, () => http('POST', endpoint, 'demo-token-user-a', payload)),
    );
    expect(responses.every((response) => response.status === 201)).toBe(true);

    const results = await Promise.all(
      responses.map(async (response) => response.json() as Promise<{
        message: { id: string };
        duplicate: boolean;
      }>),
    );
    expect(results.filter((result) => !result.duplicate)).toHaveLength(1);
    expect(new Set(results.map((result) => result.message.id)).size).toBe(1);

    const persisted = await ddlPool.query(
      `SELECT
        (SELECT count(*)::int FROM ${table('messages')} WHERE idempotency_key = $1) AS messages,
        (SELECT count(*)::int FROM ${table('outbox')} WHERE event_type = 'message.created'
          AND aggregate_id = (SELECT id::text FROM ${table('messages')} WHERE idempotency_key = $1)) AS outbox`,
      [payload.idempotencyKey],
    );
    expect(persisted.rows[0]).toMatchObject({ messages: 1, outbox: 1 });
  });

  it('supports authorized reads and cursor-based reconnect catch-up', async () => {
    // Seed this scenario through the public API. The beforeEach reset deliberately
    // removes all prior-test messages, so history must not depend on test order.
    const seedResponse = await http(
      'POST',
      endpoint,
      'demo-token-user-a',
      {
        idempotencyKey: 'history-seed-user-a-message-1',
        body: 'Synthetic history seed from USER-A',
        contextProductId: 'PRODUCT-A',
      },
    );
    expect(seedResponse.status).toBe(201);
    const seed = await seedResponse.json() as {
      message: { id: string; body: string; contextProductId: string | null };
      duplicate: boolean;
    };
    expect(seed.duplicate).toBe(false);

    const firstReadResponse = await http('GET', endpoint, 'demo-token-user-b');
    expect(firstReadResponse.status).toBe(200);
    const firstRead = await firstReadResponse.json() as {
      messages: Array<{ id: string; body: string; contextProductId: string | null }>;
    };
    expect(firstRead.messages).toHaveLength(1);
    expect(firstRead.messages[0]).toMatchObject({
      id: seed.message.id,
      body: 'Synthetic history seed from USER-A',
      contextProductId: 'PRODUCT-A',
    });
    const firstMessageId = firstRead.messages[0].id;

    const replyResponse = await http(
      'POST',
      endpoint,
      'demo-token-user-b',
      { idempotencyKey: 'http-user-b-message-1', body: 'Synthetic reply from USER-B' },
    );
    expect(replyResponse.status).toBe(201);
    const reply = await replyResponse.json() as { message: { id: string }; duplicate: boolean };
    expect(reply.duplicate).toBe(false);

    const catchUpResponse = await http('GET', `${endpoint}?afterId=${firstMessageId}`, 'demo-token-user-a');
    expect(catchUpResponse.status).toBe(200);
    const catchUp = await catchUpResponse.json() as { messages: Array<{ id: string; body: string }> };
    expect(catchUp.messages).toHaveLength(1);
    expect(catchUp.messages[0].id).toBe(reply.message.id);
    expect(catchUp.messages[0].body).toBe('Synthetic reply from USER-B');

    const counts = await ddlPool.query(
      `SELECT
        (SELECT count(*)::int FROM ${table('messages')}) AS messages,
        (SELECT count(*)::int FROM ${table('outbox')}) AS outbox`,
    );
    expect(counts.rows[0]).toMatchObject({ messages: 2, outbox: 2 });
  });

  it('serializes message sends against concurrent conversation-membership revocation', async () => {
    const revocation = await ddlPool.connect();
    let sendResponse: Response | undefined;
    try {
      await revocation.query('BEGIN');
      await revocation.query(
        `DELETE FROM ${table('conversation_members')}
         WHERE conversation_id = 'CONVO-A' AND user_id = 'user-b'`,
      );

      const sendPromise = http('POST', endpoint, 'demo-token-user-b', {
        idempotencyKey: 'send-racing-with-revocation',
        body: 'This message must not pass a committed revocation',
      });

      let waitingForMembershipLock = false;
      for (let attempt = 0; attempt < 100; attempt += 1) {
        const waiting = await ddlPool.query(
          `SELECT 1
           FROM pg_stat_activity
           WHERE wait_event_type = 'Lock'
             AND query ILIKE '%conversation_members%'
             AND query ILIKE '%FOR SHARE%'
             AND query NOT ILIKE '%FOR KEY SHARE%'
             AND pid <> pg_backend_pid()
           LIMIT 1`,
        );
        if (waiting.rowCount === 1) {
          waitingForMembershipLock = true;
          break;
        }
        await new Promise((resolve) => setTimeout(resolve, 10));
      }
      expect(waitingForMembershipLock).toBe(true);

      await revocation.query('COMMIT');
      sendResponse = await sendPromise;
      expect(sendResponse.status).toBe(403);

      const persisted = await ddlPool.query(
        `SELECT count(*)::int AS count
         FROM ${table('messages')}
         WHERE idempotency_key = 'send-racing-with-revocation'`,
      );
      expect(persisted.rows[0].count).toBe(0);
    } finally {
      await revocation.query('ROLLBACK').catch(() => undefined);
      revocation.release();
    }
  });


  it('requires an active canonical listing and seller/buyer participants for product-linked chat', async () => {
    const missingProduct = await http('POST', endpoint, 'demo-token-user-b', {
      idempotencyKey: 'chat-missing-product',
      body: 'Ask about a product that does not exist',
      contextProductId: 'PRODUCT-MISSING',
    });
    expect(missingProduct.status).toBe(404);

    const noSeller = await http(
      'POST',
      '/poc/conversations/CONVO-NO-SELLER/messages',
      'demo-token-user-b',
      {
        idempotencyKey: 'chat-without-seller',
        body: 'This conversation has no member of the product seller shop',
        contextProductId: 'PRODUCT-A',
      },
    );
    expect(noSeller.status).toBe(403);

    const forgedCommercialFacts = await http('POST', endpoint, 'demo-token-user-b', {
      idempotencyKey: 'chat-forged-commercial-facts',
      body: 'The chat must not carry its own price or stock authority',
      contextProductId: 'PRODUCT-A',
      priceMinor: 1,
      availableStock: 999,
      orderStatus: 'PAID',
    });
    expect(forgedCommercialFacts.status).toBe(400);

    const persisted = await ddlPool.query(
      `SELECT count(*)::int AS count FROM ${table('messages')}
       WHERE idempotency_key IN ('chat-missing-product', 'chat-without-seller', 'chat-forged-commercial-facts')`,
    );
    expect(persisted.rows[0].count).toBe(0);
  });

  it('does not treat a revoked former shop member as an external buyer', async () => {
    await ddlPool.query(
      `UPDATE public.fynx_poc_shop_memberships
       SET active = false, membership_version = membership_version + 1, updated_at = now()
       WHERE shop_id = 'SHOP-A' AND user_id = 'staff-a'`,
    );
    try {
      const response = await http(
        'POST',
        '/poc/conversations/CONVO-FORMER-STAFF/messages',
        'demo-token-staff-a',
        {
          idempotencyKey: 'former-staff-cannot-be-buyer',
          body: 'A revoked shop member must not be treated as a marketplace buyer',
          contextProductId: 'PRODUCT-A',
        },
      );
      expect(response.status).toBe(403);
      const persisted = await ddlPool.query(
        `SELECT count(*)::int AS count FROM ${table('messages')}
         WHERE idempotency_key = 'former-staff-cannot-be-buyer'`,
      );
      expect(persisted.rows[0].count).toBe(0);
    } finally {
      await ddlPool.query(
        `UPDATE public.fynx_poc_shop_memberships
         SET active = true, membership_version = membership_version + 1, updated_at = now()
         WHERE shop_id = 'SHOP-A' AND user_id = 'staff-a'`,
      );
    }
  });

  it('does not commit product chat after the seller leaves the conversation', async () => {
    const revocation = await ddlPool.connect();
    let sendPromise: Promise<Response> | undefined;
    try {
      await revocation.query('BEGIN');
      await revocation.query(
        `DELETE FROM ${table('conversation_members')}
         WHERE conversation_id = 'CONVO-A' AND user_id = 'user-a'`,
      );
      sendPromise = http('POST', endpoint, 'demo-token-user-b', {
        idempotencyKey: 'seller-leaves-during-product-chat',
        body: 'This product enquiry must not commit after seller removal',
        contextProductId: 'PRODUCT-A',
      });
      let waitingForSellerMembershipLock = false;
      for (let attempt = 0; attempt < 100; attempt += 1) {
        const waiting = await ddlPool.query(
          `SELECT 1 FROM pg_stat_activity
           WHERE wait_event_type = 'Lock'
             AND query ILIKE '%FOR SHARE OF conversation_member%'
             AND pid <> pg_backend_pid()
           LIMIT 1`,
        );
        if (waiting.rowCount === 1) {
          waitingForSellerMembershipLock = true;
          break;
        }
        await new Promise((resolve) => setTimeout(resolve, 10));
      }
      expect(waitingForSellerMembershipLock).toBe(true);
      await revocation.query('COMMIT');
      const response = await sendPromise;
      expect(response.status).toBe(403);
      const persisted = await ddlPool.query(
        `SELECT count(*)::int AS count FROM ${table('messages')}
         WHERE idempotency_key = 'seller-leaves-during-product-chat'`,
      );
      expect(persisted.rows[0].count).toBe(0);
    } finally {
      await revocation.query('ROLLBACK').catch(() => undefined);
      revocation.release();
    }
  });
  it('revokes only the authenticated current session and blocks its next request', async () => {
    expect((await http('GET', '/poc/me', 'demo-token-user-c')).status).toBe(200);
    const revoke = await http('POST', '/poc/session/revoke', 'demo-token-user-c');
    expect(revoke.status).toBe(201);
    expect(await revoke.json()).toEqual({ revoked: true });

    expect((await http('GET', '/poc/me', 'demo-token-user-c')).status).toBe(401);
    expect((await http('POST', endpoint, 'demo-token-user-c', {
      idempotencyKey: 'revoked-session-send',
      body: 'must not be accepted',
    })).status).toBe(401);
    expect((await http('GET', '/poc/me', 'demo-token-user-a')).status).toBe(200);
  });

  it('rejects a message send when session revocation commits before transactional authorization', async () => {
    const revocation = await ddlPool.connect();
    const rawToken = 'demo-token-user-a';
    const tokenHash = createHash('sha256').update(rawToken, 'utf8').digest('hex');
    let sendPromise: Promise<Response> | undefined;
    let committed = false;
    try {
      await revocation.query('BEGIN');
      await revocation.query(
        `UPDATE public.fynx_poc_sessions SET revoked = true, revoked_at = now()
         WHERE token_hash = $1 AND revoked = false`,
        [tokenHash],
      );
      sendPromise = http('POST', endpoint, rawToken, {
        idempotencyKey: 'message-session-revocation-race',
        body: 'This message must not commit after session revocation',
      });
      let waiting = false;
      for (let attempt = 0; attempt < 100; attempt += 1) {
        const result = await ddlPool.query(
          `SELECT 1 FROM pg_stat_activity WHERE wait_event_type = 'Lock'
           AND query ILIKE '%FOR SHARE%' AND query ILIKE '%fynx_poc_sessions%'
           AND pid <> pg_backend_pid() LIMIT 1`,
        );
        if (result.rowCount === 1) { waiting = true; break; }
        await new Promise((resolve) => setTimeout(resolve, 10));
      }
      expect(waiting).toBe(true);
      await revocation.query('COMMIT');
      committed = true;
      expect((await sendPromise).status).toBe(401);
      const count = await ddlPool.query(
        `SELECT count(*)::int AS count FROM ${table('messages')}
         WHERE idempotency_key = 'message-session-revocation-race'`,
      );
      expect(count.rows[0].count).toBe(0);
      const outbox = await ddlPool.query(
        `SELECT count(*)::int AS count FROM ${table('outbox')}`,
      );
      expect(outbox.rows[0].count).toBe(0);
    } finally {
      if (!committed) await revocation.query('ROLLBACK').catch(() => undefined);
      await sendPromise?.catch(() => undefined);
      revocation.release();
    }
  });

  it('rejects a message history read when session revocation commits before transactional authorization', async () => {
    const revocation = await ddlPool.connect();
    const rawToken = 'demo-token-user-b';
    const tokenHash = createHash('sha256').update(rawToken, 'utf8').digest('hex');
    let readPromise: Promise<Response> | undefined;
    let committed = false;
    try {
      await revocation.query('BEGIN');
      await revocation.query(
        `UPDATE public.fynx_poc_sessions SET revoked = true, revoked_at = now()
         WHERE token_hash = $1 AND revoked = false`,
        [tokenHash],
      );
      readPromise = http('GET', endpoint, rawToken);
      let waiting = false;
      for (let attempt = 0; attempt < 100; attempt += 1) {
        const result = await ddlPool.query(
          `SELECT 1 FROM pg_stat_activity WHERE wait_event_type = 'Lock'
           AND query ILIKE '%FOR SHARE%' AND query ILIKE '%fynx_poc_sessions%'
           AND pid <> pg_backend_pid() LIMIT 1`,
        );
        if (result.rowCount === 1) { waiting = true; break; }
        await new Promise((resolve) => setTimeout(resolve, 10));
      }
      expect(waiting).toBe(true);
      await revocation.query('COMMIT');
      committed = true;
      expect((await readPromise).status).toBe(401);
    } finally {
      if (!committed) await revocation.query('ROLLBACK').catch(() => undefined);
      await readPromise?.catch(() => undefined);
      revocation.release();
    }
  });

  it('validates request bounds and denies access after membership revocation', async () => {
    expect((await http('GET', `${endpoint}?afterId=-1`, 'demo-token-user-a')).status).toBe(400);
    expect((await http('GET', `${endpoint}?limit=101`, 'demo-token-user-a')).status).toBe(400);
    expect((await http('POST', endpoint, 'demo-token-user-a', {
      idempotencyKey: 'empty-message',
      body: '   ',
    })).status).toBe(400);

    await ddlPool.query(
      `DELETE FROM ${table('conversation_members')} WHERE conversation_id = 'CONVO-A' AND user_id = 'user-b'`,
    );
    expect((await http('GET', endpoint, 'demo-token-user-b')).status).toBe(403);
    expect((await http('POST', endpoint, 'demo-token-user-b', {
      idempotencyKey: 'revoked-member-send',
      body: 'must be denied',
    })).status).toBe(403);
  });
});

import assert from 'node:assert/strict';
import { Pool } from 'pg';

if (process.env.POC_MODE !== 'true' || !process.env.DATABASE_URL) {
  throw new Error('Refusing messaging integration tests outside the isolated PostgreSQL POC database');
}

const pool = new Pool({ connectionString: process.env.DATABASE_URL, max: 32 });
const schema = `fynx_msg_poc_${process.pid}_${Date.now()}`;
const table = (name) => `"${schema}"."${name}"`;

class ForbiddenError extends Error {
  constructor() {
    super('Conversation membership required');
    this.name = 'ForbiddenError';
  }
}

async function assertMember(client, conversationId, userId) {
  const result = await client.query(
    `SELECT 1 FROM ${table('conversation_members')}
     WHERE conversation_id = $1 AND user_id = $2`,
    [conversationId, userId],
  );
  if (result.rowCount !== 1) throw new ForbiddenError();
}

async function sendMessage({ conversationId, senderId, idempotencyKey, body, contextProductId = null }) {
  if (!body || !body.trim()) throw new Error('message body is required');
  if (!idempotencyKey || !idempotencyKey.trim()) throw new Error('idempotency key is required');

  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    await assertMember(client, conversationId, senderId);

    const inserted = await client.query(
      `INSERT INTO ${table('messages')}
        (conversation_id, sender_id, idempotency_key, body, context_product_id)
       VALUES ($1, $2, $3, $4, $5)
       ON CONFLICT (conversation_id, sender_id, idempotency_key) DO NOTHING
       RETURNING id, conversation_id, sender_id, idempotency_key, body, context_product_id, created_at`,
      [conversationId, senderId, idempotencyKey, body, contextProductId],
    );

    if (inserted.rowCount === 0) {
      const existing = await client.query(
        `SELECT id, conversation_id, sender_id, idempotency_key, body, context_product_id, created_at
         FROM ${table('messages')}
         WHERE conversation_id = $1 AND sender_id = $2 AND idempotency_key = $3`,
        [conversationId, senderId, idempotencyKey],
      );
      if (existing.rowCount !== 1) throw new Error('idempotent message row not found after conflict');
      await client.query('COMMIT');
      return { message: existing.rows[0], duplicate: true };
    }

    const message = inserted.rows[0];
    const eventKey = `message.created:${message.id}`;
    const payload = {
      messageId: String(message.id),
      conversationId,
      senderId,
      contextProductId,
    };
    await client.query(
      `INSERT INTO ${table('outbox')} (event_key, event_type, aggregate_id, payload)
       VALUES ($1, 'message.created', $2, $3::jsonb)`,
      [eventKey, String(message.id), JSON.stringify(payload)],
    );

    await client.query('COMMIT');
    return { message, duplicate: false };
  } catch (error) {
    await client.query('ROLLBACK').catch(() => undefined);
    throw error;
  } finally {
    client.release();
  }
}

async function readMessages({ conversationId, userId, afterId = 0, limit = 100 }) {
  const client = await pool.connect();
  try {
    await assertMember(client, conversationId, userId);
    const result = await client.query(
      `SELECT id, conversation_id, sender_id, body, context_product_id, created_at
       FROM ${table('messages')}
       WHERE conversation_id = $1 AND id > $2
       ORDER BY id ASC
       LIMIT $3`,
      [conversationId, afterId, limit],
    );
    return result.rows;
  } finally {
    client.release();
  }
}

async function main() {
  try {
    await pool.query(`CREATE SCHEMA "${schema}"`);
    await pool.query(
      `CREATE TABLE ${table('conversations')} (
        id text PRIMARY KEY,
        created_at timestamptz NOT NULL DEFAULT now()
      )`,
    );
    await pool.query(
      `CREATE TABLE ${table('conversation_members')} (
        conversation_id text NOT NULL REFERENCES ${table('conversations')}(id) ON DELETE CASCADE,
        user_id text NOT NULL,
        PRIMARY KEY (conversation_id, user_id)
      )`,
    );
    await pool.query(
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
    await pool.query(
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
    await pool.query(`INSERT INTO ${table('conversations')} (id) VALUES ('CONVO-A')`);
    await pool.query(
      `INSERT INTO ${table('conversation_members')} (conversation_id, user_id)
       VALUES ('CONVO-A', 'USER-A'), ('CONVO-A', 'USER-B')`,
    );

    await assert.rejects(
      sendMessage({
        conversationId: 'CONVO-A',
        senderId: 'USER-C',
        idempotencyKey: 'outsider-send',
        body: 'must not be persisted',
      }),
      ForbiddenError,
      'non-member must not send to a private conversation',
    );
    await assert.rejects(
      readMessages({ conversationId: 'CONVO-A', userId: 'USER-C' }),
      ForbiddenError,
      'non-member must not read private conversation history',
    );
    const deniedState = await pool.query(
      `SELECT count(*)::int AS messages FROM ${table('messages')}`,
    );
    assert.equal(deniedState.rows[0].messages, 0);
    process.stdout.write('PASS messaging authorization: non-member send/read denied with no message side effect\n');

    const concurrent = await Promise.all(
      Array.from({ length: 32 }, () =>
        sendMessage({
          conversationId: 'CONVO-A',
          senderId: 'USER-A',
          idempotencyKey: 'USER-A-MSG-001',
          body: 'Synthetic hello from USER-A',
          contextProductId: 'PRODUCT-A',
        }),
      ),
    );
    assert.equal(concurrent.filter((item) => !item.duplicate).length, 1, 'only one concurrent request should create the message');
    assert.equal(concurrent.filter((item) => item.duplicate).length, 31, 'other concurrent requests should resolve to the same message');
    const firstMessageId = Number(concurrent[0].message.id);
    assert.ok(concurrent.every((item) => Number(item.message.id) === firstMessageId));
    assert.equal(concurrent[0].message.context_product_id, 'PRODUCT-A');

    const firstRead = await readMessages({ conversationId: 'CONVO-A', userId: 'USER-B' });
    assert.equal(firstRead.length, 1, 'message is visible to the other authorized participant after commit');
    assert.equal(firstRead[0].body, 'Synthetic hello from USER-A');
    const outboxAfterFirst = await pool.query(
      `SELECT event_key, event_type, aggregate_id, payload
       FROM ${table('outbox')}
       WHERE aggregate_id = $1`,
      [String(firstMessageId)],
    );
    assert.equal(outboxAfterFirst.rowCount, 1, 'message and outbox event must commit together');
    assert.equal(outboxAfterFirst.rows[0].event_type, 'message.created');
    assert.equal(outboxAfterFirst.rows[0].payload.messageId, String(firstMessageId));
    assert.equal(outboxAfterFirst.rows[0].payload.contextProductId, 'PRODUCT-A');
    process.stdout.write('PASS messaging idempotency/outbox: 32 concurrent duplicate sends create one durable message and one outbox event\n');

    const replay = await sendMessage({
      conversationId: 'CONVO-A',
      senderId: 'USER-A',
      idempotencyKey: 'USER-A-MSG-001',
      body: 'Synthetic hello from USER-A',
      contextProductId: 'PRODUCT-A',
    });
    assert.equal(replay.duplicate, true);
    assert.equal(Number(replay.message.id), firstMessageId);

    const second = await sendMessage({
      conversationId: 'CONVO-A',
      senderId: 'USER-B',
      idempotencyKey: 'USER-B-MSG-001',
      body: 'Synthetic reply from USER-B',
    });
    assert.equal(second.duplicate, false);

    const catchUp = await readMessages({
      conversationId: 'CONVO-A',
      userId: 'USER-A',
      afterId: firstMessageId,
    });
    assert.equal(catchUp.length, 1, 'reconnect cursor should return only messages after the supplied id');
    assert.equal(Number(catchUp[0].id), Number(second.message.id));
    assert.equal(catchUp[0].body, 'Synthetic reply from USER-B');

    const counts = await pool.query(
      `SELECT
        (SELECT count(*)::int FROM ${table('messages')}) AS message_count,
        (SELECT count(*)::int FROM ${table('outbox')}) AS outbox_count`,
    );
    assert.equal(counts.rows[0].message_count, 2);
    assert.equal(counts.rows[0].outbox_count, 2);
    process.stdout.write('PASS messaging reconnect: authorized cursor catch-up is ordered and duplicate replay creates no extra delivery event\n');

    await pool.query(
      `DELETE FROM ${table('conversation_members')} WHERE conversation_id = 'CONVO-A' AND user_id = 'USER-B'`,
    );
    await assert.rejects(
      readMessages({ conversationId: 'CONVO-A', userId: 'USER-B' }),
      ForbiddenError,
      'revoked conversation membership must block subsequent history reads',
    );
    await assert.rejects(
      sendMessage({
        conversationId: 'CONVO-A',
        senderId: 'USER-B',
        idempotencyKey: 'USER-B-MSG-002',
        body: 'must be denied after membership revocation',
      }),
      ForbiddenError,
      'revoked conversation membership must block subsequent sends',
    );
    process.stdout.write('PASS messaging revocation: removed member cannot read or send after access revocation\n');
    process.stdout.write('POSTGRES_MESSAGING_RESULT=PASS\n');
  } finally {
    await pool.query(`DROP SCHEMA IF EXISTS "${schema}" CASCADE`).catch(() => undefined);
    await pool.end();
  }
}

main().catch((error) => {
  process.stderr.write(`PostgreSQL messaging POC failed: ${error instanceof Error ? error.stack ?? error.message : String(error)}\n`);
  process.exitCode = 1;
});

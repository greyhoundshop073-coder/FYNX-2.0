import { ConflictException, ForbiddenException, Injectable, InternalServerErrorException } from '@nestjs/common';
import { PoolClient } from 'pg';
import { PostgresPoolService } from './postgres-pool.service';
import { MarketplaceService } from './marketplace.service';
import { SessionService } from './session.service';

type SendMessageInput = {
  conversationId: string;
  sessionToken: string | undefined;
  idempotencyKey: string;
  body: string;
  contextProductId?: string | null;
};

type MessageRow = {
  id: string;
  conversation_id: string;
  sender_id: string;
  body: string;
  context_product_id: string | null;
  created_at: Date | string;
};

function safeSchemaName(): string {
  const value = process.env.POC_MESSAGING_SCHEMA ?? 'fynx_poc_messaging';
  if (!/^[a-z0-9_]{1,48}$/.test(value)) {
    throw new InternalServerErrorException('Invalid isolated POC schema name');
  }
  return value;
}

@Injectable()
export class MessagingService {
  private readonly messagesTable: string;
  private readonly membersTable: string;
  private readonly outboxTable: string;

  constructor(
    private readonly database: PostgresPoolService,
    private readonly marketplace: MarketplaceService,
    private readonly sessions: SessionService,
  ) {
    const schema = safeSchemaName();
    this.messagesTable = `"${schema}"."messages"`;
    this.membersTable = `"${schema}"."conversation_members"`;
    this.outboxTable = `"${schema}"."outbox"`;
  }

  private assertPocMode(): void {
    if (process.env.POC_MODE !== 'true' || !process.env.DATABASE_URL) {
      throw new InternalServerErrorException('Messaging API requires the isolated POC database configuration');
    }
  }

  private async assertMember(client: PoolClient, conversationId: string, userId: string): Promise<void> {
    // FOR SHARE, not FOR KEY SHARE: key-share only conflicts with updates that
    // change key columns, so it would NOT block a concurrent
    // `UPDATE conversation_members SET active = false`. Membership revocation
    // must serialize against an in-flight send/read.
    const result = await client.query(
      `SELECT 1 FROM ${this.membersTable} WHERE conversation_id = $1 AND user_id = $2 FOR SHARE`,
      [conversationId, userId],
    );
    if (result.rowCount !== 1) throw new ForbiddenException('Conversation membership required');
  }

  private shape(row: MessageRow) {
    return {
      id: String(row.id),
      conversationId: row.conversation_id,
      senderId: row.sender_id,
      body: row.body,
      contextProductId: row.context_product_id,
      createdAt: row.created_at,
    };
  }

  async sendMessage(input: SendMessageInput) {
    this.assertPocMode();
    // Canonicalize at the service boundary so every caller shares the same
    // durable idempotency identity, even if it bypasses the HTTP controller.
    const idempotencyKey = input.idempotencyKey.trim();
    if (!idempotencyKey || idempotencyKey.length > 128) {
      throw new ConflictException('A valid message idempotency key is required');
    }
    const client = await this.database.pool.connect();
    try {
      await client.query('BEGIN');
      const session = await this.sessions.authenticateInTransaction(client, input.sessionToken);
      const senderId = session.subjectId;
      await this.assertMember(client, input.conversationId, senderId);

      const inserted = await client.query<MessageRow>(
        `INSERT INTO ${this.messagesTable}
          (conversation_id, sender_id, idempotency_key, body, context_product_id)
         VALUES ($1, $2, $3, $4, $5)
         ON CONFLICT (conversation_id, sender_id, idempotency_key) DO NOTHING
         RETURNING id, conversation_id, sender_id, body, context_product_id, created_at`,
        [
          input.conversationId,
          senderId,
          idempotencyKey,
          input.body,
          input.contextProductId ?? null,
        ],
      );

      if (inserted.rowCount === 0) {
        const existing = await client.query<MessageRow>(
          `SELECT id, conversation_id, sender_id, body, context_product_id, created_at
           FROM ${this.messagesTable}
           WHERE conversation_id = $1 AND sender_id = $2 AND idempotency_key = $3`,
          [input.conversationId, senderId, idempotencyKey],
        );
        if (existing.rowCount !== 1) throw new InternalServerErrorException('Idempotent message record was not found');
        const prior = existing.rows[0];
        if (prior.body !== input.body || prior.context_product_id !== (input.contextProductId ?? null)) {
          throw new ConflictException('Idempotency key was already used with a different message payload');
        }
        await client.query('COMMIT');
        return { message: this.shape(existing.rows[0]), duplicate: true };
      }

      const message = inserted.rows[0];
      if (input.contextProductId) {
        // The chat stores only the canonical product ID. Listing, seller and
        // variant facts remain authoritative in Marketplace, never in chat.
        await this.marketplace.assertProductConversationContext(
          client,
          input.contextProductId,
          input.conversationId,
          this.membersTable,
        );
      }
      const eventKey = `message.created:${message.id}`;
      const payload = {
        messageId: String(message.id),
        conversationId: input.conversationId,
        senderId: senderId,
        contextProductId: input.contextProductId ?? null,
      };
      await client.query(
        `INSERT INTO ${this.outboxTable} (event_key, event_type, aggregate_id, payload)
         VALUES ($1, 'message.created', $2, $3::jsonb)`,
        [eventKey, String(message.id), JSON.stringify(payload)],
      );

      await client.query('COMMIT');
      return { message: this.shape(message), duplicate: false };
    } catch (error) {
      await client.query('ROLLBACK').catch(() => undefined);
      throw error;
    } finally {
      client.release();
    }
  }

  async readMessages(input: { conversationId: string; sessionToken: string | undefined; afterId: number; limit: number }) {
    this.assertPocMode();
    const client = await this.database.pool.connect();
    try {
      await client.query('BEGIN');
      const session = await this.sessions.authenticateInTransaction(client, input.sessionToken);
      // Hold the membership row lock until the history read completes so a
      // concurrent revocation cannot slip between authorization and retrieval.
      await this.assertMember(client, input.conversationId, session.subjectId);
      const result = await client.query<MessageRow>(
        `SELECT id, conversation_id, sender_id, body, context_product_id, created_at
         FROM ${this.messagesTable}
         WHERE conversation_id = $1 AND id > $2
         ORDER BY id ASC
         LIMIT $3`,
        [input.conversationId, input.afterId, input.limit],
      );
      await client.query('COMMIT');
      return result.rows.map((row) => this.shape(row));
    } catch (error) {
      await client.query('ROLLBACK').catch(() => undefined);
      throw error;
    } finally {
      client.release();
    }
  }
}

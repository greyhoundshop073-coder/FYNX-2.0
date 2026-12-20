import { Inject, Injectable } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import type { QueryResultRow } from 'pg';
import { DatabaseService, type TxContext } from '../../platform/database/database.service';
import { DomainError } from '../../platform/errors/domain-error';
import { createPageResult, decodePageCursor, parsePaginationQuery } from '../../platform/contracts/pagination';
import { SOCIAL_ACCESS, type SocialAccess } from '../../platform/contracts/social-access';
import { NOTIFICATION_RECORD_REQUESTED_TOPIC } from '../../platform/events/platform-events';
import { OutboxService, type OutboxRecord } from '../../platform/outbox/outbox.service';
import { parseSendMessageInput, parseStartDirectConversationInput } from './messaging.policy';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const CURSOR_TIMESTAMP = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,6})?Z$/;

interface MessageRow extends QueryResultRow {
  id: string;
  conversation_id: string;
  sender_user_id: string;
  body: string;
  created_at: Date | string;
  cursor_created_at: string;
}
interface ConversationRow extends QueryResultRow {
  id: string;
  peer_user_id: string;
  self_state: string;
  peer_state: string;
  last_message_id: string | null;
  last_message_body: string | null;
  last_message_sender_id: string | null;
  activity_at: Date | string;
  cursor_activity_at: string;
  unread_count: string | number;
}
interface ConversationAccessRow extends QueryResultRow {
  id: string;
  self_state: string;
  peer_user_id: string;
  peer_state: string;
}
interface ParticipantStateRow extends QueryResultRow {
  user_id: string;
  participant_state: string;
}

function iso(value: Date | string): string {
  return value instanceof Date ? value.toISOString() : new Date(value).toISOString();
}

function parseCursor(cursor: string | null): { createdAt: string; id: string } | null {
  if (cursor === null) return null;
  const values = decodePageCursor(cursor);
  if (values.length !== 2 || !CURSOR_TIMESTAMP.test(values[0]!) ||
      !Number.isFinite(Date.parse(values[0]!)) || !UUID.test(values[1]!)) {
    throw new DomainError('VALIDATION_FAILED', 'The message pagination cursor is invalid.');
  }
  return { createdAt: values[0]!, id: values[1]!.toLowerCase() };
}

@Injectable()
export class MessagingService {
  constructor(
    private readonly database: DatabaseService,
    private readonly outbox: OutboxService,
    @Inject(SOCIAL_ACCESS) private readonly social: SocialAccess,
  ) {}

  private async assertCanMessage(senderId: string, recipientId: string): Promise<void> {
    if (senderId === recipientId ||
        !(await this.social.profileExists(recipientId)) ||
        !(await this.social.canReceiveMessageFrom(senderId, recipientId))) {
      throw new DomainError('FORBIDDEN', 'This person is not available for a new message under their privacy settings.');
    }
  }

  async startDirectConversation(senderId: string, input: unknown) {
    const parsed = parseStartDirectConversationInput(input);
    await this.assertCanMessage(senderId, parsed.recipientUserId);
    const directKey = [senderId, parsed.recipientUserId].sort().join(':');

    return this.database.withTransaction('messaging', async (tx) => {
      const insertedConversation = await tx.query<{ id: string }>(
        'INSERT INTO messaging_conversations (id, kind, created_by, direct_key) ' +
        'VALUES ($1, $2, $3, $4) ON CONFLICT (direct_key) DO NOTHING RETURNING id',
        [randomUUID(), 'direct', senderId, directKey],
      );
      let conversationId = insertedConversation.rows[0]?.id;
      if (conversationId === undefined) {
        const existing = await tx.query<{ id: string }>(
          'SELECT id FROM messaging_conversations WHERE direct_key = $1 FOR UPDATE',
          [directKey],
        );
        conversationId = existing.rows[0]?.id;
      }
      if (conversationId === undefined) throw new DomainError('INTERNAL', 'The conversation could not be created.');

      await tx.query(
        'INSERT INTO messaging_participants (conversation_id, user_id, role, participant_state) ' +
        'VALUES ($1, $2, $3, $4) ON CONFLICT (conversation_id, user_id) DO NOTHING',
        [conversationId, senderId, 'owner', 'active'],
      );
      await tx.query(
        'INSERT INTO messaging_participants (conversation_id, user_id, role, participant_state) ' +
        'VALUES ($1, $2, $3, $4) ON CONFLICT (conversation_id, user_id) DO NOTHING',
        [conversationId, parsed.recipientUserId, 'member', 'requested'],
      );

      const states = await tx.query<ParticipantStateRow>(
        'SELECT user_id, participant_state FROM messaging_participants WHERE conversation_id = $1 FOR UPDATE',
        [conversationId],
      );
      const self = states.rows.find((row) => row.user_id === senderId);
      const peer = states.rows.find((row) => row.user_id === parsed.recipientUserId);
      if (!self || !peer) throw new DomainError('INTERNAL', 'Conversation membership could not be loaded.');
      if (self.participant_state === 'requested') {
        throw new DomainError('FORBIDDEN', 'Accept the incoming message request before replying.');
      }
      if (self.participant_state === 'declined' || self.participant_state === 'left') {
        await tx.query(
          'UPDATE messaging_participants SET participant_state = $3, updated_at = now() ' +
          'WHERE conversation_id = $1 AND user_id = $2',
          [conversationId, senderId, 'active'],
        );
      }
      if (peer.participant_state === 'declined' || peer.participant_state === 'left') {
        await tx.query(
          'UPDATE messaging_participants SET participant_state = $3, joined_at = now(), updated_at = now() ' +
          'WHERE conversation_id = $1 AND user_id = $2',
          [conversationId, parsed.recipientUserId, 'requested'],
        );
      }

      if (peer.participant_state === 'requested') {
        const prior = await tx.query<MessageRow>(
          'SELECT id, conversation_id, sender_user_id, body, created_at, ' +
          'to_char(created_at AT TIME ZONE $3, $4) AS cursor_created_at ' +
          'FROM messaging_messages WHERE sender_user_id = $1 AND client_message_id = $2',
          [senderId, parsed.clientMessageId, 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.US"Z"'],
        );
        const previousIntro = await tx.query<{ id: string }>(
          'SELECT id FROM messaging_messages WHERE conversation_id = $1 AND sender_user_id = $2 LIMIT 1',
          [conversationId, senderId],
        );
        if (previousIntro.rows.length > 0) {
          const row = prior.rows[0];
          if (row && row.conversation_id === conversationId && row.body === parsed.body) {
            return { conversationId, message: this.messageView(row), requestState: 'outgoing' as const };
          }
          throw new DomainError('CONFLICT', 'A message request can contain one introductory message until it is accepted.');
        }
      }

      const message = await this.insertMessage(tx, conversationId, senderId, parsed.body, parsed.clientMessageId);
      await tx.query('UPDATE messaging_conversations SET updated_at = now() WHERE id = $1', [conversationId]);
      await this.queueMessageNotification(tx, parsed.recipientUserId, senderId, conversationId, message.id);
      return {
        conversationId,
        message: this.messageView(message),
        requestState: peer.participant_state === 'requested' ? 'outgoing' as const : 'accepted' as const,
      };
    });
  }

  async listConversations(userId: string, query: Record<string, unknown>) {
    const page = parsePaginationQuery(query);
    const cursor = parseCursor(page.cursor);
    const rows = await this.database.withTransaction('messaging', async (tx) =>
      tx.query<ConversationRow>(
        'SELECT c.id, peer.user_id AS peer_user_id, ' +
        'self.participant_state AS self_state, peer.participant_state AS peer_state, ' +
        'latest.id AS last_message_id, latest.body AS last_message_body, ' +
        'latest.sender_user_id AS last_message_sender_id, ' +
        'COALESCE(latest.created_at, c.created_at) AS activity_at, ' +
        'to_char(COALESCE(latest.created_at, c.created_at) AT TIME ZONE $5, $6) AS cursor_activity_at, ' +
        '(SELECT count(*)::int FROM messaging_messages unread ' +
        'WHERE unread.conversation_id = c.id AND unread.sender_user_id <> $1 ' +
        'AND unread.created_at > COALESCE(self.last_read_at, $7::timestamptz) ' +
        'AND unread.deleted_at IS NULL) AS unread_count ' +
        'FROM messaging_conversations c ' +
        'JOIN messaging_participants self ON self.conversation_id = c.id AND self.user_id = $1 ' +
        'JOIN messaging_participants peer ON peer.conversation_id = c.id AND peer.user_id <> $1 ' +
        'LEFT JOIN LATERAL (SELECT id, body, sender_user_id, created_at FROM messaging_messages ' +
        'WHERE conversation_id = c.id AND deleted_at IS NULL ORDER BY created_at DESC, id DESC LIMIT 1) latest ON true ' +
        'WHERE c.kind = $8 AND self.participant_state IN ($9, $10) AND peer.participant_state IN ($9, $10) ' +
        'AND ($2::timestamptz IS NULL OR (COALESCE(latest.created_at, c.created_at), c.id) < ($2::timestamptz, $3::uuid)) ' +
        'ORDER BY COALESCE(latest.created_at, c.created_at) DESC, c.id DESC LIMIT $4',
        [userId, cursor?.createdAt ?? null, cursor?.id ?? null, page.limit + 1,
          'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.US"Z"', 'epoch', 'direct', 'active', 'requested'],
      ),
    );
    const visiblePeers = await this.social.getPublicIdentitySummaries(userId, rows.rows.map((row) => row.peer_user_id));
    const identities = new Map(visiblePeers.map((item) => [item.userId, item]));
    const visibleRows = rows.rows.filter((row) => identities.has(row.peer_user_id));
    const result = createPageResult(visibleRows, page.limit, (row) => [row.cursor_activity_at, row.id]);
    return {
      items: result.items.map((row) => ({
        id: row.id,
        kind: 'direct' as const,
        peer: identities.get(row.peer_user_id)!,
        requestState: row.self_state === 'requested' ? 'incoming' :
          row.peer_state === 'requested' ? 'outgoing' : 'accepted',
        lastMessage: row.last_message_id === null ? null : {
          id: row.last_message_id,
          body: row.last_message_body ?? '',
          senderUserId: row.last_message_sender_id,
        },
        unreadCount: Number(row.unread_count),
        updatedAt: iso(row.activity_at),
      })),
      nextCursor: result.nextCursor,
    };
  }

  async listMessages(userId: string, conversationId: string, query: Record<string, unknown>) {
    const access = await this.getConversationAccess(userId, conversationId);
    if (await this.social.isBlocked(userId, access.peerUserId)) {
      throw new DomainError('NOT_FOUND', 'The conversation was not found.');
    }
    const page = parsePaginationQuery(query);
    const cursor = parseCursor(page.cursor);
    const rows = await this.database.withTransaction('messaging', async (tx) => {
      const sql = 'SELECT id, conversation_id, sender_user_id, body, created_at, ' +
        'to_char(created_at AT TIME ZONE $4, $5) AS cursor_created_at ' +
        'FROM messaging_messages WHERE conversation_id = $1 AND deleted_at IS NULL ' +
        'AND ($2::timestamptz IS NULL OR (created_at, id) < ($2::timestamptz, $3::uuid)) ' +
        'ORDER BY created_at DESC, id DESC LIMIT $6';
      return tx.query<MessageRow>(sql, [
        conversationId, cursor?.createdAt ?? null, cursor?.id ?? null,
        'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.US"Z"', page.limit + 1,
      ]);
    });
    const result = createPageResult(rows.rows, page.limit, (row) => [row.cursor_created_at, row.id]);
    return { items: result.items.map((row) => this.messageView(row)), nextCursor: result.nextCursor };
  }

  async sendMessage(userId: string, conversationId: string, input: unknown) {
    const parsed = parseSendMessageInput(input);
    const access = await this.getConversationAccess(userId, conversationId);
    if (await this.social.isBlocked(userId, access.peerUserId) ||
        !(await this.social.canReceiveMessageFrom(userId, access.peerUserId))) {
      throw new DomainError('FORBIDDEN', 'Messaging is not available under the current privacy settings.');
    }
    if (access.self_state !== 'active') {
      throw new DomainError('FORBIDDEN', 'Accept the incoming message request before replying.');
    }
    if (access.peer_state === 'requested') {
      throw new DomainError('FORBIDDEN', 'Wait for the recipient to accept your message request.');
    }
    if (access.peer_state !== 'active') {
      throw new DomainError('NOT_FOUND', 'The conversation was not found.');
    }
    return this.database.withTransaction('messaging', async (tx) => {
      const message = await this.insertMessage(tx, conversationId, userId, parsed.body, parsed.clientMessageId);
      await tx.query('UPDATE messaging_conversations SET updated_at = now() WHERE id = $1', [conversationId]);
      await this.queueMessageNotification(tx, access.peer_user_id, userId, conversationId, message.id);
      return { conversationId, message: this.messageView(message), requestState: 'accepted' as const };
    });
  }

  async acceptRequest(userId: string, conversationId: string): Promise<void> {
    const result = await this.database.withTransaction('messaging', async (tx) =>
      tx.query(
        'UPDATE messaging_participants SET participant_state = $3, last_read_at = now(), updated_at = now() ' +
        'WHERE conversation_id = $1 AND user_id = $2 AND participant_state = $4',
        [conversationId, userId, 'active', 'requested'],
      ));
    if (!result.rowCount) throw new DomainError('NOT_FOUND', 'The message request was not found.');
  }

  async declineRequest(userId: string, conversationId: string): Promise<void> {
    const result = await this.database.withTransaction('messaging', async (tx) =>
      tx.query(
        'UPDATE messaging_participants SET participant_state = $3, updated_at = now() ' +
        'WHERE conversation_id = $1 AND user_id = $2 AND participant_state = $4',
        [conversationId, userId, 'declined', 'requested'],
      ));
    if (!result.rowCount) throw new DomainError('NOT_FOUND', 'The message request was not found.');
  }

  async markRead(userId: string, conversationId: string): Promise<void> {
    const result = await this.database.withTransaction('messaging', async (tx) =>
      tx.query(
        'UPDATE messaging_participants p SET last_read_at = now(), updated_at = now() ' +
        'FROM messaging_conversations c WHERE p.conversation_id = c.id AND p.conversation_id = $1 ' +
        'AND p.user_id = $2 AND p.participant_state IN ($3, $4) AND c.kind = $5',
        [conversationId, userId, 'active', 'requested', 'direct'],
      ));
    if (!result.rowCount) throw new DomainError('NOT_FOUND', 'The conversation was not found.');
  }

  private async getConversationAccess(userId: string, conversationId: string): Promise<ConversationAccessRow> {
    if (!UUID.test(conversationId)) throw new DomainError('VALIDATION_FAILED', 'Conversation ID is invalid.');
    const result = await this.database.withTransaction('messaging', async (tx) =>
      tx.query<ConversationAccessRow>(
        'SELECT c.id, self.participant_state AS self_state, peer.user_id AS peer_user_id, ' +
        'peer.participant_state AS peer_state FROM messaging_conversations c ' +
        'JOIN messaging_participants self ON self.conversation_id = c.id AND self.user_id = $2 ' +
        'JOIN messaging_participants peer ON peer.conversation_id = c.id AND peer.user_id <> $2 ' +
        'WHERE c.id = $1 AND c.kind = $3 AND self.participant_state IN ($4, $5) ' +
        'AND peer.participant_state IN ($4, $5, $6, $7) LIMIT 1',
        [conversationId, userId, 'direct', 'active', 'requested', 'declined', 'left'],
      ));
    const row = result.rows[0];
    if (!row) throw new DomainError('NOT_FOUND', 'The conversation was not found.');
    return row;
  }

  private async insertMessage(
    tx: TxContext,
    conversationId: string,
    senderId: string,
    body: string,
    clientMessageId: string,
  ): Promise<MessageRow> {
    const inserted = await tx.query<MessageRow>(
      'INSERT INTO messaging_messages (id, conversation_id, sender_user_id, body, client_message_id) ' +
      'VALUES ($1, $2, $3, $4, $5) ON CONFLICT (sender_user_id, client_message_id) DO NOTHING ' +
      'RETURNING id, conversation_id, sender_user_id, body, created_at, ' +
      'to_char(created_at AT TIME ZONE $6, $7) AS cursor_created_at',
      [randomUUID(), conversationId, senderId, body, clientMessageId, 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.US"Z"'],
    );
    if (inserted.rows[0]) return inserted.rows[0];
    const existing = await tx.query<MessageRow>(
      'SELECT id, conversation_id, sender_user_id, body, created_at, ' +
      'to_char(created_at AT TIME ZONE $3, $4) AS cursor_created_at ' +
      'FROM messaging_messages WHERE sender_user_id = $1 AND client_message_id = $2',
      [senderId, clientMessageId, 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.US"Z"'],
    );
    const row = existing.rows[0];
    if (!row || row.conversation_id !== conversationId || row.body !== body) {
      throw new DomainError('CONFLICT', 'This message identifier was already used for a different message.');
    }
    return row;
  }

  private async queueMessageNotification(
    tx: TxContext,
    recipientUserId: string,
    actorUserId: string,
    conversationId: string,
    messageId: string,
  ): Promise<void> {
    await this.outbox.append(tx, {
      topic: NOTIFICATION_RECORD_REQUESTED_TOPIC,
      idempotencyKey: 'message-received:' + messageId,
      payload: {
        recipientUserId,
        type: 'message.received',
        actorUserId,
        targetId: conversationId,
        dedupeKey: 'message:' + messageId,
      },
    });
  }

  private messageView(row: MessageRow) {
    return {
      id: row.id,
      conversationId: row.conversation_id,
      senderUserId: row.sender_user_id,
      kind: 'text' as const,
      body: row.body,
      createdAt: iso(row.created_at),
    };
  }

  async consumeAccountDeletionEvent(event: OutboxRecord): Promise<void> {
    const userId = event.payload.userId;
    if (typeof userId !== 'string' || !UUID.test(userId)) {
      throw new DomainError('VALIDATION_FAILED', 'The account deletion event is invalid.');
    }
    await this.database.withTransaction('messaging', async (tx) => {
      await tx.query(
        'DELETE FROM messaging_conversations WHERE id IN ' +
        '(SELECT conversation_id FROM messaging_participants WHERE user_id = $1)',
        [userId],
      );
    });
  }
}

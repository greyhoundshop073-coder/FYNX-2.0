import { createHash } from 'node:crypto';
import { Injectable } from '@nestjs/common';
import type { QueryResultRow } from 'pg';
import { DatabaseService } from '../../platform/database/database.service';
import { DomainError } from '../../platform/errors/domain-error';
import { createPageResult, decodePageCursor, parsePaginationQuery } from '../../platform/contracts/pagination';
import { IDENTITY_ACCOUNT_DELETION_REQUESTED_TOPIC, NOTIFICATION_RECORD_REQUESTED_TOPIC } from '../../platform/events/platform-events';
import type { OutboxRecord } from '../../platform/outbox/outbox.service';
import { parseNotificationRecordRequest } from './notification-records.policy';

interface NotificationRow extends QueryResultRow {
  id: string;
  type: string;
  actor_user_id: string | null;
  target_type: string;
  target_id: string;
  created_at: Date | string;
  read_at: Date | string | null;
  cursor_created_at: string;
}
interface RecipientContextRow extends QueryResultRow {
  recipient_id: string;
  actor_user_id: string | null;
  in_app_enabled: boolean;
}
interface UnreadCountRow extends QueryResultRow { unread_count: string | number; }

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const CURSOR_TIMESTAMP = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{6}Z$/;

function parseCursor(cursor: string | null): { createdAt: string; id: string } | null {
  if (cursor === null) return null;
  const values = decodePageCursor(cursor);
  if (values.length !== 2 || !CURSOR_TIMESTAMP.test(values[0]!) ||
    !Number.isFinite(Date.parse(values[0]!)) || !UUID.test(values[1]!)) {
    throw new DomainError('VALIDATION_FAILED', 'The notification pagination cursor is invalid.');
  }
  return { createdAt: values[0]!, id: values[1]!.toLowerCase() };
}

function toIso(value: Date | string | null): string | null {
  return value === null ? null : new Date(value).toISOString();
}

@Injectable()
export class NotificationRecordsService {
  constructor(private readonly database: DatabaseService) {}

  /** Consume a durable event using the notifications module's own transaction and dedupe state. */
  async consumeOutboxEvent(event: OutboxRecord): Promise<void> {
    if (event.topic !== NOTIFICATION_RECORD_REQUESTED_TOPIC)
      throw new DomainError('VALIDATION_FAILED', 'Unsupported notification event topic.');
    const notification = parseNotificationRecordRequest(event.payload);

    await this.database.withTransaction('notifications', async (tx) => {
      const receipt = await tx.query(
        `INSERT INTO notification_event_receipts(event_id, outcome)
         VALUES ($1, 'suppressed')
         ON CONFLICT (event_id) DO NOTHING
         RETURNING event_id`,
        [event.id],
      );
      if (receipt.rowCount === 0) return;

      const recipient = await tx.query<RecipientContextRow>(
        `SELECT recipient.id AS recipient_id, actor.id AS actor_user_id,
                COALESCE(preference.in_app_enabled, true) AS in_app_enabled
           FROM identity_users recipient
           LEFT JOIN identity_users actor ON actor.id = $2
           LEFT JOIN notification_preferences preference
             ON preference.user_id = recipient.id AND preference.category = $3
          WHERE recipient.id = $1`,
        [notification.recipientUserId, notification.actorUserId, notification.category],
      );
      const context = recipient.rows[0];
      let outcome: 'created' | 'suppressed' | 'duplicate' = 'suppressed';

      if (context && context.in_app_enabled) {
        const dedupeHash = createHash('sha256').update(notification.dedupeKey, 'utf8').digest('hex');
        const inserted = await tx.query(
          `INSERT INTO notifications(
             recipient_user_id, type, category, actor_user_id, target_type, target_id, dedupe_key_sha256
           )
           VALUES ($1, $2, $3, $4, $5, $6, $7)
           ON CONFLICT (recipient_user_id, dedupe_key_sha256) DO NOTHING
           RETURNING id`,
          [
            context.recipient_id,
            notification.type,
            notification.category,
            context.actor_user_id,
            notification.targetType,
            notification.targetId,
            dedupeHash,
          ],
        );
        outcome = inserted.rowCount === 1 ? 'created' : 'duplicate';
      }

      await tx.query(
        'UPDATE notification_event_receipts SET outcome = $2 WHERE event_id = $1',
        [event.id, outcome],
      );
    });
  }

  /** Purges notification-owned data for a completed account deletion, idempotently. */
  async consumeAccountDeletionEvent(event: OutboxRecord): Promise<void> {
    if (event.topic !== IDENTITY_ACCOUNT_DELETION_REQUESTED_TOPIC) {
      throw new DomainError('VALIDATION_FAILED', 'Unsupported account deletion event topic.');
    }
    const userId = event.payload.userId;
    if (typeof userId !== 'string' || !UUID.test(userId)) {
      throw new DomainError('VALIDATION_FAILED', 'The account deletion event is invalid.');
    }
    await this.database.withTransaction('notifications', async (tx) => {
      await tx.query('DELETE FROM notifications WHERE recipient_user_id = $1 OR actor_user_id = $1', [userId]);
      await tx.query('DELETE FROM notification_preferences WHERE user_id = $1', [userId]);
      await tx.query('DELETE FROM notification_quiet_hours WHERE user_id = $1', [userId]);
      await tx.query('DELETE FROM notification_push_consent_events WHERE user_id = $1', [userId]);
      await tx.query('DELETE FROM notification_device_tokens WHERE user_id = $1', [userId]);
    });
  }

  async listForUser(userId: string, query: Record<string, unknown>) {
    const page = parsePaginationQuery(query);
    const cursor = parseCursor(page.cursor);

    return this.database.withTransaction('notifications', async (tx) => {
      const unread = await tx.query<UnreadCountRow>(
        'SELECT count(*)::text AS unread_count FROM notifications WHERE recipient_user_id = $1 AND read_at IS NULL',
        [userId],
      );
      const limit = page.limit + 1;
      const rows = cursor === null
        ? await tx.query<NotificationRow>(
            `SELECT id, type, actor_user_id, target_type, target_id, created_at, read_at,
                    to_char(created_at AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.US"Z"') AS cursor_created_at
               FROM notifications
              WHERE recipient_user_id = $1
              ORDER BY created_at DESC, id DESC
              LIMIT $2`,
            [userId, limit],
          )
        : await tx.query<NotificationRow>(
            `SELECT id, type, actor_user_id, target_type, target_id, created_at, read_at,
                    to_char(created_at AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.US"Z"') AS cursor_created_at
               FROM notifications
              WHERE recipient_user_id = $1
                AND (created_at, id) < ($2::timestamptz, $3::uuid)
              ORDER BY created_at DESC, id DESC
              LIMIT $4`,
            [userId, cursor.createdAt, cursor.id, limit],
          );

      const result = createPageResult(rows.rows, page.limit, (item) => [item.cursor_created_at, item.id]);
      return {
        items: result.items.map((item) => ({
          id: item.id,
          type: item.type,
          actor: item.actor_user_id === null ? null : { id: item.actor_user_id },
          target: { type: item.target_type, id: item.target_id },
          createdAt: toIso(item.created_at),
          readAt: toIso(item.read_at),
        })),
        unreadCount: Number(unread.rows[0]?.unread_count ?? 0),
        nextCursor: result.nextCursor,
      };
    });
  }

  async markReadForUser(userId: string, ids: readonly string[]): Promise<void> {
    await this.database.withTransaction('notifications', async (tx) => {
      await tx.query(
        `UPDATE notifications
            SET read_at = COALESCE(read_at, now())
          WHERE recipient_user_id = $1 AND id = ANY($2::uuid[])`,
        [userId, [...ids]],
      );
    });
  }

  async markAllReadForUser(userId: string): Promise<void> {
    await this.database.withTransaction('notifications', async (tx) => {
      await tx.query(
        'UPDATE notifications SET read_at = now() WHERE recipient_user_id = $1 AND read_at IS NULL',
        [userId],
      );
    });
  }
}

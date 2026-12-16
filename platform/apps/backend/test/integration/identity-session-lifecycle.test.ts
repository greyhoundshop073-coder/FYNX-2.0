import type { INestApplication } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import request from 'supertest';
import { createApp } from '../../src/app.factory';
import { hashSessionToken } from '../../src/modules/identity/credentials';
import { DatabaseService } from '../../src/platform/database/database.service';
import { OutboxService } from '../../src/platform/outbox/outbox.service';
import { NotificationRecordsService } from '../../src/modules/notifications/notification-records.service';
import { NOTIFICATION_RECORD_REQUESTED_TOPIC } from '../../src/platform/events/platform-events';
import { configureTestEnv } from './test-env';

configureTestEnv();

let app: INestApplication;
let database: DatabaseService;
let outbox: OutboxService;
let notificationRecords: NotificationRecordsService;
let http: ReturnType<INestApplication['getHttpServer']>;

beforeAll(async () => {
  app = await createApp();
  await app.init();
  http = app.getHttpServer();
  database = app.get(DatabaseService);
  outbox = app.get(OutboxService);
  notificationRecords = app.get(NotificationRecordsService);
  await database.migrate();
});

afterAll(async () => {
  await app.close();
});

describe('identity session lifecycle acceptance', () => {
  it('creates only a member, persists password/token digests, and revokes only the selected session', async () => {
    const email = `identity-lifecycle-${randomUUID()}@example.test`;
    const password = 'correct horse battery';
    let userId: string | undefined;

    try {
      const registration = await request(http)
        .post('/api/v1/identity/register')
        .send({ email, password, role: 'admin', permissions: ['*'] })
        .expect(201);

      const user = registration.body.data.user as { id: string; role: string };
      const firstToken = registration.body.data.accessToken as string;
      userId = user.id;

      expect(user.role).toBe('member');
      expect(firstToken).toMatch(/^[A-Za-z0-9_-]{40,64}$/);
      expect(registration.body.data.tokenType).toBe('Bearer');

      const storedUser = await database.query<{ role: string; password_hash: string }>(
        'SELECT role, password_hash FROM identity_users WHERE id = $1',
        [userId],
      );
      expect(storedUser.rows).toHaveLength(1);
      expect(storedUser.rows[0]?.role).toBe('member');
      expect(storedUser.rows[0]?.password_hash).not.toBe(password);

      const firstSession = await database.query<{ token_hash: string; revoked_at: Date | null }>(
        'SELECT token_hash, revoked_at FROM identity_sessions WHERE user_id = $1',
        [userId],
      );
      expect(firstSession.rows).toHaveLength(1);
      expect(firstSession.rows[0]?.token_hash).toBe(hashSessionToken(firstToken));
      expect(firstSession.rows[0]?.token_hash).not.toBe(firstToken);
      expect(firstSession.rows[0]?.token_hash).toMatch(/^[a-f0-9]{64}$/);

      const currentFirst = await request(http)
        .get('/api/v1/identity/me')
        .set('Authorization', `Bearer ${firstToken}`)
        .expect(200);
      expect(currentFirst.body.data.user.id).toBe(userId);

      // A second login creates a second server-owned session; logout must revoke
      // only the supplied session, not all sessions belonging to this account.
      const login = await request(http)
        .post('/api/v1/identity/login')
        .send({ email, password })
        .expect(201);
      const secondToken = login.body.data.accessToken as string;
      expect(secondToken).not.toBe(firstToken);

      const secondSession = await database.query<{ id: string }>(
        'SELECT id FROM identity_sessions WHERE token_hash = $1',
        [hashSessionToken(secondToken)],
      );
      const sessionId = secondSession.rows[0]?.id;
      expect(sessionId).toBeDefined();

      // Registration creates the initial session but only a subsequent
      // successful sign-in emits the account-security notification event.
      const notificationEvent = await database.query<{
        id: string;
        payload: Record<string, unknown>;
        headers: Record<string, string>;
      }>(
        `SELECT id, payload, headers
           FROM outbox_messages
          WHERE topic = $1 AND idempotency_key = $2`,
        [NOTIFICATION_RECORD_REQUESTED_TOPIC, `identity.security_sign_in:${sessionId}`],
      );
      expect(notificationEvent.rows).toHaveLength(1);
      expect(notificationEvent.rows[0]?.payload).toEqual({
        recipientUserId: userId,
        type: 'security.sign_in',
        actorUserId: userId,
        targetId: userId,
        dedupeKey: `security-sign-in:${sessionId}`,
      });
      expect(notificationEvent.rows[0]?.headers).toEqual(expect.objectContaining({
        'fynx-module': 'identity',
        'x-fynx-request-id': expect.stringMatching(/^req_[0-9a-f-]{36}$/),
        traceparent: expect.stringMatching(/^00-[0-9a-f]{32}-[0-9a-f]{16}-00$/),
      }));
      expect(JSON.stringify(notificationEvent.rows[0]?.payload)).not.toContain(email);
      expect(JSON.stringify(notificationEvent.rows[0]?.payload)).not.toContain(secondToken);
      expect(JSON.stringify(notificationEvent.rows[0]?.payload)).not.toContain(password);

      // Exercise the real notifications-owned consumer twice. The outbox event
      // receipt and recipient semantic key must create exactly one record.
      const eventRecord = await outbox.findById(notificationEvent.rows[0]!.id);
      expect(eventRecord).not.toBeNull();
      await notificationRecords.consumeOutboxEvent(eventRecord!);
      await notificationRecords.consumeOutboxEvent(eventRecord!);

      const signInNotifications = await database.query<{
        type: string;
        category: string;
        recipient_user_id: string;
        actor_user_id: string;
        target_type: string;
        target_id: string;
      }>(
        `SELECT type, category, recipient_user_id, actor_user_id, target_type, target_id
           FROM notifications
          WHERE recipient_user_id = $1 AND type = 'security.sign_in'`,
        [userId],
      );
      expect(signInNotifications.rows).toEqual([{
        type: 'security.sign_in',
        category: 'security',
        recipient_user_id: userId,
        actor_user_id: userId,
        target_type: 'account',
        target_id: userId,
      }]);
      const receipt = await database.query<{ outcome: string }>(
        'SELECT outcome FROM notification_event_receipts WHERE event_id = $1',
        [notificationEvent.rows[0]!.id],
      );
      expect(receipt.rows).toEqual([{ outcome: 'created' }]);

      await request(http)
        .post('/api/v1/identity/logout')
        .set('Authorization', `Bearer ${firstToken}`)
        .expect(201)
        .expect((response) => expect(response.body.data.revoked).toBe(true));

      const revokedFirst = await database.query<{ revoked_at: Date | null }>(
        'SELECT revoked_at FROM identity_sessions WHERE token_hash = $1',
        [hashSessionToken(firstToken)],
      );
      expect(revokedFirst.rows[0]?.revoked_at).not.toBeNull();

      await request(http)
        .get('/api/v1/identity/me')
        .set('Authorization', `Bearer ${firstToken}`)
        .expect(401);

      await request(http)
        .get('/api/v1/identity/me')
        .set('Authorization', `Bearer ${secondToken}`)
        .expect(200);

      await request(http)
        .post('/api/v1/identity/logout')
        .set('Authorization', `Bearer ${secondToken}`)
        .expect(201);
      await request(http)
        .get('/api/v1/identity/me')
        .set('Authorization', `Bearer ${secondToken}`)
        .expect(401);
    } finally {
      if (userId !== undefined) {
        await database.query('DELETE FROM identity_users WHERE id = $1', [userId]);
      }
    }
  });

  it('lists only the account owner sessions and revokes another session without revoking the current one', async () => {
    const email = `identity-session-list-${randomUUID()}@example.test`;
    const otherEmail = `identity-session-other-${randomUUID()}@example.test`;
    const password = 'correct horse battery';
    let userId: string | undefined;
    let otherUserId: string | undefined;

    try {
      const first = await request(http)
        .post('/api/v1/identity/register')
        .send({ email, password })
        .expect(201);
      userId = first.body.data.user.id as string;
      const currentToken = first.body.data.accessToken as string;

      const second = await request(http)
        .post('/api/v1/identity/login')
        .send({ email, password })
        .expect(201);
      const otherToken = second.body.data.accessToken as string;
      const otherSession = await database.query<{ id: string }>(
        'SELECT id FROM identity_sessions WHERE token_hash = $1',
        [hashSessionToken(otherToken)],
      );
      const otherSessionId = otherSession.rows[0]?.id;
      expect(otherSessionId).toBeDefined();

      const otherAccount = await request(http)
        .post('/api/v1/identity/register')
        .send({ email: otherEmail, password })
        .expect(201);
      otherUserId = otherAccount.body.data.user.id as string;
      const foreignSessionId = await database.query<{ id: string }>(
        'SELECT id FROM identity_sessions WHERE user_id = $1',
        [otherUserId],
      );

      const listed = await request(http)
        .get('/api/v1/identity/sessions')
        .set('Authorization', `Bearer ${currentToken}`)
        .expect(200);
      expect(listed.body.data.sessions).toHaveLength(2);
      expect(listed.body.data.sessions.filter((session: { isCurrent: boolean }) => session.isCurrent)).toHaveLength(1);
      expect(listed.body.data.sessions.some((session: { id: string }) => session.id === foreignSessionId.rows[0]?.id)).toBe(false);
      const currentSessionId = (listed.body.data.sessions as Array<{ id: string; isCurrent: boolean }>).find((session) => session.isCurrent)?.id;
      expect(currentSessionId).toBeDefined();

      // A user cannot remotely revoke the session currently authorizing this request.
      await request(http)
        .delete(`/api/v1/identity/sessions/${currentSessionId}`)
        .set('Authorization', `Bearer ${currentToken}`)
        .expect(200)
        .expect((response) => expect(response.body.data.revoked).toBe(false));

      await request(http)
        .delete(`/api/v1/identity/sessions/${foreignSessionId.rows[0]?.id}`)
        .set('Authorization', `Bearer ${currentToken}`)
        .expect(200)
        .expect((response) => expect(response.body.data.revoked).toBe(false));

      await request(http)
        .delete(`/api/v1/identity/sessions/${otherSessionId}`)
        .set('Authorization', `Bearer ${currentToken}`)
        .expect(200)
        .expect((response) => expect(response.body.data.revoked).toBe(true));

      await request(http)
        .get('/api/v1/identity/me')
        .set('Authorization', `Bearer ${otherToken}`)
        .expect(401);
      await request(http)
        .get('/api/v1/identity/me')
        .set('Authorization', `Bearer ${currentToken}`)
        .expect(200);

      await request(http)
        .delete('/api/v1/identity/sessions/not-a-uuid')
        .set('Authorization', `Bearer ${currentToken}`)
        .expect(200)
        .expect((response) => expect(response.body.data.revoked).toBe(false));
    } finally {
      if (userId !== undefined) await database.query('DELETE FROM identity_users WHERE id = $1', [userId]);
      if (otherUserId !== undefined) await database.query('DELETE FROM identity_users WHERE id = $1', [otherUserId]);
    }
  });

  it('rejects missing, malformed and expired bearer sessions', async () => {
    const email = `identity-expiry-${randomUUID()}@example.test`;
    const password = 'correct horse battery';
    let userId: string | undefined;

    try {
      await request(http).get('/api/v1/identity/me').expect(401);
      await request(http)
        .get('/api/v1/identity/me')
        .set('Authorization', 'Bearer not-a-valid-session-token')
        .expect(401);

      const registration = await request(http)
        .post('/api/v1/identity/register')
        .send({ email, password })
        .expect(201);
      userId = registration.body.data.user.id as string;
      const token = registration.body.data.accessToken as string;

      await database.query(
        `UPDATE identity_sessions
            SET created_at = now() - interval '10 seconds',
                expires_at = now() - interval '1 second'
          WHERE token_hash = $1`,
        [hashSessionToken(token)],
      );

      await request(http)
        .get('/api/v1/identity/me')
        .set('Authorization', `Bearer ${token}`)
        .expect(401);
    } finally {
      if (userId !== undefined) {
        await database.query('DELETE FROM identity_users WHERE id = $1', [userId]);
      }
    }
  });
});

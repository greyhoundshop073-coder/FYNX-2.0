import type { INestApplication } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import request from 'supertest';
import { createApp } from '../../src/app.factory';
import { DatabaseService } from '../../src/platform/database/database.service';
import { configureTestEnv } from './test-env';

configureTestEnv();

let app: INestApplication;
let database: DatabaseService;
let http: ReturnType<INestApplication['getHttpServer']>;

beforeAll(async () => {
  app = await createApp();
  await app.init();
  http = app.getHttpServer();
  database = app.get(DatabaseService);
  await database.migrate();
});

afterAll(async () => {
  await app.close();
});

describe('P3-008 direct messaging', () => {
  it('enforces recipient privacy, supports requests, persists history and deduplicates retries', async () => {
    const password = 'correct horse battery';
    const senderEmail = 'message-sender-' + randomUUID() + '@example.test';
    const recipientEmail = 'message-recipient-' + randomUUID() + '@example.test';
    const outsiderEmail = 'message-outsider-' + randomUUID() + '@example.test';
    let senderId: string | undefined;
    let recipientId: string | undefined;
    let outsiderId: string | undefined;

    try {
      const senderResponse = await request(http).post('/api/v1/identity/register')
        .send({ email: senderEmail, password }).expect(201);
      senderId = senderResponse.body.data.user.id as string;
      const senderToken = senderResponse.body.data.accessToken as string;

      const recipientResponse = await request(http).post('/api/v1/identity/register')
        .send({ email: recipientEmail, password }).expect(201);
      recipientId = recipientResponse.body.data.user.id as string;
      const recipientToken = recipientResponse.body.data.accessToken as string;

      const outsiderResponse = await request(http).post('/api/v1/identity/register')
        .send({ email: outsiderEmail, password }).expect(201);
      outsiderId = outsiderResponse.body.data.user.id as string;
      const outsiderToken = outsiderResponse.body.data.accessToken as string;

      await request(http).get('/api/v1/profiles/me').set('Authorization', 'Bearer ' + senderToken).expect(200);
      await request(http).get('/api/v1/profiles/me').set('Authorization', 'Bearer ' + recipientToken).expect(200);

      await request(http).patch('/api/v1/profiles/me').set('Authorization', 'Bearer ' + recipientToken)
        .send({ messagePolicy: 'no_one' }).expect(200);
      await request(http).post('/api/v1/messages/conversations').set('Authorization', 'Bearer ' + senderToken)
        .send({ recipientUserId: recipientId, body: 'Hello', clientMessageId: randomUUID() }).expect(403);

      await request(http).patch('/api/v1/profiles/me').set('Authorization', 'Bearer ' + recipientToken)
        .send({ messagePolicy: 'everyone' }).expect(200);
      const introClientId = randomUUID();
      const started = await request(http).post('/api/v1/messages/conversations')
        .set('Authorization', 'Bearer ' + senderToken)
        .send({ recipientUserId: recipientId, body: 'Hello there', clientMessageId: introClientId }).expect(201);
      const conversationId = started.body.data.conversationId as string;
      const introMessageId = started.body.data.message.id as string;
      expect(started.body.data.requestState).toBe('outgoing');

      const incoming = await request(http).get('/api/v1/messages/conversations')
        .set('Authorization', 'Bearer ' + recipientToken).expect(200);
      expect(incoming.body.data.items).toHaveLength(1);
      expect(incoming.body.data.items[0].requestState).toBe('incoming');

      await request(http).get('/api/v1/messages/conversations/' + conversationId + '/messages')
        .set('Authorization', 'Bearer ' + outsiderToken).expect(404);

      await request(http).post('/api/v1/messages/conversations/' + conversationId + '/accept')
        .set('Authorization', 'Bearer ' + recipientToken).expect(201);

      const messageClientId = randomUUID();
      const sendPayload = { body: 'Are you available?', clientMessageId: messageClientId };
      const firstSend = await request(http).post('/api/v1/messages/conversations/' + conversationId + '/messages')
        .set('Authorization', 'Bearer ' + senderToken).send(sendPayload).expect(201);
      const messageId = firstSend.body.data.message.id as string;
      expect(messageId).not.toBe(introMessageId);

      const retry = await request(http).post('/api/v1/messages/conversations/' + conversationId + '/messages')
        .set('Authorization', 'Bearer ' + senderToken).send(sendPayload).expect(201);
      expect(retry.body.data.message.id).toBe(messageId);

      const history = await request(http).get('/api/v1/messages/conversations/' + conversationId + '/messages')
        .set('Authorization', 'Bearer ' + recipientToken).expect(200);
      expect(history.body.data.items.map((item: { id: string }) => item.id)).toEqual([messageId, introMessageId]);

      await request(http).post('/api/v1/messages/conversations/' + conversationId + '/read')
        .set('Authorization', 'Bearer ' + recipientToken).expect(204);
    } finally {
      if (senderId) await database.query('DELETE FROM identity_users WHERE id = $1', [senderId]);
      if (recipientId) await database.query('DELETE FROM identity_users WHERE id = $1', [recipientId]);
      if (outsiderId) await database.query('DELETE FROM identity_users WHERE id = $1', [outsiderId]);
    }
  });
});

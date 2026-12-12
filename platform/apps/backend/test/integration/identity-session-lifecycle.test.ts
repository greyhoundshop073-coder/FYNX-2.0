import type { INestApplication } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import request from 'supertest';
import { createApp } from '../../src/app.factory';
import { hashSessionToken } from '../../src/modules/identity/credentials';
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

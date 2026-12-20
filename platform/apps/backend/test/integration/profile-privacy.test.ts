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

describe('profile privacy and discovery integration', () => {
  it('enforces discoverability, private-profile follow access and block changes across two accounts', async () => {
    const password = 'correct horse battery';
    const ownerEmail = `profile-owner-${randomUUID()}@example.test`;
    const viewerEmail = `profile-viewer-${randomUUID()}@example.test`;
    let ownerId: string | undefined;
    let viewerId: string | undefined;

    try {
      const ownerRegistration = await request(http)
        .post('/api/v1/identity/register')
        .send({ email: ownerEmail, password })
        .expect(201);
      ownerId = ownerRegistration.body.data.user.id as string;
      const ownerToken = ownerRegistration.body.data.accessToken as string;

      const viewerRegistration = await request(http)
        .post('/api/v1/identity/register')
        .send({ email: viewerEmail, password })
        .expect(201);
      viewerId = viewerRegistration.body.data.user.id as string;
      const viewerToken = viewerRegistration.body.data.accessToken as string;

      // Profile rows are lazily created by the authenticated profile endpoint.
      const ownerProfile = await request(http)
        .get('/api/v1/profiles/me')
        .set('Authorization', `Bearer ${ownerToken}`)
        .expect(200);
      const ownerUsername = ownerProfile.body.data.username as string;

      const viewerProfile = await request(http)
        .get('/api/v1/profiles/me')
        .set('Authorization', `Bearer ${viewerToken}`)
        .expect(200);
      const viewerUsername = viewerProfile.body.data.username as string;

      // Disabling discoverability removes the account from username search,
      // while an explicitly addressed public profile link remains available.
      await request(http)
        .patch('/api/v1/profiles/me')
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({ discoverable: false })
        .expect(200);

      await request(http)
        .get(`/api/v1/profiles/discover/${ownerUsername}`)
        .set('Authorization', `Bearer ${viewerToken}`)
        .expect(404);

      await request(http)
        .get(`/api/v1/profiles/discover/${ownerUsername}`)
        .set('Authorization', `Bearer ${ownerToken}`)
        .expect(200);

      await request(http)
        .get(`/api/v1/profiles/${ownerUsername}`)
        .set('Authorization', `Bearer ${viewerToken}`)
        .expect(200);

      // A discoverable private profile may be found, but details remain
      // restricted until the owner accepts the viewer's follow request.
      await request(http)
        .patch('/api/v1/profiles/me')
        .set('Authorization', `Bearer ${ownerToken}`)
        .send({ discoverable: true, visibility: 'private' })
        .expect(200);

      const restricted = await request(http)
        .get(`/api/v1/profiles/${ownerUsername}`)
        .set('Authorization', `Bearer ${viewerToken}`)
        .expect(200);
      expect(restricted.body.data.restricted).toBe(true);
      expect(restricted.body.data.bio).toBe('');

      const follow = await request(http)
        .post(`/api/v1/profiles/${ownerUsername}/follow`)
        .set('Authorization', `Bearer ${viewerToken}`)
        .expect(201);
      expect(follow.body.data.relationship.following).toBe('pending');

      await request(http)
        .post(`/api/v1/profiles/requests/${viewerUsername}/accept`)
        .set('Authorization', `Bearer ${ownerToken}`)
        .expect(201);

      const accepted = await request(http)
        .get(`/api/v1/profiles/${ownerUsername}`)
        .set('Authorization', `Bearer ${viewerToken}`)
        .expect(200);
      expect(accepted.body.data.restricted).toBe(false);
      expect(accepted.body.data.relationship.following).toBe('active');

      // A block revokes the relationship and hides the profile from both
      // direct access and discovery for the blocked account.
      await request(http)
        .post(`/api/v1/profiles/${viewerUsername}/block`)
        .set('Authorization', `Bearer ${ownerToken}`)
        .expect(201);

      await request(http)
        .get(`/api/v1/profiles/${ownerUsername}`)
        .set('Authorization', `Bearer ${viewerToken}`)
        .expect(404);

      await request(http)
        .get(`/api/v1/profiles/discover/${ownerUsername}`)
        .set('Authorization', `Bearer ${viewerToken}`)
        .expect(404);
    } finally {
      if (ownerId !== undefined) await database.query('DELETE FROM identity_users WHERE id = $1', [ownerId]);
      if (viewerId !== undefined) await database.query('DELETE FROM identity_users WHERE id = $1', [viewerId]);
    }
  });
});

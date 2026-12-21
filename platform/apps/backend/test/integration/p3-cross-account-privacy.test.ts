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

async function registerAccount(label: string): Promise<{ id: string; token: string; username: string }> {
  const email = `p3-privacy-${label}-${randomUUID()}@example.test`;
  const registration = await request(http)
    .post('/api/v1/identity/register')
    .send({ email, password: 'correct horse battery' })
    .expect(201);
  const id = registration.body.data.user.id as string;
  const token = registration.body.data.accessToken as string;
  const profile = await request(http)
    .get('/api/v1/profiles/me')
    .set('Authorization', `Bearer ${token}`)
    .expect(200);
  return { id, token, username: profile.body.data.username as string };
}

describe('P3 cross-account privacy and relationship-change matrix', () => {
  it('revokes followers-only post and Story access after removal and block', async () => {
    const owner = await registerAccount('content-owner');
    const viewer = await registerAccount('content-viewer');
    const postId = randomUUID();
    const storyId = randomUUID();

    try {
      await request(http)
        .patch('/api/v1/profiles/me')
        .set('Authorization', `Bearer ${owner.token}`)
        .send({ visibility: 'private', discoverable: true })
        .expect(200);

      await database.query(
        `INSERT INTO content_posts (id, author_id, body, visibility, status)
         VALUES ($1, $2, 'followers-only post', 'followers', 'active')`,
        [postId, owner.id],
      );
      await database.query(
        `INSERT INTO content_stories (id, author_id, body, visibility, expires_at)
         VALUES ($1, $2, 'followers-only Story', 'followers', now() + interval '1 day')`,
        [storyId, owner.id],
      );

      // A non-follower cannot open a direct link or discover either item in a feed.
      await request(http)
        .get(`/api/v1/content/posts/${postId}`)
        .set('Authorization', `Bearer ${viewer.token}`)
        .expect(404);
      await request(http)
        .get(`/api/v1/content/stories/${storyId}`)
        .set('Authorization', `Bearer ${viewer.token}`)
        .expect(404);
      const hiddenFeed = await request(http)
        .get(`/api/v1/content/feed?authorId=${owner.id}`)
        .set('Authorization', `Bearer ${viewer.token}`)
        .expect(200);
      expect(hiddenFeed.body.data.items.map((item: { id: string }) => item.id)).not.toContain(postId);

      // Private-profile follow requests grant access only after owner approval.
      const follow = await request(http)
        .post(`/api/v1/profiles/${owner.username}/follow`)
        .set('Authorization', `Bearer ${viewer.token}`)
        .expect(201);
      expect(follow.body.data.relationship.following).toBe('pending');
      await request(http)
        .post(`/api/v1/profiles/requests/${viewer.username}/accept`)
        .set('Authorization', `Bearer ${owner.token}`)
        .expect(201);

      await request(http)
        .get(`/api/v1/content/posts/${postId}`)
        .set('Authorization', `Bearer ${viewer.token}`)
        .expect(200);
      await request(http)
        .get(`/api/v1/content/stories/${storyId}`)
        .set('Authorization', `Bearer ${viewer.token}`)
        .expect(200);

      // Removing an accepted follower must immediately revoke access, including direct links.
      await request(http)
        .delete(`/api/v1/profiles/me/followers/${viewer.username}`)
        .set('Authorization', `Bearer ${owner.token}`)
        .expect(200);
      await request(http)
        .get(`/api/v1/content/posts/${postId}`)
        .set('Authorization', `Bearer ${viewer.token}`)
        .expect(404);
      await request(http)
        .get(`/api/v1/content/stories/${storyId}`)
        .set('Authorization', `Bearer ${viewer.token}`)
        .expect(404);

      // Re-approval restores the relationship; a subsequent block revokes it again.
      await request(http)
        .post(`/api/v1/profiles/${owner.username}/follow`)
        .set('Authorization', `Bearer ${viewer.token}`)
        .expect(201);
      await request(http)
        .post(`/api/v1/profiles/requests/${viewer.username}/accept`)
        .set('Authorization', `Bearer ${owner.token}`)
        .expect(201);
      await request(http)
        .post(`/api/v1/profiles/${viewer.username}/block`)
        .set('Authorization', `Bearer ${owner.token}`)
        .expect(201);
      await request(http)
        .get(`/api/v1/content/posts/${postId}`)
        .set('Authorization', `Bearer ${viewer.token}`)
        .expect(404);
      await request(http)
        .get(`/api/v1/content/stories/${storyId}`)
        .set('Authorization', `Bearer ${viewer.token}`)
        .expect(404);
    } finally {
      await database.query('DELETE FROM identity_users WHERE id = ANY($1::uuid[])', [[owner.id, viewer.id]]);
    }
  });

  it('keeps private community access and banned-member visibility scoped to active members and managers', async () => {
    const owner = await registerAccount('group-owner');
    const member = await registerAccount('group-member');
    const banned = await registerAccount('group-banned');
    const groupId = randomUUID();

    try {
      await database.query(
        `INSERT INTO content_groups (id, owner_id, name, description, visibility, join_policy, status)
         VALUES ($1, $2, 'Private acceptance group', 'P3 privacy fixture', 'private', 'request', 'active')`,
        [groupId, owner.id],
      );
      await database.query(
        `INSERT INTO content_group_members (group_id, user_id, role, status)
         VALUES ($1, $2, 'owner', 'active'),
                ($1, $3, 'member', 'active'),
                ($1, $4, 'member', 'banned')`,
        [groupId, owner.id, member.id, banned.id],
      );

      await request(http)
        .get(`/api/v1/content/groups/${groupId}`)
        .set('Authorization', `Bearer ${owner.token}`)
        .expect(200);
      await request(http)
        .get(`/api/v1/content/groups/${groupId}`)
        .set('Authorization', `Bearer ${member.token}`)
        .expect(200);
      await request(http)
        .get(`/api/v1/content/groups/${groupId}`)
        .set('Authorization', `Bearer ${banned.token}`)
        .expect(404);

      const memberView = await request(http)
        .get(`/api/v1/content/groups/${groupId}/members`)
        .set('Authorization', `Bearer ${member.token}`)
        .expect(200);
      expect(memberView.body.data.items.map((item: { userId: string }) => item.userId)).not.toContain(banned.id);

      const managerView = await request(http)
        .get(`/api/v1/content/groups/${groupId}/members`)
        .set('Authorization', `Bearer ${owner.token}`)
        .expect(200);
      expect(managerView.body.data.items).toEqual(expect.arrayContaining([
        expect.objectContaining({ userId: banned.id, status: 'banned' }),
      ]));

      await request(http)
        .get(`/api/v1/content/groups/${groupId}/join-requests`)
        .set('Authorization', `Bearer ${member.token}`)
        .expect(403);
      await request(http)
        .get(`/api/v1/content/groups/${groupId}/join-requests`)
        .set('Authorization', `Bearer ${banned.token}`)
        .expect(403);
    } finally {
      await database.query('DELETE FROM identity_users WHERE id = ANY($1::uuid[])', [[owner.id, member.id, banned.id]]);
    }
  });
  it('restricts group conversations to active members and maintains unread counts', async () => {
    const owner = await registerAccount('group-chat-owner');
    const member = await registerAccount('group-chat-member');
    const banned = await registerAccount('group-chat-banned');
    const outsider = await registerAccount('group-chat-outsider');
    const groupId = randomUUID();
    const clientMessageId = randomUUID();
    try {
      await database.query(
        'INSERT INTO content_groups (id, owner_id, name, description, visibility, join_policy, status) ' +
        "VALUES ($1, $2, 'Group Chat Fixture', 'Privacy tested group chat', 'private', 'invite', 'active')",
        [groupId, owner.id],
      );
      await database.query(
        'INSERT INTO content_group_members (group_id, user_id, role, status, messages_last_read_at) ' +
        "VALUES ($1, $2, 'owner', 'active', now() - interval '1 hour'), " +
        "($1, $3, 'member', 'active', now() - interval '1 hour'), " +
        "($1, $4, 'member', 'banned', now() - interval '1 hour')",
        [groupId, owner.id, member.id, banned.id],
      );
      const first = await request(http).post('/api/v1/content/groups/' + groupId + '/messages')
        .set('Authorization', 'Bearer ' + owner.token)
        .send({ body: 'Welcome to the group.', clientMessageId }).expect(201);
      expect(first.body.data).toMatchObject({ groupId, senderUserId: owner.id, body: 'Welcome to the group.' });
      const repeated = await request(http).post('/api/v1/content/groups/' + groupId + '/messages')
        .set('Authorization', 'Bearer ' + owner.token)
        .send({ body: 'Welcome to the group.', clientMessageId }).expect(201);
      expect(repeated.body.data.id).toBe(first.body.data.id);

      const memberInbox = await request(http).get('/api/v1/content/groups/messages/inbox')
        .set('Authorization', 'Bearer ' + member.token).expect(200);
      expect(memberInbox.body.data.items).toEqual(expect.arrayContaining([
        expect.objectContaining({ groupId, name: 'Group Chat Fixture', unreadCount: 1 }),
      ]));
      const outsiderInbox = await request(http).get('/api/v1/content/groups/messages/inbox')
        .set('Authorization', 'Bearer ' + outsider.token).expect(200);
      expect(outsiderInbox.body.data.items).toHaveLength(0);
      await request(http).get('/api/v1/content/groups/' + groupId + '/messages')
        .set('Authorization', 'Bearer ' + outsider.token).expect(404);
      await request(http).post('/api/v1/content/groups/' + groupId + '/messages')
        .set('Authorization', 'Bearer ' + outsider.token)
        .send({ body: 'I should not be here.', clientMessageId: randomUUID() }).expect(404);

      await request(http).get('/api/v1/content/groups/' + groupId + '/messages')
        .set('Authorization', 'Bearer ' + banned.token).expect(403);
      await request(http).post('/api/v1/content/groups/' + groupId + '/messages')
        .set('Authorization', 'Bearer ' + banned.token)
        .send({ body: 'Banned sender.', clientMessageId: randomUUID() }).expect(403);

      const history = await request(http).get('/api/v1/content/groups/' + groupId + '/messages')
        .set('Authorization', 'Bearer ' + member.token).expect(200);
      expect(history.body.data.items).toHaveLength(1);
      expect(history.body.data.items[0]).toMatchObject({ id: first.body.data.id, body: 'Welcome to the group.' });
      await request(http).post('/api/v1/content/groups/' + groupId + '/messages/read')
        .set('Authorization', 'Bearer ' + member.token).expect(201);
      const readInbox = await request(http).get('/api/v1/content/groups/messages/inbox')
        .set('Authorization', 'Bearer ' + member.token).expect(200);
      expect(readInbox.body.data.items[0].unreadCount).toBe(0);
    } finally {
      await database.query('DELETE FROM identity_users WHERE id = ANY($1::uuid[])', [[owner.id, member.id, banned.id, outsider.id]]);
    }
  });

});

import type { INestApplication } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { createApp } from '../../src/app.factory';
import { ContentService } from '../../src/modules/content/content.service';
import { DatabaseService } from '../../src/platform/database/database.service';
import { IDENTITY_ACCOUNT_DELETION_REQUESTED_TOPIC } from '../../src/platform/events/platform-events';
import type { OutboxRecord } from '../../src/platform/outbox/outbox.service';
import { configureTestEnv } from './test-env';

configureTestEnv();

let app: INestApplication;
let database: DatabaseService;
let content: ContentService;
const userIds: string[] = [];

beforeAll(async () => {
  app = await createApp();
  await app.init();
  database = app.get(DatabaseService);
  content = app.get(ContentService);
  await database.migrate();
});

afterAll(async () => {
  if (userIds.length > 0) {
    await database.query('DELETE FROM identity_users WHERE id = ANY($1::uuid[])', [userIds]);
  }
  await app.close();
});

async function createUser(prefix: string): Promise<string> {
  const id = randomUUID();
  const email = `${prefix}-${id}@example.test`;
  await database.query(
    `INSERT INTO identity_users (id, email, email_normalized, password_hash)
     VALUES ($1, $2, $3, $4)`,
    [id, email, email, 'integration-test-hash'],
  );
  userIds.push(id);
  return id;
}

function deletionEvent(userId: string): OutboxRecord {
  const now = new Date();
  return {
    id: randomUUID(),
    topic: IDENTITY_ACCOUNT_DELETION_REQUESTED_TOPIC,
    payload: { userId },
    headers: { 'fynx-module': 'identity' },
    idempotencyKey: `identity.account.deletion_requested:${userId}`,
    status: 'in_flight',
    attempts: 1,
    availableAt: now,
    lockedBy: 'worker-integration',
    lockedAt: now,
    leaseToken: randomUUID(),
    lastError: null,
    createdAt: now,
    deliveredAt: null,
  };
}

async function seedUserContent(userId: string, otherUserId: string, groupId: string | null): Promise<{
  ownPostId: string;
  otherPostId: string;
  ownStoryId: string;
  otherStoryId: string;
  reportId: string;
}> {
  const ownPostId = randomUUID();
  const otherPostId = randomUUID();
  const ownStoryId = randomUUID();
  const otherStoryId = randomUUID();
  const reportId = randomUUID();
  const commentId = randomUUID();
  const viewId = randomUUID();
  const draftId = randomUUID();

  await database.query(
    `INSERT INTO content_posts (id, author_id, group_id, body, visibility, status)
     VALUES ($1, $2, $3, 'owned post', $4, 'active')`,
    [ownPostId, userId, groupId, groupId === null ? 'public' : 'group'],
  );
  await database.query(
    `INSERT INTO content_posts (id, author_id, group_id, body, visibility, status)
     VALUES ($1, $2, NULL, 'other post', 'public', 'active')`,
    [otherPostId, otherUserId],
  );
  await database.query(
    `INSERT INTO content_stories (id, author_id, body, visibility, expires_at)
     VALUES ($1, $2, 'owned story', 'public', now() + interval '1 day'),
            ($3, $4, 'other story', 'public', now() + interval '1 day')`,
    [ownStoryId, userId, otherStoryId, otherUserId],
  );
  await database.query(
    `INSERT INTO content_post_comments (id, post_id, author_id, body)
     VALUES ($1, $2, $3, 'owned comment')`,
    [commentId, otherPostId, userId],
  );
  await database.query(
    `INSERT INTO content_post_reactions (post_id, user_id, kind) VALUES ($1, $2, 'like')`,
    [otherPostId, userId],
  );
  await database.query(
    `INSERT INTO content_post_saves (post_id, user_id) VALUES ($1, $2)`,
    [otherPostId, userId],
  );
  await database.query(
    `INSERT INTO content_post_shares (id, post_id, user_id) VALUES ($1, $2, $3)`,
    [randomUUID(), otherPostId, userId],
  );
  await database.query(
    `INSERT INTO content_story_views (story_id, viewer_id) VALUES ($1, $2)`,
    [otherStoryId, userId],
  );
  await database.query(
    `INSERT INTO content_story_replies (id, story_id, author_id, body)
     VALUES ($1, $2, $3, 'owned story reply')`,
    [randomUUID(), otherStoryId, userId],
  );
  await database.query(
    `INSERT INTO content_story_reactions (story_id, user_id, kind) VALUES ($1, $2, 'like')`,
    [otherStoryId, userId],
  );
  await database.query(
    `INSERT INTO content_drafts (id, owner_id, kind, body, visibility, group_id)
     VALUES ($1, $2, 'post', 'owned draft', $3, $4)`,
    [draftId, userId, groupId === null ? 'public' : 'group', groupId],
  );
  await database.query(
    `INSERT INTO content_reports (id, reporter_id, target_kind, target_id, reason, details, status)
     VALUES ($1, $2, 'post', $3, 'spam', 'private reporter details', 'open')`,
    [reportId, userId, otherPostId],
  );
  // A view owned by the other user stays intact while the deleted account's
  // own story and its dependent rows are erased.
  await database.query(
    `INSERT INTO content_story_views (story_id, viewer_id) VALUES ($1, $2)`,
    [ownStoryId, otherUserId],
  );
  await database.query(
    `INSERT INTO content_post_reactions (post_id, user_id, kind) VALUES ($1, $2, 'love')`,
    [ownPostId, otherUserId],
  );
  return { ownPostId, otherPostId, ownStoryId, otherStoryId, reportId };
}

describe('content account-deletion retention and anonymisation', () => {
  it('transfers an owned community to an active successor and erases personal content', async () => {
    const ownerId = await createUser('content-owner');
    const successorId = await createUser('content-successor');
    const otherId = await createUser('content-other');
    const groupId = randomUUID();

    await database.query(
      `INSERT INTO content_groups (id, owner_id, name, description)
       VALUES ($1, $2, 'Transferable community', 'successor should inherit it')`,
      [groupId, ownerId],
    );
    await database.query(
      `INSERT INTO content_group_members (group_id, user_id, role, status)
       VALUES ($1, $2, 'owner', 'active'), ($1, $3, 'moderator', 'active'), ($1, $4, 'member', 'banned')`,
      [groupId, ownerId, successorId, otherId],
    );
    await database.query(
      `INSERT INTO content_group_invitations (id, group_id, inviter_id, invitee_id)
       VALUES ($1, $2, $3, $4)`,
      [randomUUID(), groupId, ownerId, otherId],
    );
    await database.query(
      `INSERT INTO content_group_join_requests (id, group_id, user_id)
       VALUES ($1, $2, $3)`,
      [randomUUID(), groupId, ownerId],
    );

    const seeded = await seedUserContent(ownerId, otherId, groupId);
    const reportId = seeded.reportId;
    await database.query(
      `INSERT INTO content_reports (id, reporter_id, target_kind, target_id, reason, details, status)
       VALUES ($1, $2, 'post', $3, 'other', 'keep this audit detail', 'open')`,
      [randomUUID(), otherId, seeded.ownPostId],
    );

    await content.consumeAccountDeletionEvent(deletionEvent(ownerId));
    // Re-delivery must be a no-op without deleting the successor's new state.
    await content.consumeAccountDeletionEvent(deletionEvent(ownerId));

    const group = await database.query<{ owner_id: string }>(
      'SELECT owner_id FROM content_groups WHERE id = $1',
      [groupId],
    );
    expect(group.rows).toEqual([{ owner_id: successorId }]);
    const members = await database.query<{ user_id: string; role: string }>(
      'SELECT user_id, role FROM content_group_members WHERE group_id = $1 ORDER BY role',
      [groupId],
    );
    expect(members.rows).toContainEqual({ user_id: successorId, role: 'owner' });
    expect(members.rows.some((row) => row.user_id === ownerId)).toBe(false);

    // Personal posts, stories, comments, engagements and drafts are erased.
    for (const [table, column] of [
      ['content_posts', 'author_id'],
      ['content_stories', 'author_id'],
      ['content_post_comments', 'author_id'],
      ['content_post_reactions', 'user_id'],
      ['content_post_saves', 'user_id'],
      ['content_post_shares', 'user_id'],
      ['content_story_views', 'viewer_id'],
      ['content_story_replies', 'author_id'],
      ['content_story_reactions', 'user_id'],
      ['content_drafts', 'owner_id'],
      ['content_group_invitations', 'inviter_id'],
      ['content_group_join_requests', 'user_id'],
    ] as const) {
      const remaining = await database.query<{ count: string }>(
        `SELECT count(*)::text AS count FROM ${table} WHERE ${column} = $1`,
        [ownerId],
      );
      expect(remaining.rows[0]?.count).toBe('0');
    }

    expect(await database.query('SELECT id FROM content_posts WHERE id = $1', [seeded.otherPostId])).toMatchObject({ rowCount: 1 });
    expect(await database.query('SELECT id FROM content_stories WHERE id = $1', [seeded.otherStoryId])).toMatchObject({ rowCount: 1 });

    // Audit reports survive with free text redacted, while other reporters'
    // details are untouched.
    const report = await database.query<{ details: string }>(
      'SELECT details FROM content_reports WHERE id = $1',
      [reportId],
    );
    expect(report.rows).toEqual([{ details: '' }]);
    const preserved = await database.query<{ details: string }>(
      `SELECT details FROM content_reports WHERE reporter_id = $1`,
      [otherId],
    );
    expect(preserved.rows).toEqual([{ details: 'keep this audit detail' }]);
  });

  it('retains moderation case and audit history after account deletion with personal text redacted', async () => {
    const appellantId = await createUser('appeal-deleting-user');
    const moderatorId = await createUser('appeal-moderator');
    const targetOwnerId = await createUser('appeal-target-owner');
    const targetPostId = randomUUID();
    const reportId = randomUUID();
    const appealId = randomUUID();
    const auditId = randomUUID();
    await database.query(
      "INSERT INTO content_posts (id, author_id, body, visibility, status) VALUES ($1, $2, 'moderation target', 'public', 'active')",
      [targetPostId, targetOwnerId],
    );
    await database.query(
      "INSERT INTO content_reports (id, reporter_id, target_kind, target_id, reason, details, status, reviewed_by, review_reason, reviewed_at) VALUES ($1, $2, 'post', $3, 'spam', 'private reporter details', 'reviewed', $4, 'Removed after review', now())",
      [reportId, appellantId, targetPostId, moderatorId],
    );
    await database.query(
      "INSERT INTO content_moderation_appeals (id, report_id, appellant_id, statement, status, resolution, reviewer_id, resolved_by, resolved_at) VALUES ($1, $2, $3, 'My private appeal details', 'overturned', 'Decision reversed', $4, $4, now())",
      [appealId, reportId, appellantId, moderatorId],
    );
    await database.query(
      "INSERT INTO content_moderation_audit (id, report_id, appeal_id, moderator_id, decision, reason) VALUES ($1, $2, $3, $4, 'appeal_overturned', 'Decision reversed after appeal')",
      [auditId, reportId, appealId, moderatorId],
    );

    await content.consumeAccountDeletionEvent(deletionEvent(appellantId));
    await database.query('DELETE FROM identity_users WHERE id = $1', [appellantId]);
    userIds.splice(userIds.indexOf(appellantId), 1);

    const retainedReport = await database.query<{ reporter_id: string | null; details: string }>(
      'SELECT reporter_id, details FROM content_reports WHERE id = $1',
      [reportId],
    );
    expect(retainedReport.rows).toEqual([{ reporter_id: null, details: '' }]);
    const retainedAppeal = await database.query<{ appellant_id: string | null; statement: string; status: string; resolution: string | null }>(
      'SELECT appellant_id, statement, status, resolution FROM content_moderation_appeals WHERE id = $1',
      [appealId],
    );
    expect(retainedAppeal.rows).toEqual([{
      appellant_id: null,
      statement: '[redacted: account deleted]',
      status: 'overturned',
      resolution: 'Decision reversed',
    }]);
    expect(await database.query('SELECT id FROM content_moderation_audit WHERE id = $1', [auditId])).toMatchObject({ rowCount: 1 });
  });

  it('erases a community and its group-scoped content when no active successor exists', async () => {
    const ownerId = await createUser('content-solo-owner');
    const otherId = await createUser('content-solo-other');
    const groupId = randomUUID();

    await database.query(
      `INSERT INTO content_groups (id, owner_id, name)
       VALUES ($1, $2, 'Orphaned community')`,
      [groupId, ownerId],
    );
    // A banned member is not eligible to inherit ownership.
    await database.query(
      `INSERT INTO content_group_members (group_id, user_id, role, status)
       VALUES ($1, $2, 'owner', 'active'), ($1, $3, 'member', 'banned')`,
      [groupId, ownerId, otherId],
    );
    const seeded = await seedUserContent(ownerId, otherId, groupId);
    const otherGroupPostId = randomUUID();
    await database.query(
      `INSERT INTO content_posts (id, author_id, group_id, body, visibility)
       VALUES ($1, $2, $3, 'other member group post', 'group')`,
      [otherGroupPostId, otherId, groupId],
    );

    await content.consumeAccountDeletionEvent(deletionEvent(ownerId));

    expect(await database.query('SELECT id FROM content_groups WHERE id = $1', [groupId])).toMatchObject({ rowCount: 0 });
    expect(await database.query('SELECT id FROM content_posts WHERE group_id = $1', [groupId])).toMatchObject({ rowCount: 0 });
    expect(await database.query('SELECT id FROM content_drafts WHERE owner_id = $1', [ownerId])).toMatchObject({ rowCount: 0 });
    expect(await database.query('SELECT id FROM content_posts WHERE id = $1', [seeded.otherPostId])).toMatchObject({ rowCount: 1 });
  });
});

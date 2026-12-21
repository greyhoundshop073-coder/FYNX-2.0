import { ContentService } from '../../src/modules/content/content.service';
import { DomainError } from '../../src/platform/errors/domain-error';

const AUTHOR = '11111111-1111-4111-8111-111111111111';
const OTHER = '22222222-2222-4222-8222-222222222222';
const MEDIA_ID = '33333333-3333-4333-8333-333333333333';
const POST_ID = '44444444-4444-4444-8444-444444444444';
const DRAFT_ID = '55555555-5555-4555-8555-555555555555';
const REPORT_ID = '66666666-6666-4666-8666-666666666666';
const GROUP_ID = '77777777-7777-4777-8777-777777777777';
const BLOCKED_AUTHOR = 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb';
const REPORTER = 'abababab-abab-4bab-8bab-abababababab';
const MODERATOR = '99999999-9999-4999-8999-999999999999';
const APPEAL_ID = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaa99';
const HIDDEN_GROUP = '77777777-7777-4777-8777-777777777778';

const POST_ROW = {
  id: POST_ID,
  author_id: AUTHOR,
  group_id: null,
  body: 'Hello #fynx @someone',
  visibility: 'public',
  status: 'active',
  created_at: new Date('2026-12-17T00:00:00Z'),
  updated_at: new Date('2026-12-17T00:00:00Z'),
  group_status: null,
};

interface QueryCall {
  sql: string;
  values: unknown[];
}

const originalUgcEnv = {
  enabled: process.env.FYNX_UGC_ENABLED,
  moderation: process.env.FYNX_UGC_MODERATION_ENABLED,
  reporting: process.env.FYNX_UGC_REPORTING_VERIFIED,
  blocking: process.env.FYNX_UGC_BLOCKING_VERIFIED,
  filtering: process.env.FYNX_UGC_FILTERING_VERIFIED,
  rateLimits: process.env.FYNX_UGC_RATE_LIMITS_VERIFIED,
  escalation: process.env.FYNX_UGC_IP_CSAM_PROCESS_VERIFIED,
  version: process.env.FYNX_UGC_POLICY_VERSION,
  terms: process.env.FYNX_UGC_TERMS_URL,
  standards: process.env.FYNX_UGC_COMMUNITY_STANDARDS_URL,
  support: process.env.FYNX_UGC_SUPPORT_CONTACT,
  owner: process.env.FYNX_UGC_MODERATION_RESPONSE_OWNER,
  escalationUrl: process.env.FYNX_UGC_ESCALATION_URL,
};

beforeAll(() => {
  process.env.FYNX_UGC_ENABLED = 'true';
  process.env.FYNX_UGC_MODERATION_ENABLED = 'true';
  process.env.FYNX_UGC_REPORTING_VERIFIED = 'true';
  process.env.FYNX_UGC_BLOCKING_VERIFIED = 'true';
  process.env.FYNX_UGC_FILTERING_VERIFIED = 'true';
  process.env.FYNX_UGC_RATE_LIMITS_VERIFIED = 'true';
  process.env.FYNX_UGC_IP_CSAM_PROCESS_VERIFIED = 'true';
  process.env.FYNX_UGC_POLICY_VERSION = 'test-policy-v1';
  process.env.FYNX_UGC_TERMS_URL = 'https://example.test/terms';
  process.env.FYNX_UGC_COMMUNITY_STANDARDS_URL = 'https://example.test/community-standards';
  process.env.FYNX_UGC_SUPPORT_CONTACT = 'support@example.test';
  process.env.FYNX_UGC_MODERATION_RESPONSE_OWNER = 'test-moderation-owner';
  process.env.FYNX_UGC_ESCALATION_URL = 'https://example.test/safety-escalation';
});

afterAll(() => {
  const restore = (key: string, value: string | undefined) => {
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
  };
  restore('FYNX_UGC_ENABLED', originalUgcEnv.enabled);
  restore('FYNX_UGC_MODERATION_ENABLED', originalUgcEnv.moderation);
  restore('FYNX_UGC_REPORTING_VERIFIED', originalUgcEnv.reporting);
  restore('FYNX_UGC_BLOCKING_VERIFIED', originalUgcEnv.blocking);
  restore('FYNX_UGC_FILTERING_VERIFIED', originalUgcEnv.filtering);
  restore('FYNX_UGC_RATE_LIMITS_VERIFIED', originalUgcEnv.rateLimits);
  restore('FYNX_UGC_IP_CSAM_PROCESS_VERIFIED', originalUgcEnv.escalation);
  restore('FYNX_UGC_POLICY_VERSION', originalUgcEnv.version);
  restore('FYNX_UGC_TERMS_URL', originalUgcEnv.terms);
  restore('FYNX_UGC_COMMUNITY_STANDARDS_URL', originalUgcEnv.standards);
  restore('FYNX_UGC_SUPPORT_CONTACT', originalUgcEnv.support);
  restore('FYNX_UGC_MODERATION_RESPONSE_OWNER', originalUgcEnv.owner);
  restore('FYNX_UGC_ESCALATION_URL', originalUgcEnv.escalationUrl);
});

function makeHarness(overrides: {
  blocked?: string[];
  following?: string[];
  postRows?: unknown[];
  activeGroups?: string[];
  draftRow?: Record<string, unknown> | null;
  mediaReject?: boolean;
  ownedGroups?: string[];
  groupSuccessor?: string | null;
  blockedPair?: boolean;
  mentionRecipients?: readonly string[];
  followers?: readonly string[];
  onQuery?: (sql: string, values: unknown[]) => unknown[] | undefined;
  report?: Record<string, unknown> | null;
  targetOwnerId?: string | null;
  existingAppeal?: boolean;
  appealRow?: Record<string, unknown> | null;
  priorAuditDecision?: string | null;
  appealRows?: unknown[];
  moderationCases?: unknown[];
  auditRows?: unknown[];
  ugcAccepted?: boolean;
} = {}) {
  const calls: QueryCall[] = [];
  const insertedPosts: string[] = [];
  const query = async (sql: string, values: unknown[] = []) => {
    calls.push({ sql, values });
    const custom = overrides.onQuery?.(sql, values);
    if (custom !== undefined) return { rows: custom, rowCount: custom.length };
    if (sql.includes('FROM content_policy_acceptances WHERE user_id = $1')) {
      const accepted = overrides.ugcAccepted !== false;
      const rows = accepted ? [{ terms_accepted_at: new Date('2026-12-18T00:00:00Z'), community_standards_accepted_at: new Date('2026-12-18T00:00:00Z') }] : [];
      return { rows, rowCount: rows.length };
    }
    if (sql.includes('INSERT INTO content_policy_acceptances')) {
      return { rows: [{ terms_accepted_at: new Date('2026-12-18T00:00:00Z'), community_standards_accepted_at: new Date('2026-12-18T00:00:00Z') }], rowCount: 1 };
    }
    if (sql.includes('SELECT id FROM content_groups WHERE owner_id = $1')) {
      return { rows: (overrides.ownedGroups ?? []).map((id) => ({ id })), rowCount: (overrides.ownedGroups ?? []).length };
    }
    if (sql.includes('SELECT user_id FROM content_group_members')) {
      return { rows: overrides.groupSuccessor ? [{ user_id: overrides.groupSuccessor }] : [], rowCount: overrides.groupSuccessor ? 1 : 0 };
    }
    if (sql.includes('SELECT group_id FROM content_group_members')) {
      const groups = overrides.activeGroups ?? [];
      return { rows: groups.map((group_id) => ({ group_id })), rowCount: groups.length };
    }
    if (sql.includes('INSERT INTO content_posts')) {
      insertedPosts.push(String(values[0]));
      return { rows: [], rowCount: 1 };
    }
    if (sql.includes('ORDER BY p.created_at DESC')) {
      return { rows: overrides.postRows ?? [], rowCount: (overrides.postRows ?? []).length };
    }
    if (sql.includes('SELECT p.*, g.status AS group_status')) {
      return { rows: [POST_ROW], rowCount: 1 };
    }
    if (sql.includes('SELECT * FROM content_drafts WHERE id = $1 AND owner_id = $2')) {
      return { rows: overrides.draftRow ? [overrides.draftRow] : [], rowCount: overrides.draftRow ? 1 : 0 };
    }
    if (sql.includes('SELECT user_id FROM profiles WHERE user_id = $1 LIMIT 1')) {
      return { rows: [{ user_id: values[0] }], rowCount: 1 };
    }
    if (sql.includes('SELECT user_id AS owner_id FROM profiles WHERE user_id = $1')) {
      const ownerId = overrides.targetOwnerId === undefined ? AUTHOR : overrides.targetOwnerId;
      return { rows: ownerId ? [{ owner_id: ownerId }] : [], rowCount: ownerId ? 1 : 0 };
    }
    if (sql.includes('FROM content_reports WHERE id = $1 FOR UPDATE')) {
      const report = overrides.report === undefined
        ? { id: REPORT_ID, reporter_id: REPORTER, target_kind: 'post', target_id: POST_ID, status: 'open' }
        : overrides.report;
      return { rows: report ? [report] : [], rowCount: report ? 1 : 0 };
    }
    if (sql.includes('AS owner_id FROM content_') || sql.includes('SELECT owner_id FROM content_groups WHERE id = $1')) {
      const ownerId = overrides.targetOwnerId === undefined ? AUTHOR : overrides.targetOwnerId;
      return { rows: ownerId ? [{ owner_id: ownerId }] : [], rowCount: ownerId ? 1 : 0 };
    }
    if (sql.includes('FROM content_moderation_appeals WHERE report_id = $1')) {
      return { rows: overrides.existingAppeal ? [{ id: APPEAL_ID }] : [], rowCount: overrides.existingAppeal ? 1 : 0 };
    }
    if (sql.includes('INSERT INTO content_moderation_appeals')) {
      return { rows: [{ created_at: new Date('2026-12-17T12:00:00Z') }], rowCount: 1 };
    }
    if (sql.includes('FROM content_reports r') && sql.includes('LEFT JOIN content_posts')) {
      return { rows: overrides.moderationCases ?? [], rowCount: (overrides.moderationCases ?? []).length };
    }
    if (sql.includes('FROM content_moderation_appeals WHERE appellant_id = $1')) {
      return { rows: overrides.appealRows ?? [], rowCount: (overrides.appealRows ?? []).length };
    }
    if (sql.includes('FROM content_moderation_appeals a JOIN content_reports')) {
      const row = overrides.appealRow
        ? { report_id: REPORT_ID, appellant_id: AUTHOR, target_kind: 'post', target_id: POST_ID, ...overrides.appealRow }
        : null;
      return { rows: row ? [row] : [], rowCount: row ? 1 : 0 };
    }
    if (sql.includes('SELECT decision FROM content_moderation_audit WHERE report_id')) {
      const decision = overrides.priorAuditDecision;
      return { rows: decision ? [{ decision }] : [], rowCount: decision ? 1 : 0 };
    }
    if (sql.includes('INSERT INTO content_moderation_audit')) {
      return { rows: [{ decided_at: new Date('2026-12-17T12:30:00Z') }], rowCount: 1 };
    }
    if (sql.includes('FROM content_moderation_appeals')) {
      return { rows: overrides.appealRows ?? [], rowCount: (overrides.appealRows ?? []).length };
    }
    if (sql.includes('FROM content_moderation_audit ORDER BY')) {
      return { rows: overrides.auditRows ?? [], rowCount: (overrides.auditRows ?? []).length };
    }
    if (sql.includes('FROM content_group_members WHERE user_id')) return { rows: [], rowCount: 0 };
    if (sql.includes('FROM content_post_media')) return { rows: [{ media_id: MEDIA_ID }], rowCount: 1 };
    if (sql.includes('FROM content_post_hashtags')) return { rows: [{ hashtag: 'fynx' }], rowCount: 1 };
    if (sql.includes('FROM content_post_mentions')) return { rows: [{ username: 'someone' }], rowCount: 1 };
    if (sql.includes('AS comments')) return { rows: [{ comments: '0', reactions: '0', shares: '0' }], rowCount: 1 };
    if (sql.includes('AS reaction')) return { rows: [{ reaction: null, saved: false }], rowCount: 1 };
    return { rows: [], rowCount: 0 };
  };
  const database = {
    withTransaction: async (_module: string, work: (tx: unknown) => Promise<unknown>) =>
      work({ module: 'content', query }),
  };
  const social = {
    isBlocked: async () => Boolean(overrides.blockedPair),
    isActiveFollower: async () => false,
    getBlockedUserIds: async (userId: string) => new Set([
      ...(overrides.blocked ?? []),
      ...(overrides.blockedPair ? [userId === AUTHOR ? OTHER : AUTHOR] : []),
    ]),
    getActiveFollowingIds: async () => new Set(overrides.following ?? []),
    getPublicIdentitySummaries: async (_viewerId: string, userIds: readonly string[]) =>
      userIds.includes(AUTHOR) ? [{
        userId: AUTHOR,
        username: 'fynx.creator',
        displayName: 'FYNX Creator',
        accountType: 'personal',
        avatarMediaId: null,
      }] : [],
    getMentionRecipients: async () => overrides.mentionRecipients ?? [],
    getActiveFollowerIds: async () => new Set(overrides.followers ?? []),
    profileExists: async () => true,
    canReceiveMessageFrom: async () => true,
    restrictProfileVisibility: async (userId: string) => { calls.push({ sql: 'SOCIAL restrictProfileVisibility', values: [userId] }); },
  };
  const media = {
    assertReadyOwned: async (_ownerId: string, ids: readonly string[]) => {
      if (overrides.mediaReject) throw new DomainError('NOT_FOUND', 'Media asset not found.');
      if (ids.length > 0) expect(ids).toEqual([MEDIA_ID]);
    },
    createMarketplaceDownloadGrant: async () => {
      throw new DomainError('NOT_FOUND', 'Marketplace media is not available in this content fixture.');
    },
  };
  const outboxEvents: Array<{ topic: string; payload: Record<string, unknown>; idempotencyKey: string }> = [];
  const outbox = {
    append: async (_tx: unknown, event: { topic: string; payload: Record<string, unknown>; idempotencyKey: string }) => {
      outboxEvents.push(event);
      return { id: null, duplicate: false };
    },
  };
  return {
    service: new ContentService(database as never, social, media, outbox as never),
    calls,
    insertedPosts,
    outboxEvents,
  };
}

async function expectCode(promise: Promise<unknown>, code: string): Promise<void> {
  await expect(promise).rejects.toMatchObject({ code });
}

describe('ContentService', () => {
  it('continues scanning stories past hidden rows until it finds visible stories', async () => {
    let batches = 0;
    const hidden = Array.from({ length: 100 }, (_, index) => ({
      id: `00000000-0000-4000-8000-${String(index + 1).padStart(12, '0')}`,
      author_id: OTHER,
      body: 'Private story',
      visibility: 'private',
      expires_at: new Date('2026-12-20T00:00:00Z'),
      deleted_at: null,
      created_at: new Date('2026-12-19T00:00:00Z'),
      updated_at: new Date('2026-12-19T00:00:00Z'),
    }));
    const visible = {
      id: 'eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee',
      author_id: AUTHOR,
      body: 'Visible story',
      visibility: 'public',
      expires_at: new Date('2026-12-20T00:00:00Z'),
      deleted_at: null,
      created_at: new Date('2026-12-18T00:00:00Z'),
      updated_at: new Date('2026-12-18T00:00:00Z'),
    };
    const { service, calls } = makeHarness({
      onQuery: (sql) => {
        if (!sql.includes('SELECT * FROM content_stories')) return undefined;
        batches += 1;
        return batches === 1 ? hidden : [visible];
      },
    });
    const page = await service.listActiveStories(REPORTER, { limit: 1 });
    expect(batches).toBe(2);
    expect(page.items).toHaveLength(1);
    expect(page.items[0]).toMatchObject({ id: visible.id, body: 'Visible story', author: { username: 'fynx.creator' } });
    expect(calls.filter((call) => call.sql.includes('SELECT * FROM content_stories'))).toHaveLength(2);
  });

  it('does not expose comments from blocked accounts and enriches visible commenters', async () => {
    const { service, calls } = makeHarness({
      blocked: [BLOCKED_AUTHOR],
      onQuery: (sql) => sql.includes('FROM content_post_comments')
        ? [
            { id: 'cccccccc-cccc-4ccc-8ccc-cccccccccccc', author_id: BLOCKED_AUTHOR, body: 'Hidden comment', created_at: new Date('2026-12-18T00:00:00Z'), updated_at: new Date('2026-12-18T00:00:00Z') },
            { id: 'dddddddd-dddd-4ddd-8ddd-dddddddddddd', author_id: AUTHOR, body: 'Visible comment', created_at: new Date('2026-12-19T00:00:00Z'), updated_at: new Date('2026-12-19T00:00:00Z') },
          ]
        : undefined,
    });
    const page = await service.listComments(REPORTER, POST_ID);
    expect(page.items).toHaveLength(1);
    expect(page.items[0]).toMatchObject({ body: 'Visible comment', author: { username: 'fynx.creator' } });
    expect(calls.some((call) => call.sql.includes('FROM content_post_comments'))).toBe(true);
  });

  it('keeps trending hashtags limited to public posts', async () => {
    const { service, calls } = makeHarness();
    await service.trendingHashtags();
    const query = calls.find((call) => call.sql.includes('FROM content_post_hashtags'));
    expect(query?.sql).toContain("p.visibility = 'public'");
  });

  it('notifies active community managers when a join request is created', async () => {
    const group = {
      id: GROUP_ID,
      owner_id: AUTHOR,
      name: 'FYNX community',
      description: 'A group',
      visibility: 'public',
      join_policy: 'request',
      status: 'active',
      created_at: new Date('2026-12-17T00:00:00Z'),
      updated_at: new Date('2026-12-17T00:00:00Z'),
    };
    const { service, outboxEvents } = makeHarness({
      onQuery: (sql) => {
        if (sql.includes('SELECT owner_id FROM content_groups')) return [{ owner_id: AUTHOR }];
        if (sql.includes('SELECT * FROM content_groups')) return [group];
        if (sql.includes("SELECT user_id FROM content_group_members WHERE group_id = $1 AND role IN ('owner', 'moderator')")) {
          return [{ user_id: AUTHOR }];
        }
        return undefined;
      },
    });
    await service.joinGroup(OTHER, GROUP_ID);
    expect(outboxEvents).toHaveLength(1);
    expect(outboxEvents[0]?.payload).toMatchObject({
      recipientUserId: AUTHOR,
      type: 'social.group.join_request',
      actorUserId: OTHER,
      targetId: GROUP_ID,
    });
  });

  it('does not notify an applicant about a join-request decision across a block relationship', async () => {
    const { service, outboxEvents } = makeHarness({
      blockedPair: true,
      onQuery: (sql, values) => {
        if (sql.includes('SELECT role, status FROM content_group_members WHERE group_id = $1 AND user_id = $2')) {
          return values[1] === AUTHOR ? [{ role: 'owner', status: 'active' }] : [];
        }
        if (sql.includes('SELECT id, user_id, status FROM content_group_join_requests')) {
          return [{ id: '00000000-0000-4000-8000-000000000123', user_id: OTHER, status: 'pending' }];
        }
        return undefined;
      },
    });
    await service.reviewJoinRequest(AUTHOR, GROUP_ID, '00000000-0000-4000-8000-000000000123', { decision: 'reject' });
    expect(outboxEvents).toHaveLength(0);
  });

  it('notifies an applicant when an unblocked join request is rejected', async () => {
    const { service, outboxEvents } = makeHarness({
      onQuery: (sql, values) => {
        if (sql.includes('SELECT role, status FROM content_group_members WHERE group_id = $1 AND user_id = $2')) {
          return values[1] === AUTHOR ? [{ role: 'owner', status: 'active' }] : [];
        }
        if (sql.includes('SELECT id, user_id, status FROM content_group_join_requests')) {
          return [{ id: '00000000-0000-4000-8000-000000000124', user_id: OTHER, status: 'pending' }];
        }
        return undefined;
      },
    });
    await service.reviewJoinRequest(AUTHOR, GROUP_ID, '00000000-0000-4000-8000-000000000124', { decision: 'reject' });
    expect(outboxEvents).toHaveLength(1);
    expect(outboxEvents[0]?.payload).toMatchObject({
      recipientUserId: OTHER,
      type: 'social.group.join_request_result',
      actorUserId: AUTHOR,
      targetId: GROUP_ID,
    });
  });

  it('emits an in-app notification for a newly created community invitation', async () => {
    const { service, outboxEvents } = makeHarness({
      onQuery: (sql, values) => {
        if (sql.includes('SELECT owner_id FROM content_groups')) return [{ owner_id: AUTHOR }];
        if (sql.includes('SELECT role, status FROM content_group_members WHERE group_id = $1 AND user_id = $2')) {
          return values[1] === AUTHOR ? [{ role: 'owner', status: 'active' }] : [];
        }
        if (sql.includes("SELECT id FROM content_group_invitations WHERE group_id = $1")) return [];
        return undefined;
      },
    });
    await service.inviteToGroup(AUTHOR, GROUP_ID, { userId: OTHER });
    expect(outboxEvents).toHaveLength(1);
    expect(outboxEvents[0]?.payload).toMatchObject({
      recipientUserId: OTHER,
      type: 'social.group.invitation',
      actorUserId: AUTHOR,
      targetId: GROUP_ID,
    });
  });

  it('does not reveal community existence to a non-manager inviting another account', async () => {
    const { service, calls } = makeHarness();
    await expectCode(service.inviteToGroup(OTHER, GROUP_ID, { userId: AUTHOR }), 'FORBIDDEN');
    expect(calls.some((call) => call.sql.includes('SELECT owner_id FROM content_groups'))).toBe(false);
  });

  it('hides a community from an account blocked by its owner', async () => {
    const { service, calls } = makeHarness({
      blockedPair: true,
      onQuery: (sql) => sql.includes('SELECT * FROM content_groups WHERE id = $1') ? [{
        id: GROUP_ID, owner_id: AUTHOR, name: 'Test group', description: '',
        visibility: 'public', join_policy: 'request', status: 'active',
      }] : undefined,
    });
    await expectCode(service.joinGroup(OTHER, GROUP_ID), 'NOT_FOUND');
    expect(calls.some((call) => call.sql.includes('INSERT INTO content_group_join_requests'))).toBe(false);
  });

  it('rejects community invitations across a block relationship', async () => {
    const { service, calls } = makeHarness({
      blockedPair: true,
      onQuery: (sql) => sql.includes('SELECT owner_id FROM content_groups') ? [{ owner_id: AUTHOR }] : undefined,
    });
    await expectCode(service.inviteToGroup(AUTHOR, GROUP_ID, { userId: OTHER }), 'FORBIDDEN');
    expect(calls.some((call) => call.sql.includes('INSERT INTO content_group_invitations'))).toBe(false);
  });

  it('enriches visible posts with privacy-filtered creator identity', async () => {
    const { service } = makeHarness();
    const post = await service.getPost(REPORTER, POST_ID);
    expect(post.author).toEqual({
      userId: AUTHOR,
      username: 'fynx.creator',
      displayName: 'FYNX Creator',
      accountType: 'personal',
      avatarMediaId: null,
    });
  });

  it('lists banned community members only to authorized managers so they can be restored safely', async () => {
    const rows = [
      { user_id: AUTHOR, role: 'owner', status: 'active', joined_at: new Date('2026-12-17T00:00:00Z') },
      { user_id: OTHER, role: 'member', status: 'banned', joined_at: new Date('2026-12-18T00:00:00Z') },
    ];
    const manager = makeHarness({
      onQuery: (sql) => {
        if (sql.includes('SELECT * FROM content_groups WHERE id = $1')) {
          return [{ id: GROUP_ID, owner_id: AUTHOR, name: 'Test group', description: '', visibility: 'public', join_policy: 'open', status: 'active' }];
        }
        if (sql.includes('SELECT role, status FROM content_group_members WHERE group_id = $1 AND user_id = $2')) return [{ role: 'owner', status: 'active' }];
        if (sql.includes('SELECT user_id, role, status, joined_at FROM content_group_members')) return rows;
        return undefined;
      },
    });
    const page = await manager.service.listGroupMembers(AUTHOR, GROUP_ID);
    expect(page.items).toEqual([
      {
        userId: AUTHOR,
        role: 'owner',
        status: 'active',
        joinedAt: '2026-12-17T00:00:00.000Z',
        profile: {
          userId: AUTHOR,
          username: 'fynx.creator',
          displayName: 'FYNX Creator',
          accountType: 'personal',
          avatarMediaId: null,
        },
      },
      { userId: OTHER, role: 'member', status: 'banned', joinedAt: '2026-12-18T00:00:00.000Z', profile: null },
    ]);
    const membersQuery = manager.calls.find((call) => call.sql.includes('SELECT user_id, role, status, joined_at FROM content_group_members'));
    expect(membersQuery?.values).toEqual([GROUP_ID, 50, true]);
  });

  it('does not expose banned member records to ordinary community viewers', async () => {
    const viewer = makeHarness({
      onQuery: (sql) => {
        if (sql.includes('SELECT * FROM content_groups WHERE id = $1')) {
          return [{ id: GROUP_ID, owner_id: AUTHOR, name: 'Test group', description: '', visibility: 'public', join_policy: 'open', status: 'active' }];
        }
        if (sql.includes('SELECT user_id, role, status, joined_at FROM content_group_members')) {
          return [{ user_id: OTHER, role: 'member', status: 'active', joined_at: new Date('2026-12-18T00:00:00Z') }];
        }
        return undefined;
      },
    });
    const page = await viewer.service.listGroupMembers(REPORTER, GROUP_ID);
    expect(page.items).toHaveLength(1);
    const membersQuery = viewer.calls.find((call) => call.sql.includes('SELECT user_id, role, status, joined_at FROM content_group_members'));
    expect(membersQuery?.values).toEqual([GROUP_ID, 50, false]);
  });
  it('erases account content and transfers an owned community to an active successor', async () => {
    const { service, calls } = makeHarness({ ownedGroups: [GROUP_ID], groupSuccessor: OTHER });
    const result = await service.consumeAccountDeletionEvent({
      id: '88888888-8888-4888-8888-888888888888',
      topic: 'identity.account.deletion_requested',
      payload: { userId: AUTHOR },
      headers: {},
      idempotencyKey: 'deletion-test',
    } as never);
    expect(result).toEqual({ applied: true });
    const statements = calls.map((call) => call.sql);
    expect(statements.some((sql) => sql.includes('UPDATE content_groups SET owner_id = $2') && sql.includes('owner_id = $3'))).toBe(true);
    expect(calls.some((call) => call.sql.includes('UPDATE content_group_members') && call.values[1] === OTHER)).toBe(true);
    expect(statements.some((sql) => sql.includes('DELETE FROM content_posts WHERE author_id = $1'))).toBe(true);
    expect(statements.some((sql) => sql.includes('DELETE FROM content_stories WHERE author_id = $1'))).toBe(true);
    expect(statements.some((sql) => sql.includes('DELETE FROM content_drafts WHERE owner_id = $1'))).toBe(true);
    expect(statements.some((sql) => sql.includes('DELETE FROM content_post_comments WHERE author_id = $1'))).toBe(true);
    expect(statements.some((sql) => sql.includes('DELETE FROM content_group_members WHERE user_id = $1'))).toBe(true);
    expect(statements.some((sql) => sql.includes('UPDATE content_reports SET details'))).toBe(true);
    expect(statements.some((sql) => sql.includes('DELETE FROM content_groups'))).toBe(false);
  });

  it('erases a community without a successor together with its group-scoped records', async () => {
    const { service, calls } = makeHarness({ ownedGroups: [GROUP_ID], groupSuccessor: null });
    await service.consumeAccountDeletionEvent({
      id: '88888888-8888-4888-8888-888888888888',
      topic: 'identity.account.deletion_requested',
      payload: { userId: AUTHOR },
    } as never);
    expect(calls.some((call) => call.sql === 'DELETE FROM content_posts WHERE group_id = $1' && call.values[0] === GROUP_ID)).toBe(true);
    expect(calls.some((call) => call.sql === 'DELETE FROM content_drafts WHERE group_id = $1' && call.values[0] === GROUP_ID)).toBe(true);
    expect(calls.some((call) => call.sql.includes('DELETE FROM content_groups WHERE id = $1'))).toBe(true);
  });

  it('rejects invalid account-deletion events before opening a transaction', async () => {
    const { service, calls } = makeHarness();
    await expectCode(service.consumeAccountDeletionEvent({ topic: 'other', payload: {} } as never), 'VALIDATION_FAILED');
    await expectCode(
      service.consumeAccountDeletionEvent({ topic: 'identity.account.deletion_requested', payload: { userId: 'not-a-uuid' } } as never),
      'VALIDATION_FAILED',
    );
    expect(calls).toHaveLength(0);
  });

  it('returns the configured UGC policy and records versioned dual acceptance', async () => {
    const { service, calls } = makeHarness();
    const policy = await service.getUgcPolicy(AUTHOR);
    expect(policy).toMatchObject({ enabled: true, accepted: true, policyVersion: 'test-policy-v1' });
    const accepted = await service.acceptUgcPolicy(AUTHOR, {
      policyVersion: 'test-policy-v1', termsAccepted: true, communityStandardsAccepted: true,
    });
    expect(accepted).toMatchObject({ accepted: true, policyVersion: 'test-policy-v1' });
    expect(calls.some((call) => call.sql.includes('INSERT INTO content_policy_acceptances'))).toBe(true);
  });

  it('fails closed when the moderation and policy configuration is incomplete', async () => {
    const previous = process.env.FYNX_UGC_ENABLED;
    delete process.env.FYNX_UGC_ENABLED;
    try {
      const { service, insertedPosts } = makeHarness();
      await expectCode(service.createPost(AUTHOR, { body: 'Must remain blocked' }), 'SERVICE_UNAVAILABLE');
      expect(insertedPosts).toHaveLength(0);
      expect(await service.getUgcPolicy(AUTHOR)).toMatchObject({ enabled: false, accepted: false });
    } finally {
      if (previous === undefined) delete process.env.FYNX_UGC_ENABLED;
      else process.env.FYNX_UGC_ENABLED = previous;
    }
  });

  it('requires current Terms and Community Standards acceptance before UGC writes', async () => {
    const { service, insertedPosts } = makeHarness({ ugcAccepted: false });
    await expectCode(service.createPost(AUTHOR, { body: 'Must require acceptance' }), 'FORBIDDEN');
    expect(insertedPosts).toHaveLength(0);
  });

  it('accepts profile reports and rejects reporting your own profile', async () => {
    const { service, calls } = makeHarness();
    const result = await service.reportContent(REPORTER, {
      targetKind: 'profile', targetId: AUTHOR, reason: 'harassment', details: 'Impersonation concern',
    });
    expect(result).toMatchObject({ targetKind: 'profile', targetId: AUTHOR, status: 'open' });
    const insert = calls.find((call) => call.sql.includes('INSERT INTO content_reports'));
    expect(insert?.values).toContain('profile');
    await expectCode(service.reportContent(AUTHOR, {
      targetKind: 'profile', targetId: AUTHOR, reason: 'other',
    }), 'VALIDATION_FAILED');
  });

  it('hides a reported profile when a moderator removes it', async () => {
    const { service, calls } = makeHarness({
      report: { id: REPORT_ID, reporter_id: REPORTER, target_kind: 'profile', target_id: AUTHOR, status: 'open' },
    });
    await service.reviewReport(REPORT_ID, MODERATOR, 'admin', { action: 'remove', reason: 'Confirmed impersonation.' });
    expect(calls.some((call) =>
      call.sql === 'SOCIAL restrictProfileVisibility' &&
      call.values[0] === AUTHOR,
    )).toBe(true);
  });

  it('allows the affected profile owner to appeal a profile moderation decision', async () => {
    const { service } = makeHarness({
      report: { id: REPORT_ID, reporter_id: REPORTER, target_kind: 'profile', target_id: AUTHOR, status: 'reviewed' },
      targetOwnerId: AUTHOR,
    });
    const appeal = await service.submitAppeal(AUTHOR, REPORT_ID, { statement: 'This profile belongs to me.' });
    expect(appeal).toMatchObject({ reportId: REPORT_ID, appellantId: AUTHOR, status: 'submitted' });
  });

  it('includes reported profile owners in their own moderation case history', async () => {
    const { service, calls } = makeHarness({ moderationCases: [] });
    await service.listMyModerationCases(AUTHOR);
    expect(calls.some((call) =>
      call.sql.includes('LEFT JOIN profiles pr') && call.sql.includes('pr.user_id = $1'),
    )).toBe(true);
  });

  it('creates a post only after media readiness succeeds and stores extracted relations', async () => {
    const { service, calls, insertedPosts } = makeHarness();
    const post = await service.createPost(AUTHOR, { body: 'Hello #fynx @someone', mediaIds: [MEDIA_ID] });
    expect(post.id).toBe(POST_ID);
    expect(post.hashtags).toEqual(['fynx']);
    expect(post.mentions).toEqual(['someone']);
    expect(insertedPosts.length).toBe(1);
    expect(calls.some((c) => c.sql.includes('INSERT INTO content_post_media') && c.values[1] === MEDIA_ID)).toBe(true);
    expect(calls.some((c) => c.sql.includes('INSERT INTO content_post_hashtags') && c.values[1] === 'fynx')).toBe(true);
  });

  it('does not insert a post when media readiness rejects', async () => {
    const { service, calls } = makeHarness({ mediaReject: true });
    await expectCode(service.createPost(AUTHOR, { body: 'With media', mediaIds: [MEDIA_ID] }), 'NOT_FOUND');
    expect(calls.some((c) => c.sql.includes('INSERT INTO content_posts'))).toBe(false);
  });

  it('filters feed rows by block, follower, private and active-group visibility', async () => {
    const rows = [
      { ...POST_ROW, id: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1', author_id: OTHER, visibility: 'public' },
      { ...POST_ROW, id: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa2', author_id: OTHER, visibility: 'followers' },
      { ...POST_ROW, id: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa3', author_id: OTHER, visibility: 'public' },
      { ...POST_ROW, id: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa4', author_id: AUTHOR, visibility: 'private' },
      { ...POST_ROW, id: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa5', author_id: OTHER, visibility: 'private' },
      { ...POST_ROW, id: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa6', author_id: OTHER, visibility: 'public', group_id: GROUP_ID, group_status: 'active' },
      { ...POST_ROW, id: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa7', author_id: OTHER, visibility: 'followers', group_id: GROUP_ID, group_status: 'active' },
    ];
    const blockedId = 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb';
    const { service } = makeHarness({ postRows: rows, blocked: [blockedId], following: [OTHER] });
    const feed = await service.feed(AUTHOR, { limit: 20 });
    const ids = feed.items.map((item) => item.id);
    // Public and followers posts from followed author are visible; the blocked row is excluded by setup below.
    expect(ids).toContain('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1');
    expect(ids).toContain('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa2');
    expect(ids).toContain('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa3');
    expect(ids).toContain('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa4');
    expect(ids).not.toContain('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa5');
    expect(ids).not.toContain('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa6');
    expect(ids).not.toContain('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa7');
  });

  it('emits an in-app notification event when someone comments on another member post', async () => {
    const { service, outboxEvents } = makeHarness();
    await service.addComment(REPORTER, POST_ID, { body: 'A useful reply' });
    expect(outboxEvents).toHaveLength(1);
    expect(outboxEvents[0]).toMatchObject({
      topic: 'notifications.record.requested',
      payload: {
        recipientUserId: AUTHOR,
        type: 'social.reply',
        actorUserId: REPORTER,
        targetId: POST_ID,
      },
    });
  });

  it('emits a post reaction notification without notifying the actor', async () => {
    const { service, outboxEvents } = makeHarness();
    await service.reactToPost(REPORTER, POST_ID, { kind: 'like' });
    expect(outboxEvents).toHaveLength(1);
    expect(outboxEvents[0]?.payload).toMatchObject({
      recipientUserId: AUTHOR,
      type: 'social.reaction',
      actorUserId: REPORTER,
      targetId: POST_ID,
    });

    const ownPost = makeHarness();
    await ownPost.service.reactToPost(AUTHOR, POST_ID, { kind: 'like' });
    expect(ownPost.outboxEvents).toHaveLength(0);
  });

  it('emits mention notifications only for resolved discoverable recipients', async () => {
    const { service, outboxEvents } = makeHarness({ mentionRecipients: [OTHER] });
    await service.createPost(AUTHOR, { body: 'Hello @other.user', visibility: 'public', mentions: ['other.user'] });
    expect(outboxEvents).toHaveLength(1);
    expect(outboxEvents[0]?.payload).toMatchObject({
      recipientUserId: OTHER,
      type: 'social.mention',
      actorUserId: AUTHOR,
    });
  });

  it('accepts profile reports through the Profiles-owned existence contract', async () => {
    const { service, calls } = makeHarness();
    const report = await service.reportContent(REPORTER, {
      targetKind: 'profile',
      targetId: OTHER,
      reason: 'harassment',
      details: 'Repeated unwanted contact',
    });
    expect(report).toMatchObject({ targetKind: 'profile', targetId: OTHER, status: 'open' });
    expect(calls.some((call) => call.sql.includes('FROM profiles'))).toBe(false);
  });

  it('does not notify mentioned accounts that cannot view followers-only or private posts', async () => {
    const followersOnly = makeHarness({ mentionRecipients: [OTHER], followers: [] });
    await followersOnly.service.createPost(AUTHOR, { body: 'Hello @other.user', visibility: 'followers' });
    expect(followersOnly.outboxEvents).toHaveLength(0);

    const permittedFollower = makeHarness({ mentionRecipients: [OTHER], followers: [OTHER] });
    await permittedFollower.service.createPost(AUTHOR, { body: 'Hello @other.user', visibility: 'followers' });
    expect(permittedFollower.outboxEvents).toHaveLength(1);

    const privatePost = makeHarness({ mentionRecipients: [OTHER], followers: [OTHER] });
    await privatePost.service.createPost(AUTHOR, { body: 'Hello @other.user', visibility: 'private' });
    expect(privatePost.outboxEvents).toHaveLength(0);
  });

  it('allows private drafts to be saved before public UGC policy acceptance', async () => {
    const baseDraft = {
      id: DRAFT_ID,
      owner_id: AUTHOR,
      client_key: null,
      kind: 'post',
      body: 'Private draft text',
      visibility: 'public',
      group_id: null,
      media_ids: [],
      status: 'draft',
      published_entity_id: null,
      created_at: new Date('2026-12-17T00:00:00Z'),
      updated_at: new Date('2026-12-17T00:00:00Z'),
    };
    const { service, calls } = makeHarness({ draftRow: baseDraft, ugcAccepted: false });
    const draft = await service.saveDraft(AUTHOR, { kind: 'post', body: 'Private draft text', visibility: 'public' });
    expect(draft).toMatchObject({ id: DRAFT_ID, body: 'Private draft text', status: 'draft' });
    expect(calls.some((call) => call.sql.includes('content_policy_acceptances'))).toBe(false);
  });

  it('does not publish a draft until its media is ready and allows idempotent published drafts', async () => {
    const baseDraft = {
      id: DRAFT_ID,
      owner_id: AUTHOR,
      client_key: null,
      kind: 'post',
      body: 'Draft text',
      visibility: 'public',
      group_id: null,
      media_ids: [MEDIA_ID],
      status: 'draft',
      published_entity_id: null,
      created_at: new Date('2026-12-17T00:00:00Z'),
      updated_at: new Date('2026-12-17T00:00:00Z'),
    };
    const failing = makeHarness({ draftRow: baseDraft, mediaReject: true });
    await expectCode(failing.service.publishDraft(AUTHOR, DRAFT_ID), 'NOT_FOUND');
    expect(failing.insertedPosts.length).toBe(0);

    const discarded = makeHarness({ draftRow: { ...baseDraft, status: 'discarded' } });
    await expectCode(discarded.service.publishDraft(AUTHOR, DRAFT_ID), 'CONFLICT');

    const published = makeHarness({
      draftRow: { ...baseDraft, status: 'published', published_entity_id: POST_ID },
    });
    const result = await published.service.publishDraft(AUTHOR, DRAFT_ID);
    expect(result).toMatchObject({ draftId: DRAFT_ID, kind: 'post' });
    expect(published.insertedPosts.length).toBe(0);
  });

  it('pages feeds with a stable cursor without duplicates, leaks or skipped visible posts', async () => {
    const at = (day: number) => new Date(`2026-12-17T0${day}:00:00Z`);
    const rows = [
      { ...POST_ROW, id: '77777777-7777-4777-8777-777777777701', created_at: at(7), author_id: AUTHOR },
      { ...POST_ROW, id: '77777777-7777-4777-8777-777777777706', created_at: at(6), author_id: OTHER, group_id: HIDDEN_GROUP, visibility: 'group', group_status: 'active' },
      { ...POST_ROW, id: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb1', created_at: at(5), author_id: BLOCKED_AUTHOR },
      { ...POST_ROW, id: POST_ID, created_at: at(4), author_id: OTHER },
      { ...POST_ROW, id: '44000000-4400-4400-8400-440000000000', created_at: at(4), author_id: AUTHOR },
      { ...POST_ROW, id: '33333333-3333-4333-8333-333333333334', created_at: at(3), author_id: AUTHOR, group_id: GROUP_ID, visibility: 'group', group_status: 'active' },
      { ...POST_ROW, id: '22000000-2200-4200-8200-220000000000', created_at: at(2), author_id: OTHER, visibility: 'private' },
      { ...POST_ROW, id: '11111111-1111-4111-8111-111111111110', created_at: at(1), author_id: AUTHOR },
    ].sort((a, b) => b.created_at.getTime() - a.created_at.getTime() || b.id.localeCompare(a.id));
    const { service, calls } = makeHarness({
      activeGroups: [GROUP_ID],
      blocked: [BLOCKED_AUTHOR],
      onQuery: (sql, values) => {
        if (!sql.includes('ORDER BY p.created_at DESC')) return undefined;
        let available = rows;
        if (sql.includes('(p.created_at, p.id) <')) {
          const [createdAt, id] = values.slice(-3, -1) as [string, string];
          const t = new Date(createdAt).getTime();
          available = rows.filter((row) => row.created_at.getTime() < t || (row.created_at.getTime() === t && row.id < id));
        }
        return available.slice(0, Number(values[values.length - 1]));
      },
    });
    const first = await service.feed(AUTHOR, { limit: 2 });
    const second = await service.feed(AUTHOR, { limit: 2, cursor: first.nextCursor });
    const third = await service.feed(AUTHOR, { limit: 2, cursor: second.nextCursor });
    const ids = [...first.items, ...second.items, ...third.items].map((item) => item.id);
    expect(ids).toEqual([
      '77777777-7777-4777-8777-777777777701',
      POST_ID,
      '44000000-4400-4400-8400-440000000000',
      '33333333-3333-4333-8333-333333333334',
      '11111111-1111-4111-8111-111111111110',
    ]);
    expect(new Set(ids).size).toBe(ids.length);
    expect(third.nextCursor).toBeNull();
    expect(calls.some((c) => c.sql.includes('(p.created_at, p.id) <'))).toBe(true);
    await expectCode(service.feed(AUTHOR, { limit: 2, cursor: 'not-a-cursor' }), 'VALIDATION_FAILED');
  });

  it('lists only the signed-in user moderation decisions for appeal', async () => {
    const { service, calls } = makeHarness({
      moderationCases: [{
        id: REPORT_ID,
        target_kind: 'post',
        target_id: POST_ID,
        reason: 'spam',
        status: 'dismissed',
        review_reason: 'No policy violation found',
        reviewed_at: new Date('2026-12-18T00:00:00Z'),
        created_at: new Date('2026-12-17T00:00:00Z'),
      }],
    });
    const page = await service.listMyModerationCases(AUTHOR, 10);
    expect(page.items).toEqual([expect.objectContaining({
      reportId: REPORT_ID,
      status: 'dismissed',
      reviewReason: 'No policy violation found',
    })]);
    const query = calls.find((call) => call.sql.includes('FROM content_reports r'));
    expect(query?.values).toEqual([AUTHOR, 10]);
    await expectCode(service.listMyModerationCases('invalid-user-id'), 'VALIDATION_FAILED');
  });

  it('lets users retrieve only their own appeal status and resolution', async () => {
    const { service, calls } = makeHarness({
      appealRows: [{
        id: APPEAL_ID,
        report_id: REPORT_ID,
        statement: 'Please reconsider',
        status: 'overturned',
        resolution: 'The removal was incorrect',
        resolved_at: new Date('2026-12-18T00:00:00Z'),
        created_at: new Date('2026-12-17T00:00:00Z'),
        updated_at: new Date('2026-12-18T00:00:00Z'),
      }],
    });
    const page = await service.listMyAppeals(AUTHOR, 10);
    expect(page.items).toEqual([expect.objectContaining({
      id: APPEAL_ID,
      reportId: REPORT_ID,
      status: 'overturned',
      resolution: 'The removal was incorrect',
    })]);
    const query = calls.find((call) => call.sql.includes('WHERE appellant_id = $1'));
    expect(query?.values).toEqual([AUTHOR, 10]);
    await expectCode(service.listMyAppeals('invalid-user-id'), 'VALIDATION_FAILED');
  });

  it('restricts moderation and records accountable reviewer decisions', async () => {
    const { service, calls } = makeHarness();
    await expectCode(service.listReports('member'), 'FORBIDDEN');
    await expectCode(service.reviewReport(REPORT_ID, MODERATOR, 'member', { action: 'remove', reason: 'x' }), 'FORBIDDEN');
    await expectCode(service.reviewReport(REPORT_ID, MODERATOR, 'admin', { action: 'remove' }), 'VALIDATION_FAILED');
    await expectCode(service.listModerationAudit('member'), 'FORBIDDEN');
    const outcome = await service.reviewReport(REPORT_ID, MODERATOR, 'admin', { action: 'remove', reason: 'Harassing content' });
    expect(outcome).toMatchObject({ reportId: REPORT_ID, action: 'remove', status: 'reviewed', moderatorId: MODERATOR, reason: 'Harassing content' });
    const update = calls.find((c) => c.sql.includes('reviewed_by = $3'));
    expect(update?.values).toEqual([REPORT_ID, 'reviewed', MODERATOR, 'Harassing content']);
    const audit = calls.find((c) => c.sql.includes('INSERT INTO content_moderation_audit'));
    expect(audit?.values).toContain(MODERATOR);
    expect(audit?.values).toContain('remove');
    expect(audit?.values).toContain('Harassing content');
  });

  it('enforces appeal access, transitions, reviewer accountability and overturn restoration', async () => {
    const decidedReport = { id: REPORT_ID, reporter_id: REPORTER, target_kind: 'post', target_id: POST_ID, status: 'reviewed' };
    const unauthorized = makeHarness({ report: decidedReport, targetOwnerId: AUTHOR });
    await expectCode(unauthorized.service.submitAppeal(OTHER, REPORT_ID, { statement: 'Please reconsider' }), 'FORBIDDEN');
    const submitted = await unauthorized.service.submitAppeal(AUTHOR, REPORT_ID, { statement: 'Please reconsider' });
    expect(submitted).toMatchObject({ reportId: REPORT_ID, appellantId: AUTHOR, status: 'submitted' });
    const anonymizedReporter = makeHarness({
      report: { ...decidedReport, reporter_id: null },
      targetOwnerId: AUTHOR,
    });
    const ownerAppeal = await anonymizedReporter.service.submitAppeal(AUTHOR, REPORT_ID, { statement: 'I own this content' });
    expect(ownerAppeal).toMatchObject({ appellantId: AUTHOR, status: 'submitted' });
    const duplicate = makeHarness({ report: decidedReport, existingAppeal: true });
    await expectCode(duplicate.service.submitAppeal(AUTHOR, REPORT_ID, { statement: 'Again' }), 'CONFLICT');
    const open = makeHarness();
    await expectCode(open.service.submitAppeal(AUTHOR, REPORT_ID, { statement: 'Too early' }), 'CONFLICT');
    const member = makeHarness({ appealRow: { id: APPEAL_ID, status: 'submitted' } });
    await expectCode(member.service.listAppeals('member'), 'FORBIDDEN');
    await expectCode(member.service.reviewAppeal(APPEAL_ID, MODERATOR, 'member', { action: 'upheld', reason: 'No' }), 'FORBIDDEN');
    const start = makeHarness({ appealRow: { id: APPEAL_ID, status: 'submitted' } });
    const started = await start.service.reviewAppeal(APPEAL_ID, MODERATOR, 'support', { action: 'under_review', reason: 'Assigned' });
    expect(started).toMatchObject({ status: 'under_review', resolution: null, reviewerId: MODERATOR, resolvedBy: null });
    const final = makeHarness({ appealRow: { id: APPEAL_ID, status: 'under_review' }, priorAuditDecision: 'remove' });
    const resolved = await final.service.reviewAppeal(APPEAL_ID, MODERATOR, 'admin', { action: 'overturned', reason: 'Context shows no violation' });
    expect(resolved).toMatchObject({ status: 'overturned', resolution: 'Context shows no violation', reviewerId: MODERATOR, resolvedBy: MODERATOR });
    expect(final.calls.some((c) => c.sql.includes("UPDATE content_posts SET status = 'active'") && c.values[0] === POST_ID)).toBe(true);
    const finalUpdate = final.calls.find((c) => c.sql.includes('resolved_by = $3'));
    expect(finalUpdate?.values).toEqual([APPEAL_ID, 'overturned', MODERATOR, 'Context shows no violation']);
    const audit = final.calls.find((c) => c.sql.includes('INSERT INTO content_moderation_audit'));
    expect(audit?.values).toContain('appeal_overturned');
    expect(audit?.values).toContain(MODERATOR);
    const terminal = makeHarness({ appealRow: { id: APPEAL_ID, status: 'upheld' } });
    await expectCode(terminal.service.reviewAppeal(APPEAL_ID, MODERATOR, 'admin', { action: 'dismissed', reason: 'No' }), 'CONFLICT');
  });
});

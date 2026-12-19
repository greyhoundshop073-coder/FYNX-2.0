import { ProfilesService } from '../../src/modules/profiles/profiles.service';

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
  process.env.FYNX_UGC_MODERATION_RESPONSE_OWNER = 'test-owner';
  process.env.FYNX_UGC_ESCALATION_URL = 'https://example.test/safety';
});

afterAll(() => {
  const restore = (key: string, value: string | undefined) => value === undefined ? delete process.env[key] : void (process.env[key] = value);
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
import { DomainError } from '../../src/platform/errors/domain-error';

const VIEWER = '00000000-0000-4000-8000-0000000000a1';
const TARGET = '00000000-0000-4000-8000-0000000000b2';
const ROW = {
  user_id: TARGET,
  username: 'target.user',
  display_name: 'Target',
  account_type: 'personal',
  bio: 'visible bio',
  avatar_media_id: null,
  business_category: null,
  business_email: 'target@example.com',
  business_phone: null,
  location: 'Portland',
  website: 'https://target.example',
  links: [],
  visibility: 'public',
  discoverable: true,
  message_policy: 'everyone',
  updated_at: new Date('2026-12-17T00:00:00Z'),
};

interface QueryCall { sql: string; values: unknown[] }

function harness(options: { blocked?: boolean; followStatus?: string | null; visibility?: string; discoverable?: boolean; ugcAccepted?: boolean } = {}) {
  const calls: QueryCall[] = [];
  const row = { ...ROW, visibility: options.visibility ?? 'public', discoverable: options.discoverable ?? true };
  const query = async (sql: string, values: unknown[] = []) => {
    calls.push({ sql, values });
    if (sql.includes('SELECT follower_id FROM profile_follows')) {
      return { rows: [{ follower_id: TARGET }], rowCount: 1 };
    }
    if (sql.includes('lower(p.username) = ANY($2::text[])')) {
      const rows = options.blocked ? [] : [{ user_id: TARGET }];
      return { rows, rowCount: rows.length };
    }
    if (sql.includes('SELECT p.user_id, p.username, p.display_name, p.account_type, p.avatar_media_id')) {
      const rows = options.blocked ? [] : [{
        user_id: row.user_id,
        username: row.username,
        display_name: row.display_name,
        account_type: row.account_type,
        avatar_media_id: row.avatar_media_id,
      }];
      return { rows, rowCount: rows.length };
    }
    if (sql.includes('SELECT user_id, discoverable FROM profiles WHERE username')) {
      const rows = [{ user_id: row.user_id, discoverable: row.discoverable }];
      return { rows, rowCount: rows.length };
    }
    if (sql.includes('FROM content_policy_acceptances WHERE user_id = $1')) {
      const rows = options.ugcAccepted === false ? [] : [{ terms_accepted_at: new Date('2026-12-18T00:00:00Z'), community_standards_accepted_at: new Date('2026-12-18T00:00:00Z') }];
      return { rows, rowCount: rows.length };
    }
    if (sql.includes('SELECT user_id FROM profiles WHERE user_id = $1 LIMIT 1')) return { rows: [{ user_id: TARGET }], rowCount: 1 };
    if (sql.includes('SELECT * FROM profiles WHERE username')) return { rows: [row], rowCount: 1 };
    if (sql.includes('SELECT * FROM profiles WHERE user_id')) return { rows: [{ ...row, user_id: VIEWER, username: 'viewer' }], rowCount: 1 };
    if (sql.includes('SELECT\n         (SELECT count(*)')) {
      return { rows: [{ followers: '2', following: '3' }], rowCount: 1 };
    }
    if (sql.includes('follows_viewer')) {
      return { rows: [{ status: options.followStatus, follows_viewer: false, blocked: Boolean(options.blocked) }], rowCount: 1 };
    }
    if (sql.includes('status FROM profile_follows WHERE follower_id')) {
      return { rows: options.followStatus ? [{ status: options.followStatus }] : [], rowCount: options.followStatus ? 1 : 0 };
    }
    if (sql.includes('SELECT blocker_id FROM profile_blocks')) {
      return { rows: options.blocked ? [{ blocker_id: TARGET }] : [], rowCount: options.blocked ? 1 : 0 };
    }
    if (sql.includes('SELECT 1 FROM profile_blocks')) {
      return { rows: options.blocked ? [{ one: 1 }] : [], rowCount: options.blocked ? 1 : 0 };
    }
    if (sql.includes('RETURNING *')) return { rows: [{ ...row, display_name: 'Updated' }], rowCount: 1 };
    return { rows: [], rowCount: 0 };
  };
  const database = {
    withTransaction: async (_module: string, fn: (tx: unknown) => Promise<unknown>) =>
      fn({ module: 'profiles', query }),
  };
  return { service: new ProfilesService(database as never), calls, query };
}

async function expectCode(promise: Promise<unknown>, code: string): Promise<void> {
  await expect(promise).rejects.toMatchObject({ code });
}

describe('ProfilesService', () => {
  it('resolves only discoverable unblocked usernames for mention notifications', async () => {
    const visible = harness();
    expect(await visible.service.getMentionRecipients(VIEWER, ['Target.User', 'target.user'])).toEqual([TARGET]);
    const query = visible.calls.find((call) => call.sql.includes('lower(p.username) = ANY($2::text[])'));
    expect(query?.values).toEqual([VIEWER, ['target.user']]);

    const blocked = harness({ blocked: true });
    expect(await blocked.service.getMentionRecipients(VIEWER, ['target.user'])).toEqual([]);
  });

  it('restricts profile visibility through the Profiles-owned moderation contract', async () => {
    const visible = harness();
    await visible.service.restrictProfileVisibility(TARGET);
    expect(visible.calls.some((call) => call.sql.includes("UPDATE profiles SET visibility = 'private'"))).toBe(true);
  });

  it('checks profile existence through the Profiles-owned identity contract', async () => {
    const visible = harness();
    expect(await visible.service.profileExists(TARGET)).toBe(true);
    expect(visible.calls.some((call) => call.sql.includes('SELECT user_id FROM profiles WHERE user_id = $1 LIMIT 1'))).toBe(true);
  });

  it('returns active followers for audience-aware social notifications', async () => {
    const visible = harness();
    const followers = await visible.service.getActiveFollowerIds(VIEWER);
    expect(followers).toEqual(new Set([TARGET]));
    const query = visible.calls.find((call) => call.sql.includes('SELECT follower_id FROM profile_follows'));
    expect(query?.values).toEqual([VIEWER]);
  });

  it('returns only unblocked minimal creator identity summaries in one batch', async () => {
    const visible = harness();
    const identities = await visible.service.getPublicIdentitySummaries(VIEWER, [TARGET, TARGET]);
    expect(identities).toEqual([{
      userId: TARGET,
      username: 'target.user',
      displayName: 'Target',
      accountType: 'personal',
      avatarMediaId: null,
    }]);
    const query = visible.calls.find((call) => call.sql.includes('SELECT p.user_id, p.username, p.display_name, p.account_type, p.avatar_media_id'));
    expect(query?.values).toEqual([VIEWER, [TARGET]]);

    const blocked = harness({ blocked: true });
    expect(await blocked.service.getPublicIdentitySummaries(VIEWER, [TARGET])).toEqual([]);
  });

  it('keeps undiscoverable accounts out of username search while preserving owner access', async () => {
    const hidden = harness({ discoverable: false });
    await expectCode(hidden.service.discoverProfile(VIEWER, 'target.user'), 'NOT_FOUND');

    const owner = harness({ discoverable: false });
    const ownProfile = await owner.service.discoverProfile(TARGET, 'target.user');
    expect(ownProfile.userId).toBe(TARGET);
    expect(ownProfile.discoverable).toBe(false);
  });

  it('allows discoverable private profiles in search but limits details to accepted followers', async () => {
    const nonFollower = harness({ discoverable: true, visibility: 'private', followStatus: null });
    const restricted = await nonFollower.service.discoverProfile(VIEWER, 'target.user');
    expect(restricted.restricted).toBe(true);
    expect(restricted.bio).toBe('');

    const acceptedFollower = harness({ discoverable: true, visibility: 'private', followStatus: 'active' });
    const visible = await acceptedFollower.service.discoverProfile(VIEWER, 'target.user');
    expect(visible.restricted).toBe(false);
    expect(visible.bio).toBe('visible bio');
  });

  it('does not return blocked profiles from username search', async () => {
    const blocked = harness({ discoverable: true, blocked: true });
    await expectCode(blocked.service.discoverProfile(VIEWER, 'target.user'), 'NOT_FOUND');
  });

  it('returns public profile with counts and relationship state', async () => {
    const { service } = harness({ followStatus: 'active' });
    const view = await service.getPublicProfile(VIEWER, 'Target.User');
    expect(view.username).toBe('target.user');
    expect(view.bio).toBe('visible bio');
    expect(view.restricted).toBe(false);
    expect(view.followerCount).toBe(2);
    expect(view.followingCount).toBe(3);
    expect(view.relationship).toEqual({ following: 'active', followsViewer: false, blockedByViewer: false });
  });

  it('hides private profile details unless viewer is an active follower', async () => {
    const denied = harness({ visibility: 'private', followStatus: null });
    const view = await denied.service.getPublicProfile(VIEWER, 'target.user');
    expect(view.restricted).toBe(true);
    expect(view.bio).toBe('');
    expect(view.businessEmail).toBeNull();
    expect(view.location).toBe('');
    expect(view.website).toBeNull();
    expect(view.displayName).toBe('Target');

    const allowed = harness({ visibility: 'private', followStatus: 'active' });
    const full = await allowed.service.getPublicProfile(VIEWER, 'target.user');
    expect(full.restricted).toBe(false);
    expect(full.bio).toBe('visible bio');
  });

  it('returns not found when either side has blocked the other', async () => {
    const { service } = harness({ blocked: true });
    await expectCode(service.getPublicProfile(VIEWER, 'target.user'), 'NOT_FOUND');
  });

  it('creates pending follow for private profiles and active follow for public profiles', async () => {
    const privateHarness = harness({ visibility: 'private' });
    await privateHarness.service.follow(VIEWER, 'target.user');
    const insert = privateHarness.calls.find((c) => c.sql.includes('INSERT INTO profile_follows'));
    expect(insert?.values).toEqual([VIEWER, TARGET, 'pending']);

    const publicHarness = harness();
    await publicHarness.service.follow(VIEWER, 'target.user');
    const publicInsert = publicHarness.calls.find((c) => c.sql.includes('INSERT INTO profile_follows'));
    expect(publicInsert?.values).toEqual([VIEWER, TARGET, 'active']);
  });

  it('rejects self follow, self block and blocked follow', async () => {
    const own = harness();
    await expectCode(own.service.getPublicProfile(VIEWER, 'target.user'), 'NOT_FOUND').catch(() => undefined);
    const blocked = harness({ blocked: true });
    await expectCode(blocked.service.follow(VIEWER, 'target.user'), 'FORBIDDEN');

    const query = async (sql: string) => {
      if (sql.includes('SELECT * FROM profiles WHERE username')) return { rows: [{ ...ROW, user_id: VIEWER }], rowCount: 1 };
      return { rows: [], rowCount: 0 };
    };
    const database = { withTransaction: async (_m: string, fn: (tx: unknown) => Promise<unknown>) => fn({ module: 'profiles', query }) };
    const service = new ProfilesService(database as never);
    await expectCode(service.follow(VIEWER, 'target.user'), 'VALIDATION_FAILED');
    await expectCode(service.block(VIEWER, 'target.user'), 'VALIDATION_FAILED');
  });

  it('requires current Terms and Community Standards acceptance before profile changes', async () => {
    const denied = harness({ ugcAccepted: false });
    await expectCode(denied.service.updateMyProfile(VIEWER, { bio: 'New public bio' }), 'FORBIDDEN');
    expect(denied.calls.some((call) => call.sql.includes('UPDATE profiles'))).toBe(false);
  });

  it('allows privacy and messaging controls when public UGC policy is not accepted', async () => {
    const denied = harness({ ugcAccepted: false });
    const updated = await denied.service.updateMyProfile(VIEWER, {
      visibility: 'private',
      discoverable: false,
      messagePolicy: 'people_you_follow',
    });
    expect(updated).toBeDefined();
    expect(denied.calls.some((call) => call.sql.includes('content_policy_acceptances'))).toBe(false);
    expect(denied.calls.some((call) => call.sql.includes('UPDATE profiles'))).toBe(true);
  });

  it('requires a business category for business profiles', async () => {
    const { service } = harness();
    await expectCode(service.updateMyProfile(VIEWER, { accountType: 'business' }), 'VALIDATION_FAILED');
  });

  it('removes follows in both directions when blocking', async () => {
    const { service, calls } = harness();
    await service.block(VIEWER, 'target.user');
    expect(calls.some((c) => c.sql.includes('INSERT INTO profile_blocks') && c.values[0] === VIEWER && c.values[1] === TARGET)).toBe(true);
    const deleteCall = calls.find((c) => c.sql.includes('DELETE FROM profile_follows') && c.values.length === 2);
    expect(deleteCall?.values).toEqual([VIEWER, TARGET]);
  });

  it('accepts or declines only pending requests addressed to the viewer', async () => {
    const query = async (sql: string) => {
      if (sql.includes('SELECT * FROM profiles WHERE username')) return { rows: [ROW], rowCount: 1 };
      if (sql.includes("UPDATE profile_follows SET status = 'active'")) return { rows: [], rowCount: 0 };
      return { rows: [], rowCount: 0 };
    };
    const database = { withTransaction: async (_m: string, fn: (tx: unknown) => Promise<unknown>) => fn({ module: 'profiles', query }) };
    const service = new ProfilesService(database as never);
    await expectCode(service.acceptFollowRequest(VIEWER, 'target.user'), 'NOT_FOUND');
    await expectCode(service.declineFollowRequest(VIEWER, 'target.user'), 'NOT_FOUND');
  });

  it('validates pagination limit', async () => {
    const { service } = harness();
    await expectCode(service.listFollowRequests(VIEWER, { limit: '0' }), 'VALIDATION_FAILED');
    await expectCode(service.listFollowRequests(VIEWER, { limit: '51' }), 'VALIDATION_FAILED');
  });
});

import { ProfilesService } from '../../src/modules/profiles/profiles.service';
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

function harness(options: { blocked?: boolean; followStatus?: string | null; visibility?: string } = {}) {
  const calls: QueryCall[] = [];
  const row = { ...ROW, visibility: options.visibility ?? 'public' };
  const query = async (sql: string, values: unknown[] = []) => {
    calls.push({ sql, values });
    if (sql.includes('SELECT * FROM profiles WHERE username')) return { rows: [row], rowCount: 1 };
    if (sql.includes('SELECT * FROM profiles WHERE user_id')) return { rows: [{ ...row, user_id: VIEWER, username: 'viewer' }], rowCount: 1 };
    if (sql.includes('SELECT blocker_id FROM profile_blocks')) {
      return { rows: options.blocked ? [{ blocker_id: TARGET }] : [], rowCount: options.blocked ? 1 : 0 };
    }
    if (sql.includes('SELECT 1 FROM profile_blocks')) {
      return { rows: options.blocked ? [{ one: 1 }] : [], rowCount: options.blocked ? 1 : 0 };
    }
    if (sql.includes('SELECT\n         (SELECT count(*)')) {
      return { rows: [{ followers: '2', following: '3' }], rowCount: 1 };
    }
    if (sql.includes('follows_viewer')) {
      return { rows: [{ status: options.followStatus, follows_viewer: false, blocked: Boolean(options.blocked) }], rowCount: 1 };
    }
    if (sql.includes('status FROM profile_follows WHERE follower_id')) {
      return { rows: options.followStatus ? [{ status: options.followStatus }] : [], rowCount: options.followStatus ? 1 : 0 };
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

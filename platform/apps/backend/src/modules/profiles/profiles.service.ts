import { Inject, Injectable } from '@nestjs/common';
import { DatabaseService, type TxContext } from '../../platform/database/database.service';
import type { SocialAccess } from '../../platform/contracts/social-access';
import { getUgcPolicyConfiguration } from '../../platform/contracts/ugc-policy';
import { DomainError } from '../../platform/errors/domain-error';
import type { OutboxRecord } from '../../platform/outbox/outbox.service';
import { IDENTITY_ACCOUNT_DELETION_REQUESTED_TOPIC } from '../../platform/events/platform-events';
import {
  defaultUsernameFor,
  normalizeUsername,
  validateProfileUpdate,
  type ValidatedProfileUpdate,
} from './profile-policy';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/iu;
const DEFAULT_PAGE_LIMIT = 20;
const MAX_PAGE_LIMIT = 50;

export interface ProfileView {
  readonly userId: string;
  readonly username: string;
  readonly displayName: string;
  readonly accountType: string;
  readonly bio: string;
  readonly avatarMediaId: string | null;
  readonly businessCategory: string | null;
  readonly businessEmail: string | null;
  readonly businessPhone: string | null;
  readonly location: string;
  readonly website: string | null;
  readonly links: readonly { readonly label: string; readonly url: string }[];
  readonly visibility: string;
  readonly discoverable: boolean;
  readonly messagePolicy: string;
  readonly followerCount: number;
  readonly followingCount: number;
  readonly relationship: {
    readonly following: 'active' | 'pending' | null;
    readonly followsViewer: boolean;
    readonly blockedByViewer: boolean;
  };
  readonly restricted: boolean;
  readonly updatedAt: string;
}

interface ProfileRow {
  user_id: string;
  username: string;
  display_name: string;
  account_type: string;
  bio: string;
  avatar_media_id: string | null;
  business_category: string | null;
  business_email: string | null;
  business_phone: string | null;
  location: string;
  website: string | null;
  links: unknown;
  visibility: string;
  discoverable: boolean;
  message_policy: string;
  updated_at: Date | string;
}

@Injectable()
export class ProfilesService implements SocialAccess {
  constructor(@Inject(DatabaseService) private readonly database: DatabaseService) {}

  private async ensureOwnProfile(tx: TxContext, userId: string): Promise<ProfileRow> {
    const existing = await tx.query<ProfileRow>('SELECT * FROM profiles WHERE user_id = $1', [userId]);
    if (existing.rows[0] !== undefined) return existing.rows[0];
    await tx.query(
      `INSERT INTO profiles (user_id, username, display_name)
       VALUES ($1, $2, $3)
       ON CONFLICT (user_id) DO NOTHING`,
      [userId, defaultUsernameFor(userId), 'FYNX Member'],
    );
    const created = await tx.query<ProfileRow>('SELECT * FROM profiles WHERE user_id = $1', [userId]);
    if (created.rows[0] === undefined) throw new DomainError('INTERNAL', 'Profile could not be prepared.');
    return created.rows[0];
  }

  async getMyProfile(userId: string, tx?: TxContext): Promise<ProfileView> {
    if (tx !== undefined) return this.buildView(tx, userId, userId, await this.ensureOwnProfile(tx, userId));
    return this.database.withTransaction('profiles', async (active) =>
      this.buildView(active, userId, userId, await this.ensureOwnProfile(active, userId)));
  }

  private async assertProfilePolicyAccepted(tx: TxContext, userId: string): Promise<void> {
    const config = getUgcPolicyConfiguration();
    if (!config.enabled) {
      throw new DomainError('SERVICE_UNAVAILABLE', 'Profile publishing is disabled until approved policies and moderation response controls are configured.');
    }
    const acceptance = await tx.query<{ terms_accepted_at: Date | string; community_standards_accepted_at: Date | string }>(
      'SELECT terms_accepted_at, community_standards_accepted_at FROM content_policy_acceptances WHERE user_id = $1 AND policy_version = $2',
      [userId, config.policyVersion],
    );
    const row = acceptance.rows[0];
    if (!row?.terms_accepted_at || !row.community_standards_accepted_at) {
      throw new DomainError('FORBIDDEN', 'Accept the current Terms of Use and Community Standards before publishing profile information.', {
        policyVersion: config.policyVersion,
        requiredAction: 'accept_ugc_policy',
      });
    }
  }

  async updateMyProfile(userId: string, body: unknown, tx?: TxContext): Promise<ProfileView> {
    const patch = validateProfileUpdate(body);
    const run = async (active: TxContext) => {
      // Privacy and contact-preference controls must remain available even
      // when public UGC publishing is disabled or the user has not accepted
      // the current publishing policy. Public-facing profile changes remain
      // gated by the current Terms and Community Standards acceptance.
      const changesPublicProfile = Object.keys(patch).some(
        (key) => key !== 'visibility' && key !== 'discoverable' && key !== 'messagePolicy',
      );
      if (changesPublicProfile) await this.assertProfilePolicyAccepted(active, userId);
      const current = await this.ensureOwnProfile(active, userId);
      const accountType = patch.accountType ?? current.account_type;
      const category = 'businessCategory' in patch ? patch.businessCategory : current.business_category;
      if (accountType === 'business' && (category === null || category === undefined || category.trim() === '')) {
        throw new DomainError('VALIDATION_FAILED', 'Business profiles need a business category.');
      }
      const merged = await active.query<ProfileRow>(
        `UPDATE profiles
            SET username = COALESCE($2, username),
                display_name = COALESCE($3, display_name),
                account_type = COALESCE($4, account_type),
                bio = COALESCE($5, bio),
                avatar_media_id = CASE WHEN $6::boolean THEN $7::uuid ELSE avatar_media_id END,
                business_category = CASE WHEN $8::boolean THEN $9::text ELSE business_category END,
                business_email = CASE WHEN $10::boolean THEN $11::text ELSE business_email END,
                business_phone = CASE WHEN $12::boolean THEN $13::text ELSE business_phone END,
                location = COALESCE($14, location),
                website = CASE WHEN $15::boolean THEN $16::text ELSE website END,
                links = COALESCE($17::jsonb, links),
                visibility = COALESCE($18, visibility),
                discoverable = COALESCE($19, discoverable),
                message_policy = COALESCE($20, message_policy),
                updated_at = now()
          WHERE user_id = $1
          RETURNING *`,
        [
          userId,
          patch.username ?? null,
          patch.displayName ?? null,
          patch.accountType ?? null,
          patch.bio ?? null,
          'avatarMediaId' in patch, patch.avatarMediaId ?? null,
          'businessCategory' in patch, patch.businessCategory ?? null,
          'businessEmail' in patch, patch.businessEmail ?? null,
          'businessPhone' in patch, patch.businessPhone ?? null,
          patch.location ?? null,
          'website' in patch, patch.website ?? null,
          patch.links === undefined ? null : JSON.stringify(patch.links),
          patch.visibility ?? null,
          patch.discoverable ?? null,
          patch.messagePolicy ?? null,
        ],
      );
      const row = merged.rows[0];
      if (row === undefined) throw new DomainError('NOT_FOUND', 'Profile not found.');
      return this.buildView(active, userId, userId, row);
    };
    if (patch.username !== undefined) {
      try {
        return tx === undefined ? await this.database.withTransaction('profiles', run) : await run(tx);
      } catch (error) {
        if (isUniqueViolation(error)) throw new DomainError('CONFLICT', 'That username is already taken.');
        throw error;
      }
    }
    return tx === undefined ? this.database.withTransaction('profiles', run) : run(tx);
  }

  /** Username search is distinct from direct profile access: undiscoverable accounts never appear in search. */
  async discoverProfile(viewerId: string, rawUsername: string, tx?: TxContext): Promise<ProfileView> {
    const username = normalizeUsername(rawUsername);
    const run = async (active: TxContext) => {
      const result = await active.query<Pick<ProfileRow, 'user_id' | 'discoverable'>>(
        'SELECT user_id, discoverable FROM profiles WHERE username = $1',
        [username],
      );
      const row = result.rows[0];
      if (row === undefined || (!row.discoverable && row.user_id !== viewerId)) {
        throw new DomainError('NOT_FOUND', 'Profile not found.');
      }
      return this.getPublicProfile(viewerId, username, active);
    };
    return tx === undefined ? this.database.withTransaction('profiles', run) : run(tx);
  }

  async getPublicProfile(viewerId: string, rawUsername: string, tx?: TxContext): Promise<ProfileView> {
    const username = normalizeUsername(rawUsername);
    const run = async (active: TxContext) => {
      const target = await active.query<ProfileRow>('SELECT * FROM profiles WHERE username = $1', [username]);
      const row = target.rows[0];
      if (row === undefined) throw new DomainError('NOT_FOUND', 'Profile not found.');
      if (row.user_id === viewerId) return this.buildView(active, viewerId, row.user_id, row);
      const blocked = await active.query<{ blocker_id: string }>(
        `SELECT blocker_id FROM profile_blocks
          WHERE (blocker_id = $1 AND blocked_id = $2) OR (blocker_id = $2 AND blocked_id = $1)
          LIMIT 1`,
        [viewerId, row.user_id],
      );
      if ((blocked.rowCount ?? 0) > 0) throw new DomainError('NOT_FOUND', 'Profile not found.');
      const relationship = await active.query<{ status: string }>(
        'SELECT status FROM profile_follows WHERE follower_id = $1 AND following_id = $2',
        [viewerId, row.user_id],
      );
      const isActiveFollower = relationship.rows[0]?.status === 'active';
      const restricted = row.visibility === 'private' && !isActiveFollower;
      return this.buildView(active, viewerId, row.user_id, row, restricted);
    };
    return tx === undefined ? this.database.withTransaction('profiles', run) : run(tx);
  }

  async follow(viewerId: string, rawUsername: string, tx?: TxContext): Promise<ProfileView> {
    const username = normalizeUsername(rawUsername);
    const run = async (active: TxContext) => {
      const target = await this.requireTarget(active, username);
      if (target.user_id === viewerId) throw new DomainError('VALIDATION_FAILED', 'You cannot follow your own profile.');
      await this.requireNotBlocked(active, viewerId, target.user_id);
      const existing = await active.query<{ status: string }>(
        'SELECT status FROM profile_follows WHERE follower_id = $1 AND following_id = $2',
        [viewerId, target.user_id],
      );
      const status = target.visibility === 'private' ? 'pending' : 'active';
      if (existing.rows[0] === undefined) {
        await active.query(
          `INSERT INTO profile_follows (follower_id, following_id, status, accepted_at)
           VALUES ($1, $2, $3::varchar, CASE WHEN $3::varchar = 'active' THEN now() ELSE NULL END)`,
          [viewerId, target.user_id, status],
        );
      } else if (existing.rows[0].status === 'pending' && status === 'active') {
        await active.query(
          `UPDATE profile_follows SET status = 'active', accepted_at = now()
            WHERE follower_id = $1 AND following_id = $2`,
          [viewerId, target.user_id],
        );
      }
      return this.buildView(active, viewerId, target.user_id, target);
    };
    return tx === undefined ? this.database.withTransaction('profiles', run) : run(tx);
  }

  async unfollow(viewerId: string, rawUsername: string, tx?: TxContext): Promise<ProfileView> {
    const username = normalizeUsername(rawUsername);
    const run = async (active: TxContext) => {
      const target = await this.requireTarget(active, username);
      await active.query('DELETE FROM profile_follows WHERE follower_id = $1 AND following_id = $2', [viewerId, target.user_id]);
      return this.buildView(active, viewerId, target.user_id, target);
    };
    return tx === undefined ? this.database.withTransaction('profiles', run) : run(tx);
  }

  async listFollowRequests(userId: string, query: Record<string, unknown> = {}): Promise<readonly ProfileSummary[]> {
    const limit = pageLimit(query.limit);
    return this.database.withTransaction('profiles', async (tx) => {
      const result = await tx.query<ProfileSummaryRow>(
        `SELECT p.user_id, p.username, p.display_name, p.account_type, p.avatar_media_id, p.bio, f.created_at
           FROM profile_follows f
           JOIN profiles p ON p.user_id = f.follower_id
          WHERE f.following_id = $1 AND f.status = 'pending'
          ORDER BY f.created_at DESC, p.username ASC
          LIMIT $2`,
        [userId, limit],
      );
      return result.rows.map(toSummary);
    });
  }

  async acceptFollowRequest(viewerId: string, rawRequester: string, tx?: TxContext): Promise<void> {
    const username = normalizeUsername(rawRequester);
    const run = async (active: TxContext) => {
      const target = await this.requireTarget(active, username);
      const updated = await active.query(
        `UPDATE profile_follows SET status = 'active', accepted_at = now()
          WHERE follower_id = $1 AND following_id = $2 AND status = 'pending'`,
        [target.user_id, viewerId],
      );
      if ((updated.rowCount ?? 0) === 0) throw new DomainError('NOT_FOUND', 'Follow request not found.');
    };
    return tx === undefined ? this.database.withTransaction('profiles', run) : run(tx);
  }

  async declineFollowRequest(viewerId: string, rawRequester: string, tx?: TxContext): Promise<void> {
    const username = normalizeUsername(rawRequester);
    const run = async (active: TxContext) => {
      const target = await this.requireTarget(active, username);
      const deleted = await active.query(
        `DELETE FROM profile_follows
          WHERE follower_id = $1 AND following_id = $2 AND status = 'pending'`,
        [target.user_id, viewerId],
      );
      if ((deleted.rowCount ?? 0) === 0) throw new DomainError('NOT_FOUND', 'Follow request not found.');
    };
    return tx === undefined ? this.database.withTransaction('profiles', run) : run(tx);
  }

  async removeFollower(viewerId: string, rawFollower: string, tx?: TxContext): Promise<void> {
    const username = normalizeUsername(rawFollower);
    const run = async (active: TxContext) => {
      const target = await this.requireTarget(active, username);
      await active.query('DELETE FROM profile_follows WHERE follower_id = $1 AND following_id = $2', [target.user_id, viewerId]);
    };
    return tx === undefined ? this.database.withTransaction('profiles', run) : run(tx);
  }

  async block(viewerId: string, rawUsername: string, tx?: TxContext): Promise<void> {
    const username = normalizeUsername(rawUsername);
    const run = async (active: TxContext) => {
      const target = await this.requireTarget(active, username);
      if (target.user_id === viewerId) throw new DomainError('VALIDATION_FAILED', 'You cannot block your own profile.');
      await active.query(
        `INSERT INTO profile_blocks (blocker_id, blocked_id) VALUES ($1, $2)
         ON CONFLICT (blocker_id, blocked_id) DO NOTHING`,
        [viewerId, target.user_id],
      );
      await active.query(
        `DELETE FROM profile_follows
          WHERE (follower_id = $1 AND following_id = $2) OR (follower_id = $2 AND following_id = $1)`,
        [viewerId, target.user_id],
      );
    };
    return tx === undefined ? this.database.withTransaction('profiles', run) : run(tx);
  }

  async unblock(viewerId: string, rawUsername: string, tx?: TxContext): Promise<void> {
    const username = normalizeUsername(rawUsername);
    const run = async (active: TxContext) => {
      const target = await this.requireTarget(active, username);
      await active.query('DELETE FROM profile_blocks WHERE blocker_id = $1 AND blocked_id = $2', [viewerId, target.user_id]);
    };
    return tx === undefined ? this.database.withTransaction('profiles', run) : run(tx);
  }

  async listFollowers(viewerId: string, rawUsername: string, query: Record<string, unknown> = {}): Promise<readonly ProfileSummary[]> {
    return this.listConnections(viewerId, rawUsername, 'followers', query);
  }

  async listFollowing(viewerId: string, rawUsername: string, query: Record<string, unknown> = {}): Promise<readonly ProfileSummary[]> {
    return this.listConnections(viewerId, rawUsername, 'following', query);
  }

  /** P3-001 deletion consumer: remove profile and all social graph rows for the user. */
  async consumeAccountDeletionEvent(event: OutboxRecord): Promise<void> {
    if (event.topic !== IDENTITY_ACCOUNT_DELETION_REQUESTED_TOPIC) {
      throw new DomainError('VALIDATION_FAILED', 'Unsupported account deletion event topic.');
    }
    const userId = event.payload.userId;
    if (typeof userId !== 'string' || !UUID.test(userId)) {
      throw new DomainError('VALIDATION_FAILED', 'The account deletion event is invalid.');
    }
    await this.database.withTransaction('profiles', async (tx) => {
      await tx.query('DELETE FROM profile_follows WHERE follower_id = $1 OR following_id = $1', [userId]);
      await tx.query('DELETE FROM profile_blocks WHERE blocker_id = $1 OR blocked_id = $1', [userId]);
      await tx.query('DELETE FROM profiles WHERE user_id = $1', [userId]);
    });
  }

  private async listConnections(
    viewerId: string,
    rawUsername: string,
    direction: 'followers' | 'following',
    query: Record<string, unknown>,
  ): Promise<readonly ProfileSummary[]> {
    const username = normalizeUsername(rawUsername);
    const limit = pageLimit(query.limit);
    return this.database.withTransaction('profiles', async (tx) => {
      const target = await this.requireTarget(tx, username);
      if (target.user_id !== viewerId) {
        const blocked = await tx.query(
          `SELECT 1 FROM profile_blocks
            WHERE (blocker_id = $1 AND blocked_id = $2) OR (blocker_id = $2 AND blocked_id = $1) LIMIT 1`,
          [viewerId, target.user_id],
        );
        if ((blocked.rowCount ?? 0) > 0) throw new DomainError('NOT_FOUND', 'Profile not found.');
        if (target.visibility === 'private') {
          const active = await tx.query(
            `SELECT 1 FROM profile_follows WHERE follower_id = $1 AND following_id = $2 AND status = 'active'`,
            [viewerId, target.user_id],
          );
          if ((active.rowCount ?? 0) === 0) throw new DomainError('FORBIDDEN', 'This profile is private.');
        }
      }
      const sql = direction === 'followers'
        ? `SELECT p.user_id, p.username, p.display_name, p.account_type, p.avatar_media_id, p.bio, f.created_at
             FROM profile_follows f JOIN profiles p ON p.user_id = f.follower_id
            WHERE f.following_id = $1 AND f.status = 'active'
            ORDER BY f.created_at DESC, p.username ASC LIMIT $2`
        : `SELECT p.user_id, p.username, p.display_name, p.account_type, p.avatar_media_id, p.bio, f.created_at
             FROM profile_follows f JOIN profiles p ON p.user_id = f.following_id
            WHERE f.follower_id = $1 AND f.status = 'active'
            ORDER BY f.created_at DESC, p.username ASC LIMIT $2`;
      const rows = await tx.query<ProfileSummaryRow>(sql, [target.user_id, limit]);
      return rows.rows.map(toSummary);
    });
  }

  private async requireTarget(tx: TxContext, username: string): Promise<ProfileRow> {
    const result = await tx.query<ProfileRow>('SELECT * FROM profiles WHERE username = $1', [username]);
    const row = result.rows[0];
    if (row === undefined) throw new DomainError('NOT_FOUND', 'Profile not found.');
    return row;
  }

  private async requireNotBlocked(tx: TxContext, viewerId: string, targetId: string): Promise<void> {
    const blocked = await tx.query(
      `SELECT 1 FROM profile_blocks
        WHERE (blocker_id = $1 AND blocked_id = $2) OR (blocker_id = $2 AND blocked_id = $1) LIMIT 1`,
      [viewerId, targetId],
    );
    if ((blocked.rowCount ?? 0) > 0) throw new DomainError('FORBIDDEN', 'This profile is unavailable.');
  }

  private async buildView(tx: TxContext, viewerId: string, targetId: string, row: ProfileRow, restrictedOverride?: boolean): Promise<ProfileView> {
    const counts = await tx.query<{ followers: string; following: string }>(
      `SELECT
         (SELECT count(*)::text FROM profile_follows WHERE following_id = $1 AND status = 'active') AS followers,
         (SELECT count(*)::text FROM profile_follows WHERE follower_id = $1 AND status = 'active') AS following`,
      [targetId],
    );
    const relationship = await tx.query<{ status: string; follows_viewer: boolean; blocked: boolean }>(
      `SELECT
         (SELECT status FROM profile_follows WHERE follower_id = $1 AND following_id = $2) AS status,
         EXISTS (SELECT 1 FROM profile_follows WHERE follower_id = $2 AND following_id = $1 AND status = 'active') AS follows_viewer,
         EXISTS (SELECT 1 FROM profile_blocks WHERE blocker_id = $1 AND blocked_id = $2) AS blocked`,
      [viewerId, targetId],
    );
    const rel = relationship.rows[0];
    const restricted = restrictedOverride ?? (row.visibility === 'private' && rel?.status !== 'active' && viewerId !== targetId);
    const links = parseLinks(row.links);
    return {
      userId: row.user_id,
      username: row.username,
      displayName: row.display_name,
      accountType: row.account_type,
      bio: restricted ? '' : row.bio,
      avatarMediaId: row.avatar_media_id,
      businessCategory: row.account_type === 'business' ? row.business_category : null,
      businessEmail: restricted ? null : row.business_email,
      businessPhone: restricted ? null : row.business_phone,
      location: restricted ? '' : row.location,
      website: restricted ? null : row.website,
      links: restricted ? [] : links,
      visibility: row.visibility,
      discoverable: row.discoverable,
      messagePolicy: row.message_policy,
      followerCount: Number(counts.rows[0]?.followers ?? 0),
      followingCount: Number(counts.rows[0]?.following ?? 0),
      relationship: {
        following: rel?.status === 'active' || rel?.status === 'pending' ? rel.status : null,
        followsViewer: Boolean(rel?.follows_viewer),
        blockedByViewer: Boolean(rel?.blocked),
      },
      restricted,
      updatedAt: row.updated_at instanceof Date ? row.updated_at.toISOString() : String(row.updated_at),
    };
  }

  async isBlocked(userA: string, userB: string): Promise<boolean> {
    if (userA === userB) return false;
    return this.database.withTransaction('profiles', async (tx) => {
      const result = await tx.query(
        `SELECT 1 FROM profile_blocks
          WHERE (blocker_id = $1 AND blocked_id = $2) OR (blocker_id = $2 AND blocked_id = $1) LIMIT 1`,
        [userA, userB],
      );
      return (result.rowCount ?? 0) > 0;
    });
  }

  async canReceiveMessageFrom(senderId: string, recipientId: string): Promise<boolean> {
    if (senderId === recipientId || await this.isBlocked(senderId, recipientId)) return false;
    return this.database.withTransaction('profiles', async (tx) => {
      const result = await tx.query<{ message_policy: string; recipient_follows_sender: boolean }>(
        'SELECT message_policy, ' +
          'EXISTS (SELECT 1 FROM profile_follows ' +
          'WHERE follower_id = profiles.user_id AND following_id = $2 AND status = \'active\') ' +
          'AS recipient_follows_sender FROM profiles WHERE user_id = $1 LIMIT 1',
        [recipientId, senderId],
      );
      const policy = result.rows[0];
      if (!policy || policy.message_policy === 'no_one') return false;
      if (policy.message_policy === 'people_you_follow') return policy.recipient_follows_sender;
      return policy.message_policy === 'everyone';
    });
  }

  async isActiveFollower(followerId: string, followingId: string): Promise<boolean> {
    if (followerId === followingId) return false;
    return this.database.withTransaction('profiles', async (tx) => {
      const result = await tx.query(
        `SELECT 1 FROM profile_follows
          WHERE follower_id = $1 AND following_id = $2 AND status = 'active' LIMIT 1`,
        [followerId, followingId],
      );
      return (result.rowCount ?? 0) > 0;
    });
  }

  async getBlockedUserIds(userId: string): Promise<ReadonlySet<string>> {
    return this.database.withTransaction('profiles', async (tx) => {
      const result = await tx.query<{ blocker_id: string; blocked_id: string }>(
        'SELECT blocker_id, blocked_id FROM profile_blocks WHERE blocker_id = $1 OR blocked_id = $1',
        [userId],
      );
      const ids = new Set<string>();
      for (const row of result.rows) {
        ids.add(row.blocker_id === userId ? row.blocked_id : row.blocker_id);
      }
      return ids;
    });
  }

  async restrictProfileVisibility(userId: string): Promise<void> {
    await this.database.withTransaction('profiles', (tx) =>
      tx.query(
        "UPDATE profiles SET visibility = 'private', discoverable = false, updated_at = now() WHERE user_id = $1",
        [userId],
      ),
    );
  }

  async profileExists(userId: string): Promise<boolean> {
    const result = await this.database.withTransaction('profiles', (tx) =>
      tx.query<{ user_id: string }>('SELECT user_id FROM profiles WHERE user_id = $1 LIMIT 1', [userId]),
    );
    return result.rows.length > 0;
  }

  async getActiveFollowerIds(userId: string): Promise<ReadonlySet<string>> {
    return this.database.withTransaction('profiles', async (tx) => {
      const result = await tx.query<{ follower_id: string }>(
        "SELECT follower_id FROM profile_follows WHERE following_id = $1 AND status = 'active'",
        [userId],
      );
      return new Set(result.rows.map((row) => row.follower_id));
    });
  }

  async getActiveFollowingIds(userId: string): Promise<ReadonlySet<string>> {
    return this.database.withTransaction('profiles', async (tx) => {
      const result = await tx.query<{ following_id: string }>(
        "SELECT following_id FROM profile_follows WHERE follower_id = $1 AND status = 'active'",
        [userId],
      );
      return new Set(result.rows.map((row) => row.following_id));
    });
  }

  async getMentionRecipients(viewerId: string, usernames: readonly string[]): Promise<readonly string[]> {
    const normalized = [...new Set(usernames.map((username) => username.trim().toLowerCase()).filter((username) => /^[a-z0-9_.]{3,30}$/.test(username)))];
    if (normalized.length === 0) return [];
    return this.database.withTransaction('profiles', async (tx) => {
      const result = await tx.query<{ user_id: string }>(
        `SELECT p.user_id
           FROM profiles p
          WHERE lower(p.username) = ANY($2::text[])
            AND p.discoverable = true
            AND NOT EXISTS (
              SELECT 1 FROM profile_blocks b
               WHERE (b.blocker_id = $1 AND b.blocked_id = p.user_id)
                  OR (b.blocker_id = p.user_id AND b.blocked_id = $1)
            )
          ORDER BY p.user_id ASC`,
        [viewerId, normalized],
      );
      return result.rows.map((row) => row.user_id);
    });
  }

  async getPublicIdentitySummaries(viewerId: string, userIds: readonly string[]) {
    const ids = [...new Set(userIds.filter((id) => UUID.test(id)))];
    if (ids.length === 0) return [];
    return this.database.withTransaction('profiles', async (tx) => {
      const result = await tx.query<{
        user_id: string;
        username: string;
        display_name: string;
        account_type: string;
        avatar_media_id: string | null;
      }>(
        `SELECT p.user_id, p.username, p.display_name, p.account_type, p.avatar_media_id
           FROM profiles p
          WHERE p.user_id = ANY($2::uuid[])
            AND NOT EXISTS (
              SELECT 1 FROM profile_blocks b
               WHERE (b.blocker_id = $1 AND b.blocked_id = p.user_id)
                  OR (b.blocker_id = p.user_id AND b.blocked_id = $1)
            )
          ORDER BY p.user_id ASC`,
        [viewerId, ids],
      );
      return result.rows.map((row) => ({
        userId: row.user_id,
        username: row.username,
        displayName: row.display_name,
        accountType: row.account_type,
        avatarMediaId: row.avatar_media_id,
      }));
    });
  }
}

interface ProfileSummaryRow {
  user_id: string;
  username: string;
  display_name: string;
  account_type: string;
  avatar_media_id: string | null;
  bio: string;
  created_at: Date | string;
}
export interface ProfileSummary {
  readonly userId: string;
  readonly username: string;
  readonly displayName: string;
  readonly accountType: string;
  readonly avatarMediaId: string | null;
  readonly bio: string;
  readonly requestedAt: string;
}

function toSummary(row: ProfileSummaryRow): ProfileSummary {
  return {
    userId: row.user_id,
    username: row.username,
    displayName: row.display_name,
    accountType: row.account_type,
    avatarMediaId: row.avatar_media_id,
    bio: row.bio,
    requestedAt: row.created_at instanceof Date ? row.created_at.toISOString() : String(row.created_at),
  };
}

function parseLinks(value: unknown): readonly { readonly label: string; readonly url: string }[] {
  const links = typeof value === 'string' ? JSON.parse(value) : value;
  if (!Array.isArray(links)) return [];
  return links.flatMap((item) => {
    if (typeof item !== 'object' || item === null) return [];
    const record = item as Record<string, unknown>;
    return typeof record.label === 'string' && typeof record.url === 'string'
      ? [{ label: record.label, url: record.url }]
      : [];
  });
}

function pageLimit(value: unknown): number {
  if (value === undefined) return DEFAULT_PAGE_LIMIT;
  const parsed = typeof value === 'string' && value.trim() !== '' ? Number(value) : value;
  if (typeof parsed !== 'number' || !Number.isInteger(parsed) || parsed < 1 || parsed > MAX_PAGE_LIMIT) {
    throw new DomainError('VALIDATION_FAILED', 'Limit must be an integer between 1 and 50.');
  }
  return parsed;
}

function isUniqueViolation(error: unknown): boolean {
  return typeof error === 'object' && error !== null && (error as { code?: unknown }).code === '23505';
}

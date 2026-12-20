/** Cross-module privacy contract implemented by the profiles module. */
export const SOCIAL_ACCESS = Symbol('SOCIAL_ACCESS');

export interface SocialIdentitySummary {
  readonly userId: string;
  readonly username: string;
  readonly displayName: string;
  readonly accountType: string;
  readonly avatarMediaId: string | null;
}

export interface SocialAccess {
  /** Return minimal creator identity only when neither account has blocked the other. */
  getPublicIdentitySummaries(viewerId: string, userIds: readonly string[]): Promise<readonly SocialIdentitySummary[]>;
  /** Resolve discoverable, unblocked usernames for server-side post mentions. */
  getMentionRecipients(viewerId: string, usernames: readonly string[]): Promise<readonly string[]>;
  /** Active followers of a profile, used to enforce audience-aware mention delivery. */
  getActiveFollowerIds(userId: string): Promise<ReadonlySet<string>>;
  /** Check profile existence without exposing profile data or bypassing profile ownership. */
  profileExists(userId: string): Promise<boolean>;
  /** Apply a moderator-directed profile visibility restriction inside the Profiles domain. */
  restrictProfileVisibility(userId: string): Promise<void>;
  /** True when either user has blocked the other. */
  isBlocked(userA: string, userB: string): Promise<boolean>;
  /** True only for an accepted follow relationship. */
  isActiveFollower(followerId: string, followingId: string): Promise<boolean>;
  /** Check the recipient profile message policy for a potential sender. */
  canReceiveMessageFrom(senderId: string, recipientId: string): Promise<boolean>;
  /** Users with a block in either direction against this user. */
  getBlockedUserIds(userId: string): Promise<ReadonlySet<string>>;
  /** Users this user actively follows. */
  getActiveFollowingIds(userId: string): Promise<ReadonlySet<string>>;
}

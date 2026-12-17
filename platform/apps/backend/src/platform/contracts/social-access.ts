/** Cross-module privacy contract implemented by the profiles module. */
export const SOCIAL_ACCESS = Symbol('SOCIAL_ACCESS');

export interface SocialAccess {
  /** True when either user has blocked the other. */
  isBlocked(userA: string, userB: string): Promise<boolean>;
  /** True only for an accepted follow relationship. */
  isActiveFollower(followerId: string, followingId: string): Promise<boolean>;
  /** Users with a block in either direction against this user. */
  getBlockedUserIds(userId: string): Promise<ReadonlySet<string>>;
  /** Users this user actively follows. */
  getActiveFollowingIds(userId: string): Promise<ReadonlySet<string>>;
}

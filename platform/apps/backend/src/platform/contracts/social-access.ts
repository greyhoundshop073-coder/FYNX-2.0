/** Cross-module privacy contract implemented by the profiles module. */
export const SOCIAL_ACCESS = Symbol('SOCIAL_ACCESS');

export interface SocialAccess {
  isBlocked(userA: string, userB: string): Promise<boolean>;
  isActiveFollower(followerId: string, followingId: string): Promise<boolean>;
}

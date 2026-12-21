/** Cross-module contract implemented by the media module. */
export const MEDIA_READINESS = Symbol('MEDIA_READINESS');

export interface MediaReadiness {
  /** Throws when any media asset is not ready, owned by the user, or usable for content. */
  assertReadyOwned(ownerId: string, mediaIds: readonly string[], purpose?: string): Promise<void>;
  /** Issue a short-lived private link after Marketplace verifies a public listing/media relationship. */
  createMarketplaceDownloadGrant(assetId: string): Promise<{ readonly url: string; readonly expiresAt: string }>;
}

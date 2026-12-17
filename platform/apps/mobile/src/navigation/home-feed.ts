/** Canonical URL state for the Home feed filter. */
export type HomeFeedMode = 'for-you' | 'following';

/** Reject duplicate/unknown query values instead of guessing a feed. */
export function resolveHomeFeedMode(value: string | string[] | undefined): HomeFeedMode {
  const candidate = Array.isArray(value) ? (value.length === 1 ? value[0] : undefined) : value;
  return candidate === 'following' ? 'following' : 'for-you';
}

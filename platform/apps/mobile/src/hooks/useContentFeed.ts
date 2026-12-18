import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Platform } from 'react-native';
import { IdentityApiError, type IdentityApiOptions } from '../api/identity';
import { listContentFeed, type ContentPost } from '../api/content';
import { identityTokenStore } from '../security/identity-token-store';

export type ContentFeedState =
  | { readonly phase: 'unsupported' }
  | { readonly phase: 'loading' }
  | {
      readonly phase: 'ready';
      readonly items: readonly ContentPost[];
      readonly nextCursor: string | null;
      readonly loadingMore: boolean;
      readonly loadMoreError: string | null;
    }
  | { readonly phase: 'error'; readonly message: string };

export interface ContentFeedHandle {
  readonly state: ContentFeedState;
  readonly refresh: () => Promise<void>;
  readonly loadMore: () => Promise<void>;
}

export interface UseContentFeedOptions extends IdentityApiOptions {
  readonly following?: boolean;
  readonly limit?: number;
}

export function useContentFeed(
  enabled: boolean,
  feedOptions: UseContentFeedOptions = {},
): ContentFeedHandle {
  const { baseUrl, fetchImpl, timeoutMs, following, limit } = feedOptions;
  const native = Platform.OS !== 'web';
  const mounted = useRef(true);
  const loadingMore = useRef(false);
  const requestVersion = useRef(0);
  const [state, setState] = useState<ContentFeedState>(
    native ? (enabled ? { phase: 'loading' } : { phase: 'unsupported' }) : { phase: 'unsupported' },
  );
  const requestOptions = useMemo(() => ({
    ...(baseUrl === undefined ? {} : { baseUrl }),
    ...(fetchImpl === undefined ? {} : { fetchImpl }),
    ...(timeoutMs === undefined ? {} : { timeoutMs }),
    ...(following === undefined ? {} : { following }),
    ...(limit === undefined ? {} : { limit }),
  }), [baseUrl, fetchImpl, timeoutMs, following, limit]);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  const refresh = useCallback(async () => {
    const version = ++requestVersion.current;
    loadingMore.current = false;
    if (!native || !enabled) {
      setState({ phase: 'unsupported' });
      return;
    }
    setState({ phase: 'loading' });
    try {
      const token = await identityTokenStore.read();
      if (token === null) throw new IdentityApiError('UNAUTHENTICATED', 401, 'Please sign in again.');
      const page = await listContentFeed(token, requestOptions);
      if (mounted.current && version === requestVersion.current) {
        setState({
          phase: 'ready',
          items: page.items,
          nextCursor: page.nextCursor,
          loadingMore: false,
          loadMoreError: null,
        });
      }
    } catch (error) {
      if (mounted.current && version === requestVersion.current) {
        setState({
          phase: 'error',
          message: error instanceof Error ? error.message : 'FYNX could not load the feed.',
        });
      }
    }
  }, [native, enabled, requestOptions]);

  const loadMore = useCallback(async () => {
    if (!native || !enabled || loadingMore.current || state.phase !== 'ready' || state.nextCursor === null) return;
    loadingMore.current = true;
    const version = requestVersion.current;
    const cursor = state.nextCursor;
    setState((current) => current.phase === 'ready'
      ? { ...current, loadingMore: true, loadMoreError: null }
      : current);
    try {
      const token = await identityTokenStore.read();
      if (token === null) throw new IdentityApiError('UNAUTHENTICATED', 401, 'Please sign in again.');
      const page = await listContentFeed(token, { ...requestOptions, cursor });
      if (mounted.current && version === requestVersion.current) {
        setState((current) => {
          if (current.phase !== 'ready') return current;
          const existing = new Set(current.items.map((item) => item.id));
          const appended = page.items.filter((item) => !existing.has(item.id));
          return {
            phase: 'ready',
            items: [...current.items, ...appended],
            nextCursor: page.nextCursor,
            loadingMore: false,
            loadMoreError: null,
          };
        });
      }
    } catch (error) {
      if (mounted.current && version === requestVersion.current) {
        setState((current) => current.phase === 'ready'
          ? {
              ...current,
              loadingMore: false,
              loadMoreError: error instanceof Error ? error.message : 'FYNX could not load more posts.',
            }
          : current);
      }
    } finally {
      if (version === requestVersion.current) loadingMore.current = false;
    }
  }, [native, enabled, state, requestOptions]);

  useEffect(() => {
    if (enabled && native) void refresh();
  }, [enabled, native, refresh]);

  return { state, refresh, loadMore };
}

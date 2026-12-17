import { useCallback, useEffect, useRef, useState } from 'react';
import { Platform } from 'react-native';
import { IdentityApiError, type IdentityApiOptions } from '../api/identity';
import { listContentFeed, type ContentPost } from '../api/content';
import { identityTokenStore } from '../security/identity-token-store';

export type ContentFeedState =
  | { readonly phase: 'unsupported' }
  | { readonly phase: 'loading' }
  | { readonly phase: 'ready'; readonly items: readonly ContentPost[] }
  | { readonly phase: 'error'; readonly message: string };

export interface ContentFeedHandle {
  readonly state: ContentFeedState;
  readonly refresh: () => Promise<void>;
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
  const [state, setState] = useState<ContentFeedState>(
    native ? (enabled ? { phase: 'loading' } : { phase: 'unsupported' }) : { phase: 'unsupported' },
  );

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  const refresh = useCallback(async () => {
    if (!native || !enabled) {
      setState({ phase: 'unsupported' });
      return;
    }
    setState({ phase: 'loading' });
    try {
      const token = await identityTokenStore.read();
      if (token === null) throw new IdentityApiError('UNAUTHENTICATED', 401, 'Please sign in again.');
      const page = await listContentFeed(token, {
        ...(baseUrl === undefined ? {} : { baseUrl }),
        ...(fetchImpl === undefined ? {} : { fetchImpl }),
        ...(timeoutMs === undefined ? {} : { timeoutMs }),
        ...(following === undefined ? {} : { following }),
        ...(limit === undefined ? {} : { limit }),
      });
      if (mounted.current) setState({ phase: 'ready', items: page.items });
    } catch (error) {
      if (mounted.current) {
        setState({
          phase: 'error',
          message: error instanceof Error ? error.message : 'FYNX could not load the feed.',
        });
      }
    }
  }, [native, enabled, baseUrl, fetchImpl, timeoutMs, following, limit]);

  useEffect(() => {
    if (enabled && native) void refresh();
  }, [enabled, native, refresh]);

  return { state, refresh };
}

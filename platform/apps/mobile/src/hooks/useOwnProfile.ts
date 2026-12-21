import { useCallback, useEffect, useRef, useState } from 'react';
import { Platform } from 'react-native';
import { IdentityApiError, type IdentityApiOptions } from '../api/identity';
import { getMyProfile, updateMyProfile, type ProfileUpdate, type ProfileView } from '../api/profiles';
import { identityTokenStore } from '../security/identity-token-store';

export type OwnProfileState =
  | { readonly phase: 'unsupported' }
  | { readonly phase: 'loading' }
  | { readonly phase: 'ready'; readonly profile: ProfileView }
  | { readonly phase: 'error'; readonly message: string };

export interface OwnProfileHandle {
  readonly state: OwnProfileState;
  readonly busy: boolean;
  readonly refresh: () => Promise<void>;
  readonly save: (update: ProfileUpdate) => Promise<ProfileView>;
}

export function useOwnProfile(enabled: boolean, options: IdentityApiOptions = {}): OwnProfileHandle {
  const { baseUrl, fetchImpl, timeoutMs } = options;
  const native = Platform.OS !== 'web';
  const mounted = useRef(true);
  const [state, setState] = useState<OwnProfileState>(
    native ? (enabled ? { phase: 'loading' } : { phase: 'unsupported' }) : { phase: 'unsupported' },
  );
  const [busy, setBusy] = useState(false);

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
      const profile = await getMyProfile(token, {
        ...(baseUrl === undefined ? {} : { baseUrl }),
        ...(fetchImpl === undefined ? {} : { fetchImpl }),
        ...(timeoutMs === undefined ? {} : { timeoutMs }),
      });
      if (mounted.current) setState({ phase: 'ready', profile });
    } catch (error) {
      if (mounted.current) {
        setState({
          phase: 'error',
          message: error instanceof Error ? error.message : 'FYNX could not load your profile.',
        });
      }
    }
  }, [native, enabled, baseUrl, fetchImpl, timeoutMs]);

  useEffect(() => {
    if (enabled && native) void refresh();
  }, [enabled, native, refresh]);

  const save = useCallback(async (update: ProfileUpdate): Promise<ProfileView> => {
    if (!native) {
      throw new IdentityApiError('NATIVE_STORAGE_REQUIRED', 0, 'Profile editing is available in the installed FYNX app.');
    }
    setBusy(true);
    try {
      const token = await identityTokenStore.read();
      if (token === null) throw new IdentityApiError('UNAUTHENTICATED', 401, 'Please sign in again.');
      const profile = await updateMyProfile(token, update, {
        ...(baseUrl === undefined ? {} : { baseUrl }),
        ...(fetchImpl === undefined ? {} : { fetchImpl }),
        ...(timeoutMs === undefined ? {} : { timeoutMs }),
      });
      if (mounted.current) setState({ phase: 'ready', profile });
      return profile;
    } finally {
      if (mounted.current) setBusy(false);
    }
  }, [native, baseUrl, fetchImpl, timeoutMs]);

  return { state, busy, refresh, save };
}

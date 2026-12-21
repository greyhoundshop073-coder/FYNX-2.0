import { useCallback, useEffect, useRef, useState } from 'react';
import { Platform } from 'react-native';
import {
  getCurrentIdentity,
  IdentityApiError,
  loginIdentity,
  logoutIdentity,
  listIdentitySessions,
  revokeIdentitySession,
  registerIdentity,
  type IdentityApiOptions,
  type IdentityUser,
  type IdentitySessionRecord,
} from '../api/identity';
import { identitySessionEvents } from '../security/identity-session-events';
import { identityTokenStore } from '../security/identity-token-store';

export type IdentitySessionState =
  | { readonly phase: 'unsupported' }
  | { readonly phase: 'restoring' }
  | { readonly phase: 'signed-out'; readonly message?: string }
  | { readonly phase: 'signed-in'; readonly user: IdentityUser; readonly message?: string };

export interface UseIdentitySessionOptions extends IdentityApiOptions {
  readonly autoRestore?: boolean;
}

export interface IdentitySessionHandle {
  readonly state: IdentitySessionState;
  readonly busy: boolean;
  readonly signIn: (email: string, password: string) => Promise<void>;
  readonly createAccount: (email: string, password: string) => Promise<void>;
  readonly signOut: () => Promise<void>;
  readonly retryRestore: () => Promise<void>;
  readonly listSessions: () => Promise<IdentitySessionRecord[]>;
  readonly revokeSession: (sessionId: string) => Promise<boolean>;
}

/**
 * Keeps the bearer token out of React state. It is read/written only through the
 * OS-protected keychain/keystore adapter. Browser previews intentionally do not
 * persist or send sign-in tokens.
 */
export function useIdentitySession(options: UseIdentitySessionOptions = {}): IdentitySessionHandle {
  const { autoRestore = true, baseUrl, fetchImpl, timeoutMs } = options;
  const apiOptions: IdentityApiOptions = {
    ...(baseUrl === undefined ? {} : { baseUrl }),
    ...(fetchImpl === undefined ? {} : { fetchImpl }),
    ...(timeoutMs === undefined ? {} : { timeoutMs }),
  };
  const native = Platform.OS !== 'web';
  const mounted = useRef(true);
  const [state, setState] = useState<IdentitySessionState>(
    native ? { phase: 'restoring' } : { phase: 'unsupported' },
  );
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  useEffect(() => identitySessionEvents.subscribe((event) => {
    if (!mounted.current) return;
    setBusy(false);
    setState({
      phase: 'signed-out',
      message: event.tokenCleared
        ? 'Your saved sign-in has expired. Please sign in again.'
        : 'Your saved sign-in is no longer valid, but FYNX could not remove it from secure device storage. Please retry sign out.',
    });
  }), []);

  const retryRestore = useCallback(async () => {
    if (!native) {
      setState({ phase: 'unsupported' });
      return;
    }
    setState({ phase: 'restoring' });
    try {
      const token = await identityTokenStore.read();
      if (token === null) {
        if (mounted.current) setState({ phase: 'signed-out' });
        return;
      }
      const user = await getCurrentIdentity(token, apiOptions);
      if (mounted.current) setState({ phase: 'signed-in', user });
    } catch (error) {
      if (error instanceof IdentityApiError && error.status === 401) {
        if (mounted.current) {
          setState({
            phase: 'signed-out',
            message: error.sessionCleared === false
              ? 'Your saved sign-in is no longer valid, but FYNX could not remove it from secure device storage. Please retry sign out.'
              : 'Your saved sign-in has expired. Please sign in again.',
          });
        }
        return;
      }
      if (mounted.current) {
        setState({
          phase: 'signed-out',
          message: 'FYNX could not verify the saved sign-in. Check your connection or sign in again.',
        });
      }
    }
  }, [native, baseUrl, fetchImpl, timeoutMs]);

  useEffect(() => {
    if (autoRestore && native) void retryRestore();
  }, [autoRestore, native, retryRestore]);

  const saveGrant = useCallback(async (grant: Awaited<ReturnType<typeof loginIdentity>>) => {
    try {
      await identityTokenStore.write(grant.accessToken);
    } catch {
      // The server has issued a session, but this device could not protect it.
      // Revoke it best-effort and never fall back to plaintext persistence.
      await logoutIdentity(grant.accessToken, apiOptions).catch(() => false);
      throw new IdentityApiError(
        'SECURE_STORAGE_UNAVAILABLE',
        0,
        'FYNX could not securely save this sign-in on the device. Please try again.',
      );
    }
    if (mounted.current) setState({ phase: 'signed-in', user: grant.user });
  }, [baseUrl, fetchImpl, timeoutMs]);

  const signIn = useCallback(async (email: string, password: string) => {
    if (!native) throw new IdentityApiError('NATIVE_STORAGE_REQUIRED', 0, 'Secure sign-in is available in the installed FYNX app.');
    setBusy(true);
    try {
      const grant = await loginIdentity(email, password, apiOptions);
      await saveGrant(grant);
    } finally {
      if (mounted.current) setBusy(false);
    }
  }, [native, baseUrl, fetchImpl, timeoutMs, saveGrant]);

  const createAccount = useCallback(async (email: string, password: string) => {
    if (!native) throw new IdentityApiError('NATIVE_STORAGE_REQUIRED', 0, 'Secure sign-in is available in the installed FYNX app.');
    setBusy(true);
    try {
      const grant = await registerIdentity(email, password, apiOptions);
      await saveGrant(grant);
    } finally {
      if (mounted.current) setBusy(false);
    }
  }, [native, baseUrl, fetchImpl, timeoutMs, saveGrant]);

  const signOut = useCallback(async () => {
    if (!native || state.phase !== 'signed-in') return;
    setBusy(true);
    let serverRevoked = false;
    let serverSessionAlreadyInvalid = false;
    try {
      const token = await identityTokenStore.read();
      if (token !== null) {
        try {
          serverRevoked = await logoutIdentity(token, apiOptions);
          serverSessionAlreadyInvalid = !serverRevoked;
        } catch (error) {
          if (error instanceof IdentityApiError && error.status === 401) {
            serverSessionAlreadyInvalid = true;
          }
        }
      }
      await identityTokenStore.clear();
      if (mounted.current) {
        setState({
          phase: 'signed-out',
          ...(serverRevoked ? {} : serverSessionAlreadyInvalid ? {
            message: 'Your server session was already expired or revoked. You are signed out on this device.',
          } : {
            message: 'Signed out on this device. Server-side revocation could not be confirmed while offline.',
          }),
        });
      }
    } catch {
      if (mounted.current) {
        setState({
          phase: 'signed-in',
          user: state.user,
          message: 'FYNX could not remove the saved sign-in from secure device storage. Please retry sign out.',
        });
      }
    } finally {
      if (mounted.current) setBusy(false);
    }
  }, [native, state, baseUrl, fetchImpl, timeoutMs]);

  const listSessions = useCallback(async () => {
    if (!native) throw new IdentityApiError('NATIVE_STORAGE_REQUIRED', 0, 'Secure session management is available in the installed FYNX app.');
    const token = await identityTokenStore.read();
    if (token === null) throw new IdentityApiError('UNAUTHENTICATED', 401, 'Please sign in again.');
    return listIdentitySessions(token, apiOptions);
  }, [native, baseUrl, fetchImpl, timeoutMs]);

  const revokeSession = useCallback(async (sessionId: string) => {
    if (!native) throw new IdentityApiError('NATIVE_STORAGE_REQUIRED', 0, 'Secure session management is available in the installed FYNX app.');
    const token = await identityTokenStore.read();
    if (token === null) throw new IdentityApiError('UNAUTHENTICATED', 401, 'Please sign in again.');
    return revokeIdentitySession(token, sessionId, apiOptions);
  }, [native, baseUrl, fetchImpl, timeoutMs]);

  return { state, busy, signIn, createAccount, signOut, retryRestore, listSessions, revokeSession };
}

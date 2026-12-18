import { describe, expect, it, vi } from 'vitest';
import { EXPECTED_API_VERSION } from '../src/api/health';
import {
  blockProfile,
  getMyProfile,
  getDiscoverableProfile,
  getPublicProfile,
  followProfile,
  unfollowProfile,
  unblockProfile,
  updateMyProfile,
  type ProfileView,
} from '../src/api/profiles';

function response(data: unknown): Response {
  return {
    ok: true,
    status: 200,
    text: async () => JSON.stringify({ data, meta: { apiVersion: EXPECTED_API_VERSION, requestId: 'req-profile-123' } }),
  } as unknown as Response;
}

const profile: ProfileView = {
  userId: '00000000-0000-4000-8000-000000000001',
  username: 'target.user',
  displayName: 'Target User',
  accountType: 'personal',
  bio: 'Hello',
  avatarMediaId: null,
  businessCategory: null,
  businessEmail: null,
  businessPhone: null,
  location: '',
  website: null,
  links: [],
  visibility: 'public',
  discoverable: true,
  messagePolicy: 'everyone',
  followerCount: 0,
  followingCount: 0,
  relationship: { following: null, followsViewer: false, blockedByViewer: false },
  restricted: false,
  updatedAt: '2026-12-18T00:00:00.000Z',
};

const token = 'a'.repeat(43);
const options = { baseUrl: 'https://api.fynx.test/api/v1' };

describe('profiles API client', () => {
  it('accepts the backend ProfileView response for own and public profile reads', async () => {
    const fetchImpl = vi.fn(async (_input: RequestInfo | URL, _init?: RequestInit) => response(profile));
    await expect(getMyProfile(token, { ...options, fetchImpl: fetchImpl as typeof fetch })).resolves.toEqual(profile);
    await expect(getPublicProfile(token, ' Target.User ', { ...options, fetchImpl: fetchImpl as typeof fetch })).resolves.toEqual(profile);
    expect(fetchImpl.mock.calls[0]?.[0]).toBe('https://api.fynx.test/api/v1/profiles/me');
    expect(fetchImpl.mock.calls[1]?.[0]).toBe('https://api.fynx.test/api/v1/profiles/target.user');
  });

  it('uses the dedicated discoverability endpoint for username search', async () => {
    const fetchImpl = vi.fn(async (_input: RequestInfo | URL, _init?: RequestInit) => response(profile));
    await expect(getDiscoverableProfile(token, ' Target.User ', { ...options, fetchImpl: fetchImpl as typeof fetch })).resolves.toEqual(profile);
    expect(fetchImpl.mock.calls[0]?.[0]).toBe('https://api.fynx.test/api/v1/profiles/discover/target.user');
  });

  it('uses direct ProfileView responses for update, follow and unfollow', async () => {
    const fetchImpl = vi.fn(async (_input: RequestInfo | URL, _init?: RequestInit) => response(profile));
    await expect(updateMyProfile(token, { bio: 'Updated' }, { ...options, fetchImpl: fetchImpl as typeof fetch })).resolves.toEqual(profile);
    await expect(followProfile(token, 'Target.User', { ...options, fetchImpl: fetchImpl as typeof fetch })).resolves.toEqual(profile);
    await expect(unfollowProfile(token, 'Target.User', { ...options, fetchImpl: fetchImpl as typeof fetch })).resolves.toEqual(profile);
    expect(fetchImpl.mock.calls.map((call) => call[1]?.method)).toEqual(['PATCH', 'POST', 'DELETE']);
  });

  it('addresses block and unblock routes by username, not user id', async () => {
    const fetchImpl = vi.fn(async (_input: RequestInfo | URL, _init?: RequestInit) => response({ blocked: true }));
    await blockProfile(token, 'Target.User', { ...options, fetchImpl: fetchImpl as typeof fetch });
    await unblockProfile(token, 'Target.User', { ...options, fetchImpl: fetchImpl as typeof fetch });
    expect(fetchImpl.mock.calls[0]?.[0]).toBe('https://api.fynx.test/api/v1/profiles/target.user/block');
    expect(fetchImpl.mock.calls[0]?.[1]?.method).toBe('POST');
    expect(fetchImpl.mock.calls[1]?.[0]).toBe('https://api.fynx.test/api/v1/profiles/target.user/block');
    expect(fetchImpl.mock.calls[1]?.[1]?.method).toBe('DELETE');
  });
});

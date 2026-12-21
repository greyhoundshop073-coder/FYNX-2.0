import { describe, expect, it, vi } from 'vitest';
import { EXPECTED_API_VERSION } from '../src/api/health';
import { acceptContentUgcPolicy, getContentStory, getContentUgcPolicy, listContentFeed, listContentGroupMembers, listContentStories, listMyContentAppeals, listMyModerationCases, submitContentAppeal, updateContentDraft, type ContentDraft, type ContentDraftInput } from '../src/api/content';
import { IdentityApiError } from '../src/api/identity';
import { createPreviewSummary, draftToComposerState, getCreateActionAvailability } from '../src/screens/CreateScreen';

const TOKEN = 'a'.repeat(43);
const DRAFT_ID = '55555555-5555-4555-8555-555555555555';
const MEDIA_ID = '33333333-3333-4333-8333-333333333333';

const draft: ContentDraft = {
  id: DRAFT_ID,
  kind: 'post',
  body: 'Saved #draft body',
  visibility: 'followers',
  groupId: null,
  mediaIds: [MEDIA_ID],
  clientKey: null,
  status: 'draft',
  publishedEntityId: null,
  createdAt: '2026-12-17T00:00:00.000Z',
  updatedAt: '2026-12-17T00:00:00.000Z',
};

function response(body: unknown, status = 200): Response {
  return {
    ok: status >= 200 && status < 300,
    status,
    text: async () => JSON.stringify(body),
  } as unknown as Response;
}

function envelope(data: unknown): unknown {
  return { data, meta: { apiVersion: EXPECTED_API_VERSION, requestId: 'req-p3-007' } };
}

describe('P3-007 state restoration and accessibility helpers', () => {
  it('accepts active and banned member states in the community management API contract', async () => {
    const fetchImpl = vi.fn(async (_input: string | URL | Request) => response(envelope({
      items: [{
        userId: '11111111-1111-4111-8111-111111111111',
        role: 'member',
        status: 'banned',
        joinedAt: '2026-12-18T00:00:00.000Z',
      }],
      limit: 50,
    })));
    const page = await listContentGroupMembers(TOKEN, '99999999-9999-4999-8999-999999999999', {
      baseUrl: 'https://api.fynx.test/api/v1',
      fetchImpl: fetchImpl as typeof fetch,
    });
    expect(page.items[0]).toMatchObject({ role: 'member', status: 'banned' });
    expect(String(fetchImpl.mock.calls[0]?.[0])).toContain('/content/groups/99999999-9999-4999-8999-999999999999/members?limit=50');
  });
  it('loads an individually targeted Story for notification navigation', async () => {
    const fetchImpl = vi.fn(async (_input: string | URL | Request) => response(envelope({
      id: '44444444-4444-4444-8444-444444444444',
      authorId: '11111111-1111-4111-8111-111111111111',
      author: {
        userId: '11111111-1111-4111-8111-111111111111',
        username: 'test.creator',
        displayName: 'Test Creator',
        accountType: 'personal',
        avatarMediaId: null,
      },
      body: 'A directly addressed Story',
      visibility: 'public',
      mediaIds: [],
      expiresAt: '2026-12-20T00:00:00.000Z',
      active: true,
      viewCount: 0,
      replyCount: 0,
      reactionCount: 0,
      viewerReaction: null,
      viewerViewed: false,
      createdAt: '2026-12-19T00:00:00.000Z',
      updatedAt: '2026-12-19T00:00:00.000Z',
    })));
    const story = await getContentStory(TOKEN, '44444444-4444-4444-8444-444444444444', {
      baseUrl: 'https://api.fynx.test/api/v1',
      fetchImpl: fetchImpl as typeof fetch,
    });
    expect(story.author?.username).toBe('test.creator');
    expect(String(fetchImpl.mock.calls[0]?.[0])).toContain('/content/stories/44444444-4444-4444-8444-444444444444');
  });

  it('rejects story audience values that the backend does not support', async () => {
    const fetchImpl = vi.fn(async (_input: string | URL | Request) => response(envelope({
      items: [{
        id: '44444444-4444-4444-8444-444444444444',
        authorId: '11111111-1111-4111-8111-111111111111',
        body: 'Private audience mismatch',
        visibility: 'close_friends',
        mediaIds: [],
        expiresAt: '2026-12-20T00:00:00.000Z',
        active: true,
        viewCount: 0,
        replyCount: 0,
        reactionCount: 0,
        viewerReaction: null,
        viewerViewed: false,
        createdAt: '2026-12-19T00:00:00.000Z',
        updatedAt: '2026-12-19T00:00:00.000Z',
      }],
      limit: 30,
    })));
    await expect(listContentStories(TOKEN, {
      baseUrl: 'https://api.fynx.test/api/v1',
      fetchImpl: fetchImpl as typeof fetch,
    })).rejects.toMatchObject({ code: 'API_CONTRACT' });
  });

  it('loads the configured publishing policy and records both required acceptances', async () => {
    const policy = {
      enabled: true, accepted: false, policyVersion: 'v1',
      termsUrl: 'https://fynxdi.com/terms',
      communityStandardsUrl: 'https://fynxdi.com/community-standards',
      supportContact: 'support@fynxdi.com', acceptedAt: null,
      message: 'Accept both policies before creating content.',
    };
    const fetchImpl = vi.fn()
      .mockResolvedValueOnce(response(envelope(policy)))
      .mockResolvedValueOnce(response(envelope({ accepted: true, policyVersion: 'v1', termsAcceptedAt: '2026-12-18T00:00:00.000Z', communityStandardsAcceptedAt: '2026-12-18T00:00:00.000Z' })));
    const loaded = await getContentUgcPolicy(TOKEN, { baseUrl: 'https://api.fynx.test', fetchImpl });
    expect(loaded).toEqual(policy);
    const accepted = await acceptContentUgcPolicy(TOKEN, 'v1', { baseUrl: 'https://api.fynx.test', fetchImpl });
    expect(accepted).toMatchObject({ accepted: true, policyVersion: 'v1' });
    expect(String(fetchImpl.mock.calls[0]?.[0])).toBe('https://api.fynx.test/content/policy');
    expect(String(fetchImpl.mock.calls[1]?.[0])).toBe('https://api.fynx.test/content/policy/accept');
    expect(JSON.parse(String(fetchImpl.mock.calls[1]?.[1]?.body))).toEqual({ policyVersion: 'v1', termsAccepted: true, communityStandardsAccepted: true });
  });

  it('restores a saved draft into the composer and clears incompatible story group visibility', () => {
    expect(draftToComposerState(draft)).toEqual({
      mode: 'post',
      body: 'Saved #draft body',
      visibility: 'followers',
      groupId: '',
      mediaIdsText: MEDIA_ID,
    });

    const groupPost = { ...draft, visibility: 'group' as const, groupId: '99999999-9999-4999-8999-999999999999' };
    expect(draftToComposerState(groupPost)).toEqual({
      mode: 'post',
      body: 'Saved #draft body',
      visibility: 'group',
      groupId: '99999999-9999-4999-8999-999999999999',
      mediaIdsText: MEDIA_ID,
    });

    const story = { ...draft, kind: 'story' as const, visibility: 'public' as const };
    expect(draftToComposerState(story)).toEqual({
      mode: 'story',
      body: 'Saved #draft body',
      visibility: 'public',
      groupId: '',
      mediaIdsText: MEDIA_ID,
    });
  });

  it('builds a preview that gates media instead of pretending uploads are available', () => {
    expect(createPreviewSummary({
      mode: 'post',
      body: '  Hello world  ',
      visibility: 'followers',
      groupId: '',
      mediaIds: [MEDIA_ID, MEDIA_ID],
    })).toEqual({
      kind: 'Post preview',
      body: 'Hello world',
      visibility: 'Followers',
      media: '2 ready media assets attached',
    });

    expect(createPreviewSummary({
      mode: 'story',
      body: '   ',
      visibility: 'public',
      groupId: '',
      mediaIds: [],
    })).toEqual({
      kind: '24-hour story preview',
      body: 'No content written yet',
      visibility: 'Public',
      media: 'No media attached',
    });
  });

  it('requests and validates the next feed page using the server cursor', async () => {
    const post = {
      id: '44444444-4444-4444-8444-444444444444',
      authorId: '11111111-1111-4111-8111-111111111111',
      author: {
        userId: '11111111-1111-4111-8111-111111111111',
        username: 'test.creator',
        displayName: 'Test Creator',
        accountType: 'personal',
        avatarMediaId: null,
      },
      groupId: null,
      body: 'Next page',
      visibility: 'public',
      status: 'active',
      mediaIds: [],
      hashtags: [],
      mentions: [],
      commentCount: 0,
      reactionCount: 0,
      shareCount: 0,
      viewerReaction: null,
      viewerSaved: false,
      createdAt: '2026-12-18T00:00:00.000Z',
      updatedAt: '2026-12-18T00:00:00.000Z',
    };
    const fetchImpl = vi.fn(async (_input: string | URL | Request) => response(envelope({
      items: [post],
      limit: 20,
      nextCursor: 'eyJjcmVhdGVkQXQiOiIyMDI2LTEyLTE4VDAwOjAwOjAwLjAwMFoiLCJpZCI6IjQ0NDQ0NDQ0LTQ0NDQtNDQ0NC04NDQ0LTQ0NDQ0NDQ0NDQ0NCJ9',
    })));
    const page = await listContentFeed(TOKEN, {
      baseUrl: 'https://api.fynx.test/api/v1',
      fetchImpl: fetchImpl as typeof fetch,
      cursor: 'cursor-next-page',
    });
    expect(page.items[0]?.id).toBe(post.id);
    expect(page.items[0]?.author?.displayName).toBe('Test Creator');
    expect(page.nextCursor).toBeTruthy();
    expect(String(fetchImpl.mock.calls[0]?.[0])).toContain('cursor=cursor-next-page');
  });

  it('loads user-scoped moderation decisions and appeal resolutions and submits an appeal', async () => {
    const reportId = '66666666-6666-4666-8666-666666666666';
    const appealId = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaa99';
    const caseItem = {
      reportId,
      targetKind: 'post',
      targetId: '44444444-4444-4444-8444-444444444444',
      reason: 'spam',
      status: 'reviewed',
      reviewReason: 'The removal was upheld',
      reviewedAt: '2026-12-18T00:00:00.000Z',
      createdAt: '2026-12-17T00:00:00.000Z',
    };
    const appeal = {
      id: appealId,
      reportId,
      statement: 'Please reconsider',
      status: 'overturned',
      resolution: 'The decision was reversed',
      resolvedAt: '2026-12-18T01:00:00.000Z',
      createdAt: '2026-12-18T00:00:00.000Z',
      updatedAt: '2026-12-18T01:00:00.000Z',
    };
    const fetchImpl = vi.fn()
      .mockResolvedValueOnce(response(envelope({ items: [caseItem], limit: 20 })))
      .mockResolvedValueOnce(response(envelope({ items: [appeal], limit: 20 })))
      .mockResolvedValueOnce(response(envelope(appeal)));
    const options = { baseUrl: 'https://api.fynx.test/api/v1', fetchImpl: fetchImpl as typeof fetch };
    const cases = await listMyModerationCases(TOKEN, options);
    const appeals = await listMyContentAppeals(TOKEN, options);
    const submitted = await submitContentAppeal(TOKEN, reportId, 'Please reconsider', options);
    expect(cases.items[0]?.reportId).toBe(reportId);
    expect(appeals.items[0]?.resolution).toBe('The decision was reversed');
    expect(submitted.status).toBe('overturned');
    expect(String(fetchImpl.mock.calls[0]?.[0])).toContain('/content/reports/mine?');
    expect(String(fetchImpl.mock.calls[1]?.[0])).toContain('/content/appeals/mine?');
    expect(String(fetchImpl.mock.calls[2]?.[0])).toContain(`/content/reports/${reportId}/appeals`);
  });

  it('updates a draft via PATCH with the bearer token only in the Authorization header', async () => {
    const input: ContentDraftInput = {
      kind: 'post',
      body: 'Updated draft',
      visibility: 'private',
      groupId: null,
      mediaIds: [MEDIA_ID],
    };
    const fetchImpl = vi.fn(async (_input: string | URL | Request, _init?: RequestInit) => response(envelope({ ...draft, body: 'Updated draft', visibility: 'private' })));
    const result = await updateContentDraft(TOKEN, DRAFT_ID, input, {
      baseUrl: 'https://api.fynx.test/api/v1',
      fetchImpl: fetchImpl as typeof fetch,
    });

    expect(result.body).toBe('Updated draft');
    const [url, init] = fetchImpl.mock.calls[0] ?? [];
    expect(url).toBe(`https://api.fynx.test/api/v1/content/drafts/${DRAFT_ID}`);
    expect(String(url)).not.toContain(TOKEN);
    expect(init?.method).toBe('PATCH');
    expect(init?.headers).toMatchObject({ authorization: `Bearer ${TOKEN}` });
    expect(JSON.parse(String(init?.body))).toEqual({ ...input, clientKey: null });
  });

  it('does not expose backend internals when a private draft update is forbidden', async () => {
    const fetchImpl = vi.fn(async () => response({ error: { code: 'FORBIDDEN', message: 'internal secret stack' } }, 403));
    await expect(updateContentDraft(TOKEN, DRAFT_ID, { kind: 'post', body: 'x', visibility: 'public' }, {
      baseUrl: 'https://api.fynx.test/api/v1',
      fetchImpl: fetchImpl as typeof fetch,
    })).rejects.toMatchObject({
      code: 'FORBIDDEN',
      message: 'You do not have permission to update this draft.',
    });
    await expect(updateContentDraft('not-a-token', DRAFT_ID, { kind: 'post', body: 'x', visibility: 'public' }, {
      baseUrl: 'https://api.fynx.test/api/v1',
      fetchImpl: fetchImpl as typeof fetch,
    })).rejects.toBeInstanceOf(IdentityApiError);
  });
  it('keeps private draft save available while public UGC publishing is fail-closed', () => {
    expect(getCreateActionAvailability(false, null)).toEqual({ canSaveDraft: true, canPublish: false });
    expect(getCreateActionAvailability(false, { enabled: false, accepted: false })).toEqual({ canSaveDraft: true, canPublish: false });
    expect(getCreateActionAvailability(false, { enabled: true, accepted: false })).toEqual({ canSaveDraft: true, canPublish: false });
    expect(getCreateActionAvailability(false, { enabled: true, accepted: true })).toEqual({ canSaveDraft: true, canPublish: true });
  });

  it('disables draft saving and publishing while a request is in progress', () => {
    expect(getCreateActionAvailability(true, null)).toEqual({ canSaveDraft: false, canPublish: false });
    expect(getCreateActionAvailability(true, { enabled: true, accepted: true })).toEqual({ canSaveDraft: false, canPublish: false });
  });

  it('does not discard locally selected media when the upload provider is unavailable', () => {
    expect(getCreateActionAvailability(false, null, true)).toEqual({ canSaveDraft: false, canPublish: false });
    expect(getCreateActionAvailability(false, { enabled: true, accepted: true }, true)).toEqual({ canSaveDraft: false, canPublish: false });
    expect(getCreateActionAvailability(false, null, false)).toEqual({ canSaveDraft: true, canPublish: false });
  });

});

import { describe, expect, it, vi } from 'vitest';
import { EXPECTED_API_VERSION } from '../src/api/health';
import { updateContentDraft, type ContentDraft, type ContentDraftInput } from '../src/api/content';
import { IdentityApiError } from '../src/api/identity';
import { createPreviewSummary, draftToComposerState } from '../src/screens/CreateScreen';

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
});

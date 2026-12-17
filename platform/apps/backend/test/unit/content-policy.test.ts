import { DomainError } from '../../src/platform/errors/domain-error';
import {
  canManageGroup,
  canModerateContent,
  canOwnGroup,
  canViewContent,
  extractHashtags,
  extractMentions,
  isStoryActive,
  joinDisposition,
  normalizeGroupSearch,
  storyExpiresAt,
  validateCommentInput,
  validateDraftInput,
  validateDraftUpdateInput,
  validateGroupInput,
  validatePostInput,
  validateReactionKind,
  validateStoryInput,
  validateStoryReplyInput,
} from '../../src/modules/content/content-policy';

describe('content policy', () => {
  it('validates a post and extracts hashtags and mentions', () => {
    const post = validatePostInput({
      body: '  Hello #FYNX and #fynx with @Alice.Smith  ',
      mediaIds: [],
    });
    expect(post.body).toBe('Hello #FYNX and #fynx with @Alice.Smith');
    expect(post.hashtags).toEqual(['fynx']);
    expect(post.mentions).toEqual(['alice.smith']);
    expect(post.visibility).toBe('public');
  });

  it('requires text or media and a group id only for group posts', () => {
    expect(() => validatePostInput({ body: '   ', mediaIds: [] })).toThrow(DomainError);
    expect(() => validatePostInput({ body: 'x', visibility: 'group' })).toThrow(DomainError);
    expect(() => validatePostInput({ body: 'x', visibility: 'public', groupId: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa' })).toThrow(DomainError);
    expect(() => validatePostInput({ body: 'x', mediaIds: ['not-a-uuid'] })).toThrow(DomainError);
  });

  it('enforces bounded comment, reply, reaction and story limits', () => {
    expect(validateCommentInput({ body: ' Nice ' })).toBe('Nice');
    expect(() => validateCommentInput({ body: '' })).toThrow(DomainError);
    expect(validateStoryReplyInput({ body: ' Reply ' })).toBe('Reply');
    expect(validateReactionKind({ reaction: 'love' })).toBe('love');
    expect(() => validateReactionKind({ reaction: 'woww' })).toThrow(DomainError);
    expect(validateStoryInput({ body: 'Story', visibility: 'followers' }).visibility).toBe('followers');
    expect(() => validateStoryInput({ body: '' })).toThrow(DomainError);
    expect(validateStoryInput({ mediaIds: Array.from({ length: 5 }, (_, i) => `00000000-0000-4000-8000-00000000000${i}`) })).toBeDefined();
    expect(() => validateStoryInput({ mediaIds: Array.from({ length: 6 }, (_, i) => `00000000-0000-4000-8000-00000000000${i}`) })).toThrow(DomainError);
  });

  it('computes story lifetime and active state from server time', () => {
    const now = new Date('2026-01-01T00:00:00.000Z');
    const expires = storyExpiresAt(now);
    expect(expires.toISOString()).toBe('2026-01-02T00:00:00.000Z');
    expect(isStoryActive(expires, null, now.getTime())).toBe(true);
    expect(isStoryActive(expires, null, expires.getTime())).toBe(false);
    expect(isStoryActive(expires, new Date(), now.getTime())).toBe(false);
  });

  it('decides content visibility from blocks, follows and group membership', () => {
    const base = { viewerId: 'viewer', authorId: 'author', blocked: false, viewerFollowsAuthor: false, activeGroupMember: false };
    expect(canViewContent('public', base)).toBe(true);
    expect(canViewContent('public', { ...base, blocked: true })).toBe(false);
    expect(canViewContent('followers', base)).toBe(false);
    expect(canViewContent('followers', { ...base, viewerFollowsAuthor: true })).toBe(true);
    expect(canViewContent('private', { ...base, viewerId: 'author' })).toBe(true);
    expect(canViewContent('private', base)).toBe(false);
    expect(canViewContent('group', base)).toBe(false);
    expect(canViewContent('group', { ...base, activeGroupMember: true })).toBe(true);
    expect(canViewContent('private', { ...base, blocked: true, viewerId: 'author' })).toBe(true);
  });

  it('governs moderation and group roles', () => {
    expect(canModerateContent('viewer', 'author', null, null)).toBe(false);
    expect(canModerateContent('viewer', 'viewer', null, null)).toBe(true);
    expect(canModerateContent('viewer', 'author', 'moderator', 'active')).toBe(true);
    expect(canModerateContent('viewer', 'author', 'moderator', 'banned')).toBe(false);
    expect(canManageGroup('moderator', 'active')).toBe(true);
    expect(canManageGroup('member', 'active')).toBe(false);
    expect(canOwnGroup('owner', 'active')).toBe(true);
    expect(canOwnGroup('moderator', 'active')).toBe(false);
  });

  it('validates group input, join disposition and search normalization', () => {
    const group = validateGroupInput({ name: '  Builders  ', description: ' Group ', visibility: 'private', joinPolicy: 'request' });
    expect(group).toEqual({ name: 'Builders', description: 'Group', visibility: 'private', joinPolicy: 'request' });
    expect(() => validateGroupInput({ name: 'ab' })).toThrow(DomainError);
    expect(joinDisposition('open')).toBe('active');
    expect(joinDisposition('request')).toBe('pending');
    expect(joinDisposition('invite')).toBe('invite_required');
    expect(normalizeGroupSearch('  Builders ')).toBe('builders');
    expect(normalizeGroupSearch('   ')).toBeNull();
  });

  it('validates drafts, updates and per-kind visibility limits', () => {
    const postDraft = validateDraftInput({
      kind: 'post',
      body: 'Draft body',
      visibility: 'group',
      groupId: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
      clientKey: 'client_1',
    });
    expect(postDraft.kind).toBe('post');
    expect(postDraft.clientKey).toBe('client_1');
    expect(() => validateDraftInput({ kind: 'story', visibility: 'group', groupId: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa' })).toThrow(DomainError);
    const updated = validateDraftUpdateInput({ body: 'Updated' }, postDraft);
    expect(updated.body).toBe('Updated');
    expect(updated.groupId).toBe(postDraft.groupId);
    expect(() => validateDraftInput({ kind: 'post', body: 'x', clientKey: 'bad key' })).toThrow(DomainError);
  });

  it('extracts unique mentions and hashtags case-insensitively', () => {
    expect(extractHashtags('One #Tag two #tag three #Other')).toEqual(['tag', 'other']);
    expect(extractMentions('@One @one @two')).toEqual(['one', 'two']);
  });
});

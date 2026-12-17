import { DomainError } from '../../src/platform/errors/domain-error';
import {
  defaultUsernameFor,
  normalizeUsername,
  validateProfileUpdate,
} from '../../src/modules/profiles/profile-policy';

function expectInvalid(fn: () => unknown, message: RegExp): void {
  try {
    fn();
    throw new Error('expected validation to fail');
  } catch (error) {
    expect(error).toBeInstanceOf(DomainError);
    expect((error as DomainError).code).toBe('VALIDATION_FAILED');
    expect((error as Error).message).toMatch(message);
  }
}

describe('profile policy', () => {
  it('normalizes username and rejects unsafe or reserved names', () => {
    expect(normalizeUsername('  Fynx.User_1 ')).toBe('fynx.user_1');
    expectInvalid(() => normalizeUsername('ab'), /3 to 30/);
    expectInvalid(() => normalizeUsername('.abc'), /cannot start/);
    expectInvalid(() => normalizeUsername('a..b'), /consecutive/);
    expectInvalid(() => normalizeUsername('me'), /3 to 30/);
    expectInvalid(() => normalizeUsername('requests'), /reserved/);
    expectInvalid(() => normalizeUsername('bad name'), /lowercase/);
  });

  it('validates and normalizes profile fields while rejecting unknown fields', () => {
    const update = validateProfileUpdate({
      username: 'Fynx.Business',
      displayName: '  Bright Studio ',
      accountType: 'business',
      bio: ' Local goods ',
      businessCategory: ' Home goods ',
      businessEmail: 'HELLO@Example.COM',
      businessPhone: '+1 (555) 010-2000',
      location: ' Portland ',
      website: 'https://example.com/about',
      links: [{ label: 'Shop', url: 'https://shop.example.com' }],
      visibility: 'private',
      discoverable: false,
      messagePolicy: 'people_you_follow',
    });
    expect(update.username).toBe('fynx.business');
    expect(update.displayName).toBe('Bright Studio');
    expect(update.businessEmail).toBe('hello@example.com');
    expect(update.website).toBe('https://example.com/about');
    expect(update.links).toEqual([{ label: 'Shop', url: 'https://shop.example.com/' }]);
    expectInvalid(() => validateProfileUpdate({ displayName: 'x', isAdmin: true }), /Unknown profile field/);
    expectInvalid(() => validateProfileUpdate({}), /at least one/);
  });

  it('rejects unsafe links, duplicate links, oversized text and invalid enums', () => {
    expectInvalid(() => validateProfileUpdate({ website: 'javascript:alert(1)' }), /http or https/);
    expectInvalid(() => validateProfileUpdate({ website: 'https://user:pass@example.com' }), /credentials/);
    expectInvalid(() => validateProfileUpdate({ bio: 'x'.repeat(301) }), /at most 300/);
    expectInvalid(() => validateProfileUpdate({ visibility: 'secret' }), /public or private/);
    expectInvalid(() => validateProfileUpdate({ accountType: 'admin' }), /personal or business/);
    expectInvalid(() => validateProfileUpdate({ links: [{ label: 'A', url: 'https://a.example' }, { label: 'B', url: 'https://a.example' }] }), /unique/);
    expectInvalid(() => validateProfileUpdate({ avatarMediaId: 'not-a-uuid' }), /valid identifier/);
  });

  it('allows clearing optional contact fields but validates non-empty values', () => {
    const update = validateProfileUpdate({ businessEmail: null, businessPhone: '', website: null, avatarMediaId: null, links: [] });
    expect(update.businessEmail).toBeNull();
    expect(update.businessPhone).toBeNull();
    expect(update.website).toBeNull();
    expect(update.avatarMediaId).toBeNull();
    expect(update.links).toEqual([]);
    expectInvalid(() => validateProfileUpdate({ businessEmail: 'bad' }), /valid email/);
    expectInvalid(() => validateProfileUpdate({ businessPhone: 'call-me' }), /valid phone/);
  });

  it('derives a valid unique default username from the user id', () => {
    const username = defaultUsernameFor('00000000-0000-4000-8000-0000000000a1');
    expect(username).toBe('fynx_000000000000');
    expect(() => normalizeUsername(username)).not.toThrow();
  });
});

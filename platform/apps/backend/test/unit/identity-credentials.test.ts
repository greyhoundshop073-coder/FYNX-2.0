import { hashLoginIdentifier, hashPassword, normalizeEmail, validatePassword, verifyPassword } from '../../src/modules/identity/credentials';

describe('identity credential primitives', () => {
  it('normalises email consistently', () => {
    expect(normalizeEmail('  USER@Example.COM ')).toBe('user@example.com');
  });

  it('rejects malformed email addresses', () => {
    expect(() => normalizeEmail('not-an-email')).toThrow();
    expect(() => normalizeEmail('a'.repeat(250))).toThrow();
  });

  it('requires a sufficiently long password', () => {
    expect(() => validatePassword('short')).toThrow();
    expect(() => validatePassword('a'.repeat(129))).toThrow();
    expect(() => validatePassword('correct horse battery')).not.toThrow();
  });

  it('pseudonymizes login identifiers with a secret-keyed HMAC', () => {
    const first = hashLoginIdentifier('user@example.test', 'private-key-one-with-32-bytes-minimum');
    const same = hashLoginIdentifier('user@example.test', 'private-key-one-with-32-bytes-minimum');
    const differentKey = hashLoginIdentifier('user@example.test', 'private-key-two-with-32-bytes-minimum');
    expect(first).toMatch(/^[a-f0-9]{64}$/);
    expect(first).toBe(same);
    expect(first).not.toBe(differentKey);
    expect(first).not.toContain('user@example.test');
  });

  it('hashes passwords with a salted scrypt digest and verifies them', async () => {
    const first = await hashPassword('correct horse battery');
    const second = await hashPassword('correct horse battery');
    expect(first).not.toBe(second);
    expect(first).not.toContain('correct horse battery');
    await expect(verifyPassword('correct horse battery', first)).resolves.toBe(true);
    await expect(verifyPassword('incorrect password', first)).resolves.toBe(false);
  });

  it('rejects malformed or unsupported password hash formats', async () => {
    await expect(verifyPassword('anything', 'plain-text-password')).resolves.toBe(false);
    await expect(verifyPassword('anything', 'scrypt$999999$8$1$a$b')).resolves.toBe(false);
  });
});

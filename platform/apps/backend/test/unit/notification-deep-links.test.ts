import { describe, expect, it } from '@jest/globals';
import {
  buildNotificationDeepLink,
  parseIncomingNotificationDeepLink,
  parseNotificationTarget,
} from '../../src/modules/notifications/notification-deep-links';

describe('notification deep-link policy (P2-007)', () => {
  it('builds a validated internal link for an allowlisted target', () => {
    expect(buildNotificationDeepLink({ targetType: 'listing', targetId: 'listing-123' })).toEqual({
      targetType: 'listing',
      targetId: 'listing-123',
      deepLink: 'fynx://open/listing/listing-123',
      path: '/notification-target/listing/listing-123',
    });
  });

  it('round-trips an incoming internal deep link', () => {
    const built = buildNotificationDeepLink({ targetType: 'conversation', targetId: 'conv_1:2' });
    expect(parseIncomingNotificationDeepLink(built.deepLink)).toEqual(built);
  });

  it('rejects external, script, relative and malformed deep links', () => {
    for (const link of [
      'https://evil.example/phish',
      'javascript:alert(1)',
      'fynx://open/https://evil.example',
      'fynx://open/listing',
      'fynx://open/listing/../account',
      '//evil.example/listing/1',
      'fynx://open/unknown/abc',
    ]) {
      expect(() => parseIncomingNotificationDeepLink(link)).toThrow();
    }
  });

  it('accepts Story destinations for expiring social notifications', () => {
    expect(parseNotificationTarget({ targetType: 'story', targetId: 'story-123' })).toEqual({
      targetType: 'story',
      targetId: 'story-123',
    });
  });

  it('rejects unknown target types and unsafe target ids', () => {
    for (const target of [
      { targetType: 'external_url', targetId: 'https://evil.example' },
      { targetType: 'listing', targetId: '../other' },
      { targetType: 'listing', targetId: 'a b' },
      { targetType: 'listing', targetId: 'a/../b' },
      { targetType: 'listing', targetId: 'x'.repeat(129) },
      { targetType: 'listing', targetId: '' },
      null,
    ]) {
      expect(() => parseNotificationTarget(target)).toThrow();
    }
  });
});

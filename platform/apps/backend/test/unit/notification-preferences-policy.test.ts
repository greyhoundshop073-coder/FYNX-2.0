import { DomainError } from '../../src/platform/errors/domain-error';
import {
  LOCKED_NOTIFICATION_CATEGORIES, NOTIFICATION_CATEGORIES, PUSH_CONSENT_POLICY_VERSION,
  parseNotificationPreferencesPatch,
} from '../../src/modules/notifications/notification-preferences.policy';
describe('notification preference policy', () => {
  it('exposes the bounded categories and mandatory categories', () => {
    expect(NOTIFICATION_CATEGORIES).toHaveLength(8);
    expect([...LOCKED_NOTIFICATION_CATEGORIES]).toEqual(['security', 'account', 'financial']);
  });
  it('accepts a channel change and IANA timezone quiet-hours schedule', () => {
    expect(parseNotificationPreferencesPatch({
      updates: [{ category: 'messages', inApp: false }],
      quietHours: { enabled: true, startLocal: '22:00', endLocal: '07:00', timeZone: 'Africa/Lagos' },
    })).toMatchObject({ updates: [{ category: 'messages', inApp: false }], quietHours: { enabled: true, timeZone: 'Africa/Lagos' } });
  });
  it('rejects muting locked categories', () => {
    for (const category of ['security', 'account', 'financial']) {
      expect(() => parseNotificationPreferencesPatch({ updates: [{ category, inApp: false }] })).toThrow(DomainError);
      expect(() => parseNotificationPreferencesPatch({ updates: [{ category, push: false }] })).toThrow(DomainError);
    }
  });
  it('rejects unknown, duplicate or malformed updates and caller-supplied ownership', () => {
    for (const input of [
      { updates: [{ category: 'wallet', push: true }] },
      { updates: [{ category: 'messages', inApp: false }, { category: 'messages', push: false }] },
      { updates: [{ category: 'messages', inApp: false, userId: 'another-user' }] },
      { updates: [{ category: 'messages', inApp: 'false' }] },
      { updates: [{ category: 'messages' }] },
      { userId: 'another-user' },
    ]) expect(() => parseNotificationPreferencesPatch(input)).toThrow(DomainError);
  });
  it('validates quiet-hours range and IANA time zone', () => {
    for (const quietHours of [
      { enabled: true, startLocal: '25:00', endLocal: '07:00', timeZone: 'Africa/Lagos' },
      { enabled: true, startLocal: '22:00', endLocal: '22:00', timeZone: 'Africa/Lagos' },
      { enabled: true, startLocal: '22:00', endLocal: '07:00', timeZone: 'Unknown/Zone' },
      { enabled: false, startLocal: '22:00', endLocal: '07:00', timeZone: 'Africa/Lagos' },
    ]) expect(() => parseNotificationPreferencesPatch({ quietHours })).toThrow(DomainError);
  });
  it('uses a server-owned policy version for a future consent grant', () => {
    expect(parseNotificationPreferencesPatch({
      pushConsent: { action: 'grant', policyVersion: PUSH_CONSENT_POLICY_VERSION },
    }).pushConsent).toMatchObject({ action: 'grant', policyVersion: PUSH_CONSENT_POLICY_VERSION });
    expect(() => parseNotificationPreferencesPatch({
      pushConsent: { action: 'grant', policyVersion: 'unreviewed' },
    })).toThrow(DomainError);
  });
  it('permits consent withdrawal without push credentials', () => {
    expect(parseNotificationPreferencesPatch({ pushConsent: { action: 'withdraw' } }).pushConsent).toEqual({ action: 'withdraw' });
  });
});

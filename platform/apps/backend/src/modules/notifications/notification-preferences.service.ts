import { Injectable } from '@nestjs/common';
import type { QueryResultRow } from 'pg';
import { DatabaseService, type TxContext } from '../../platform/database/database.service';
import { DomainError } from '../../platform/errors/domain-error';
import { NotificationsService } from '../../platform/notifications/notifications.service';
import {
  LOCKED_NOTIFICATION_CATEGORIES, NOTIFICATION_CATEGORIES,
  type NotificationCategory, type NotificationPreferencesPatch, type QuietHoursUpdate,
} from './notification-preferences.policy';
interface PreferenceRow extends QueryResultRow {
  category: NotificationCategory; in_app_enabled: boolean; push_enabled: boolean; updated_at: Date | string;
}
interface QuietHoursRow extends QueryResultRow {
  enabled: boolean; start_local: string | null; end_local: string | null; time_zone: string | null;
}
interface ConsentRow extends QueryResultRow {
  action: 'grant' | 'withdraw'; policy_version: string | null; created_at: Date | string;
}
@Injectable()
export class NotificationPreferencesService {
  constructor(private readonly database: DatabaseService, private readonly notifications: NotificationsService) {}
  async getForUser(userId: string) {
    const snapshot = await this.database.withTransaction('notifications', async (tx) => {
      const [preferences, quietHours, consent] = await Promise.all([
        tx.query<PreferenceRow>('SELECT category, in_app_enabled, push_enabled, updated_at FROM notification_preferences WHERE user_id = $1', [userId]),
        tx.query<QuietHoursRow>(`SELECT enabled, to_char(start_local, 'HH24:MI') AS start_local,
          to_char(end_local, 'HH24:MI') AS end_local, time_zone FROM notification_quiet_hours WHERE user_id = $1`, [userId]),
        tx.query<ConsentRow>('SELECT action, policy_version, created_at FROM notification_push_consent_events WHERE user_id = $1 ORDER BY created_at DESC, id DESC LIMIT 1', [userId]),
      ]);
      return { preferences: preferences.rows, quietHours: quietHours.rows[0] ?? null, consent: consent.rows[0] ?? null };
    });
    const byCategory = new Map(snapshot.preferences.map((row) => [row.category, row]));
    const pushConfigured = this.notifications.isPushConfigured();
    const consentGranted = pushConfigured && snapshot.consent?.action === 'grant';
    return {
      preferences: NOTIFICATION_CATEGORIES.map((category) => {
        const row = byCategory.get(category), locked = LOCKED_NOTIFICATION_CATEGORIES.has(category);
        return {
          category, inApp: locked ? true : row?.in_app_enabled ?? true,
          push: consentGranted ? (locked ? true : row?.push_enabled ?? false) : false,
          locked,
          lockReason: locked ? 'Required security, account and financial notifications cannot be muted.' : null,
          updatedAt: row === undefined ? null : new Date(row.updated_at).toISOString(),
        };
      }),
      quietHours: snapshot.quietHours === null
        ? { enabled: false, startLocal: null, endLocal: null, timeZone: null }
        : { enabled: snapshot.quietHours.enabled, startLocal: snapshot.quietHours.start_local,
            endLocal: snapshot.quietHours.end_local, timeZone: snapshot.quietHours.time_zone },
      pushAvailable: pushConfigured, pushConsentGranted: consentGranted,
      pushUnavailableReason: pushConfigured ? null : 'provider_not_configured',
    };
  }
  async updateForUser(userId: string, patch: NotificationPreferencesPatch) {
    if ((patch.pushConsent?.action === 'grant' || patch.updates.some((u) => u.push === true))
      && !this.notifications.isPushConfigured()) {
      throw new DomainError('SERVICE_UNAVAILABLE', 'Push is unavailable until the existing FCM provider is verified.');
    }
    await this.database.withTransaction('notifications', async (tx) => {
      const result = await tx.query<ConsentRow>(
        'SELECT action, policy_version, created_at FROM notification_push_consent_events WHERE user_id = $1 ORDER BY created_at DESC, id DESC LIMIT 1', [userId]);
      const currentConsent = result.rows[0]?.action === 'grant';
      const consent = patch.pushConsent?.action === 'grant' ? true
        : patch.pushConsent?.action === 'withdraw' ? false : currentConsent;
      if (patch.updates.some((u) => u.push === true) && !consent)
        throw new DomainError('FORBIDDEN', 'Explicit push consent is required before enabling a push category.');
      if (patch.pushConsent?.action === 'grant') {
        await tx.query(`INSERT INTO notification_push_consent_events(user_id, action, policy_version, source)
          VALUES ($1, 'grant', $2, 'user_settings')`, [userId, patch.pushConsent.policyVersion]);
      } else if (patch.pushConsent?.action === 'withdraw') {
        await tx.query(`INSERT INTO notification_push_consent_events(user_id, action, policy_version, source)
          VALUES ($1, 'withdraw', NULL, 'user_settings')`, [userId]);
        await tx.query('UPDATE notification_preferences SET push_enabled = false, updated_at = now() WHERE user_id = $1', [userId]);
      }
      for (const update of patch.updates) {
        await tx.query(`INSERT INTO notification_preferences(user_id, category, in_app_enabled, push_enabled)
          VALUES ($1, $2, COALESCE($3, true), COALESCE($4, false))
          ON CONFLICT (user_id, category) DO UPDATE
            SET in_app_enabled = COALESCE($3, notification_preferences.in_app_enabled),
                push_enabled = COALESCE($4, notification_preferences.push_enabled), updated_at = now()`,
          [userId, update.category, update.inApp ?? null, update.push ?? null]);
      }
      if (patch.quietHours !== undefined) await this.persistQuietHours(tx, userId, patch.quietHours);
    });
    return this.getForUser(userId);
  }
  private async persistQuietHours(tx: TxContext, userId: string, hours: QuietHoursUpdate): Promise<void> {
    await tx.query(`INSERT INTO notification_quiet_hours(user_id, enabled, start_local, end_local, time_zone)
      VALUES ($1, $2, $3::time, $4::time, $5)
      ON CONFLICT (user_id) DO UPDATE SET enabled = EXCLUDED.enabled, start_local = EXCLUDED.start_local,
        end_local = EXCLUDED.end_local, time_zone = EXCLUDED.time_zone, updated_at = now()`,
      [userId, hours.enabled, hours.startLocal, hours.endLocal, hours.timeZone]);
  }
}

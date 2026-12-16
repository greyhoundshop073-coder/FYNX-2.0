import { Inject, Injectable } from '@nestjs/common';
import { DatabaseService } from '../../platform/database/database.service';
import { DomainError } from '../../platform/errors/domain-error';
import {
  hashDeviceToken,
  MAX_ACTIVE_DEVICES_PER_USER,
  parseDeviceTokenInput,
  type DevicePlatform,
  type DeviceTokenSummary,
} from './notification-device-tokens.policy';

interface DeviceTokenRow {
  id: string;
  user_id: string;
  platform: DevicePlatform;
  device_label: string | null;
  last_seen_at: Date | string;
  created_at: Date | string;
}

function toIso(value: Date | string): string {
  return value instanceof Date ? value.toISOString() : new Date(value).toISOString();
}

function toSummary(row: DeviceTokenRow): DeviceTokenSummary {
  return {
    id: row.id,
    platform: row.platform,
    deviceLabel: row.device_label,
    lastSeenAt: toIso(row.last_seen_at),
    createdAt: toIso(row.created_at),
  };
}

/**
 * P2-007 device-token lifecycle.
 *
 * Tokens are scoped to the registering user. A token already owned by another
 * account is rejected rather than silently reassigned, a user has a bounded
 * number of active devices, and revocation clears the stored raw token.
 * Actual push dispatch is still gated behind the disabled provider.
 */
@Injectable()
export class NotificationDeviceTokensService {
  constructor(@Inject(DatabaseService) private readonly database: DatabaseService) {}

  async register(userId: string, body: unknown): Promise<DeviceTokenSummary> {
    const input = parseDeviceTokenInput(body);
    const tokenHash = hashDeviceToken(input.token);
    return this.database.withTransaction('notifications', async (tx) => {
      const existing = await tx.query<DeviceTokenRow>(
        `SELECT id, user_id, platform, device_label, last_seen_at, created_at
           FROM notification_device_tokens
          WHERE token_sha256 = $1
          FOR UPDATE`,
        [tokenHash],
      );
      const current = existing.rows[0];
      if (current !== undefined && current.user_id !== userId) {
        throw new DomainError('CONFLICT', 'This device token is registered to another account.', { field: 'token' });
      }
      if (current !== undefined) {
        const updated = await tx.query<DeviceTokenRow>(
          `UPDATE notification_device_tokens
              SET device_token = $2, platform = $3, device_label = $4,
                  last_seen_at = now(), revoked_at = NULL
            WHERE id = $1
           RETURNING id, user_id, platform, device_label, last_seen_at, created_at`,
          [current.id, input.token, input.platform, input.deviceLabel],
        );
        return toSummary(updated.rows[0]!);
      }
      const active = await tx.query<{ count: string }>(
        `SELECT count(*)::text AS count
           FROM notification_device_tokens
          WHERE user_id = $1 AND revoked_at IS NULL`,
        [userId],
      );
      if (Number(active.rows[0]?.count ?? 0) >= MAX_ACTIVE_DEVICES_PER_USER) {
        throw new DomainError('CONFLICT', `At most ${MAX_ACTIVE_DEVICES_PER_USER} active devices are allowed per account. Revoke an existing device first.`, { field: 'token' });
      }
      const inserted = await tx.query<DeviceTokenRow>(
        `INSERT INTO notification_device_tokens (user_id, platform, token_sha256, device_token, device_label)
         VALUES ($1, $2, $3, $4, $5)
         RETURNING id, user_id, platform, device_label, last_seen_at, created_at`,
        [userId, input.platform, tokenHash, input.token, input.deviceLabel],
      );
      return toSummary(inserted.rows[0]!);
    });
  }

  async list(userId: string): Promise<DeviceTokenSummary[]> {
    return this.database.withTransaction('notifications', async (tx) => {
      const rows = await tx.query<DeviceTokenRow>(
        `SELECT id, user_id, platform, device_label, last_seen_at, created_at
           FROM notification_device_tokens
          WHERE user_id = $1 AND revoked_at IS NULL
          ORDER BY last_seen_at DESC, id DESC`,
        [userId],
      );
      return rows.rows.map(toSummary);
    });
  }

  async revoke(userId: string, tokenId: string): Promise<{ revoked: true }> {
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(tokenId)) {
      throw new DomainError('VALIDATION_FAILED', 'Device token id must be a UUID.', { field: 'id' });
    }
    return this.database.withTransaction('notifications', async (tx) => {
      const updated = await tx.query<{ id: string }>(
        `UPDATE notification_device_tokens
            SET revoked_at = now(), device_token = NULL
          WHERE id = $1 AND user_id = $2 AND revoked_at IS NULL
         RETURNING id`,
        [tokenId, userId],
      );
      if (updated.rowCount === 0) {
        throw new DomainError('NOT_FOUND', 'Device token not found.');
      }
      return { revoked: true };
    });
  }

  async revokeAll(userId: string): Promise<{ revokedCount: number }> {
    return this.database.withTransaction('notifications', async (tx) => {
      const updated = await tx.query<{ id: string }>(
        `UPDATE notification_device_tokens
            SET revoked_at = now(), device_token = NULL
          WHERE user_id = $1 AND revoked_at IS NULL
         RETURNING id`,
        [userId],
      );
      return { revokedCount: updated.rowCount ?? 0 };
    });
  }
}

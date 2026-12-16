import { createHash } from 'node:crypto';
import { DomainError } from '../../platform/errors/domain-error';

export const DEVICE_PLATFORMS = ['ios', 'android', 'web'] as const;
export type DevicePlatform = (typeof DEVICE_PLATFORMS)[number];

export const MAX_ACTIVE_DEVICES_PER_USER = 10;
const MIN_TOKEN_LENGTH = 20;
const MAX_TOKEN_LENGTH = 4096;
const TOKEN_PATTERN = /^[A-Za-z0-9._:/\-+=]+$/;
const LABEL_PATTERN = /^[\P{C}]{1,120}$/u;

export interface DeviceTokenInput {
  platform: DevicePlatform;
  token: string;
  deviceLabel: string | null;
}

export interface DeviceTokenSummary {
  id: string;
  platform: DevicePlatform;
  deviceLabel: string | null;
  lastSeenAt: string;
  createdAt: string;
}

/** Only a hash is used for lookup; the raw provider token is stored encrypted-at-rest by the database. */
export function hashDeviceToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}

export function parseDeviceTokenInput(body: unknown): DeviceTokenInput {
  if (typeof body !== 'object' || body === null || Array.isArray(body)) {
    throw new DomainError('VALIDATION_FAILED', 'Request body must be a JSON object.', { field: 'body' });
  }
  const record = body as Record<string, unknown>;
  const platform = record.platform;
  if (typeof platform !== 'string' || !(DEVICE_PLATFORMS as readonly string[]).includes(platform)) {
    throw new DomainError('VALIDATION_FAILED', 'platform must be one of ios, android or web.', { field: 'platform' });
  }
  const token = record.token;
  if (typeof token !== 'string' || token.length < MIN_TOKEN_LENGTH || token.length > MAX_TOKEN_LENGTH || !TOKEN_PATTERN.test(token)) {
    throw new DomainError('VALIDATION_FAILED', `token must be ${MIN_TOKEN_LENGTH}-${MAX_TOKEN_LENGTH} characters of a supported provider token format.`, { field: 'token' });
  }
  const rawLabel = record.deviceLabel;
  if (rawLabel !== undefined && rawLabel !== null) {
    if (typeof rawLabel !== 'string' || !LABEL_PATTERN.test(rawLabel.trim())) {
      throw new DomainError('VALIDATION_FAILED', 'deviceLabel must be 1-120 printable characters or null.', { field: 'deviceLabel' });
    }
  }
  const label = typeof rawLabel === 'string' ? rawLabel.trim() : null;
  return { platform: platform as DevicePlatform, token, deviceLabel: label === '' ? null : label };
}

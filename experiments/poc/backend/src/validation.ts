import { BadRequestException } from '@nestjs/common';

/**
 * Shared request validation helpers.
 *
 * Controllers used to repeat slightly different checks, which produced
 * inconsistent 400 responses (and a few type-confusion gaps). Every helper here
 * throws a BadRequestException with a stable, client-safe message so the mobile
 * client can map a failure to a field without parsing server internals.
 */

export function bearerToken(authorization?: string | null): string | undefined {
  if (typeof authorization !== 'string' || !authorization.startsWith('Bearer ')) return undefined;
  const token = authorization.slice(7).trim();
  if (token.length === 0 || token.length > 512) return undefined;
  return token;
}

export function requireObject(value: unknown, message = 'Request payload must be an object'): Record<string, unknown> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    throw new BadRequestException(message);
  }
  return value as Record<string, unknown>;
}

export function rejectUnsupportedFields(
  body: Record<string, unknown>,
  allowed: readonly string[],
  message: string,
): void {
  if (Object.keys(body).some((key) => !allowed.includes(key))) {
    throw new BadRequestException(message);
  }
}

type StringOptions = { min?: number; max?: number; pattern?: RegExp; trim?: boolean };

export function requireString(value: unknown, field: string, options: StringOptions = {}): string {
  const { min = 1, max = 128, pattern, trim = true } = options;
  if (typeof value !== 'string') {
    throw new BadRequestException(`${field} must be a string`);
  }
  const candidate = trim ? value.trim() : value;
  if (candidate.length < min || candidate.length > max) {
    throw new BadRequestException(`${field} must contain ${min} to ${max} characters`);
  }
  if (pattern && !pattern.test(candidate)) {
    throw new BadRequestException(`${field} has an unsupported format`);
  }
  return candidate;
}

export function requireIdentifier(value: unknown, field: string, max = 128): string {
  return requireString(value, field, { min: 1, max, pattern: /^[A-Za-z0-9._:-]+$/ });
}

export function requireIdempotencyKey(value: unknown): string {
  // Client-generated keys are opaque: bound the length, but do not impose a
  // charset that would reject an existing mobile client's key format.
  return requireString(value, 'A valid idempotency key is required', { min: 1, max: 128 });
}

export function optionalString(value: unknown, field: string, options: StringOptions = {}): string | undefined {
  if (value === undefined || value === null) return undefined;
  return requireString(value, field, options);
}

type IntegerOptions = { min: number; max: number; fallback?: number };

export function boundedInteger(
  value: string | number | undefined,
  field: string,
  options: IntegerOptions,
): number {
  const { min, max, fallback } = options;
  if (value === undefined || value === '') {
    if (fallback !== undefined) return fallback;
    throw new BadRequestException(`${field} is required`);
  }
  const parsed = typeof value === 'number' ? value : Number(value);
  if (!Number.isSafeInteger(parsed) || parsed < min || parsed > max) {
    throw new BadRequestException(`${field} must be an integer between ${min} and ${max}`);
  }
  return parsed;
}

export function requirePositiveSafeInteger(value: unknown, field: string): number {
  if (typeof value !== 'number' || !Number.isSafeInteger(value) || value <= 0) {
    throw new BadRequestException(`${field} must be a positive safe integer`);
  }
  return value;
}

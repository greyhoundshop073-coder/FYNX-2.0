export const IDENTITY_ROLES = ['member', 'support', 'admin'] as const;
export type IdentityRole = (typeof IDENTITY_ROLES)[number];

export function isIdentityRole(value: unknown): value is IdentityRole {
  return typeof value === 'string' && (IDENTITY_ROLES as readonly string[]).includes(value);
}

const DEVICE_LABEL_MAX_LENGTH = 120;

/**
 * Accepts an optional, bounded, printable device label for session listings.
 * Control characters are rejected instead of being silently stored.
 */
export function parseDeviceLabel(value: unknown): string | null {
  if (value === undefined || value === null) return null;
  if (typeof value !== 'string') {
    throw new Error('Device label must be a string.');
  }
  const trimmed = value.trim();
  if (trimmed.length === 0) return null;
  if (trimmed.length > DEVICE_LABEL_MAX_LENGTH) {
    throw new Error(`Device label must be at most ${DEVICE_LABEL_MAX_LENGTH} characters.`);
  }
  if (/[\u0000-\u001f\u007f]/.test(trimmed)) {
    throw new Error('Device label must not contain control characters.');
  }
  return trimmed;
}

export const STEP_UP_PURPOSES = ['role_change', 'mfa_manage', 'account_delete'] as const;
export type StepUpPurpose = (typeof STEP_UP_PURPOSES)[number];

export function isStepUpPurpose(value: unknown): value is StepUpPurpose {
  return typeof value === 'string' && (STEP_UP_PURPOSES as readonly string[]).includes(value);
}

export type RoleChangeDecision =
  | { readonly allowed: true }
  | { readonly allowed: false; readonly reason: 'SELF_ROLE_CHANGE' | 'LAST_ADMIN'; readonly message: string; readonly httpCode: 'FORBIDDEN' | 'CONFLICT' };

export interface RoleChangeInput {
  readonly actorId: string;
  readonly targetId: string;
  readonly targetRole: IdentityRole;
  readonly nextRole: IdentityRole;
  /** Count of other accounts that hold the admin role when the target holds it. */
  readonly otherActiveAdminCount: number;
}

/**
 * Pure authorization policy for privileged role assignment:
 * - an account may never change its own role (prevents self-escalation/lockout);
 * - the platform must always keep at least one admin account.
 */
export function decideRoleChange(input: RoleChangeInput): RoleChangeDecision {
  if (input.actorId === input.targetId) {
    return {
      allowed: false,
      reason: 'SELF_ROLE_CHANGE',
      message: 'You cannot change your own role.',
      httpCode: 'FORBIDDEN',
    };
  }
  if (input.targetRole === 'admin' && input.nextRole !== 'admin' && input.otherActiveAdminCount < 1) {
    return {
      allowed: false,
      reason: 'LAST_ADMIN',
      message: 'The last remaining admin role cannot be removed.',
      httpCode: 'CONFLICT',
    };
  }
  return { allowed: true };
}

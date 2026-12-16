import { SetMetadata } from '@nestjs/common';

// Platform layer owns the generic role label type so it never imports a domain
// module (ADR-002). The identity module owns the authoritative role list and
// must keep these values in sync; a mismatch is caught by identity tests.
export const PLATFORM_ROLES = ['member', 'support', 'admin'] as const;
export type PlatformRole = (typeof PLATFORM_ROLES)[number];

export const REQUIRED_ROLES_METADATA = 'fynx:required-roles';

/**
 * Declares which identity roles may reach a route. Enforcement happens in the
 * global SessionAuthGuard after session authentication succeeds.
 */
export const RequireRole = (...roles: PlatformRole[]) => SetMetadata(REQUIRED_ROLES_METADATA, roles);

import { SetMetadata } from '@nestjs/common';
import type { IdentityRole } from '../../modules/identity/identity.policy';

export const REQUIRED_ROLES_METADATA = 'fynx:required-roles';

/**
 * Declares which identity roles may reach a route. Enforcement happens in the
 * global SessionAuthGuard after session authentication succeeds.
 */
export const RequireRole = (...roles: IdentityRole[]) => SetMetadata(REQUIRED_ROLES_METADATA, roles);

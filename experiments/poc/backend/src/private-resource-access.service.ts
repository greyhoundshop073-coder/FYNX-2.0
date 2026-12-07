import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
  OnModuleInit,
} from '@nestjs/common';
import { PoolClient } from 'pg';
import { PostgresPoolService } from './postgres-pool.service';
import { SessionService } from './session.service';

type AccessLevel = 'OWNER' | 'GRANTED_VIEWER';

@Injectable()
export class PrivateResourceAccessService implements OnModuleInit {
  constructor(
    private readonly database: PostgresPoolService,
    private readonly sessions: SessionService,
  ) {}

  private get enabled(): boolean {
    return process.env.POC_MODE === 'true' && Boolean(process.env.DATABASE_URL);
  }

  private assertEnabled(): void {
    if (!this.enabled) {
      throw new InternalServerErrorException(
        'Private resource access requires the isolated POC database configuration',
      );
    }
  }

  async onModuleInit(): Promise<void> {
    if (!this.enabled) return;

    await this.database.pool.query(`
      CREATE TABLE IF NOT EXISTS public.fynx_poc_private_resources (
        resource_id text PRIMARY KEY,
        owner_id text NOT NULL,
        created_at timestamptz NOT NULL DEFAULT now(),
        UNIQUE (resource_id, owner_id)
      )
    `);

    await this.database.pool.query(`
      CREATE TABLE IF NOT EXISTS public.fynx_poc_private_resource_grants (
        resource_id text NOT NULL,
        owner_id text NOT NULL,
        grantee_id text NOT NULL,
        permission text NOT NULL CHECK (permission IN ('VIEW')),
        granted_at timestamptz NOT NULL DEFAULT now(),
        revoked_at timestamptz,
        revoked_by text,
        PRIMARY KEY (resource_id, grantee_id),
        FOREIGN KEY (resource_id, owner_id)
          REFERENCES public.fynx_poc_private_resources (resource_id, owner_id)
      )
    `);

    await this.database.pool.query(`
      CREATE TABLE IF NOT EXISTS public.fynx_poc_resource_access_revocations (
        idempotency_key text PRIMARY KEY,
        owner_id text NOT NULL,
        resource_id text NOT NULL,
        grantee_id text NOT NULL,
        request_fingerprint text NOT NULL,
        revoked_at timestamptz NOT NULL DEFAULT now()
      )
    `);

    // ON CONFLICT DO NOTHING is intentional: service initialization must never
    // recreate a permission that its owner has already revoked.
    await this.database.pool.query(`
      INSERT INTO public.fynx_poc_private_resources (resource_id, owner_id)
      VALUES ('PRIVATE-A', 'user-a'), ('PRIVATE-B', 'user-b'), ('PRIVATE-C', 'user-c')
      ON CONFLICT (resource_id) DO NOTHING
    `);

    await this.database.pool.query(`
      INSERT INTO public.fynx_poc_private_resource_grants
        (resource_id, owner_id, grantee_id, permission)
      VALUES
        ('PRIVATE-B', 'user-b', 'user-a', 'VIEW'),
        ('PRIVATE-C', 'user-c', 'user-a', 'VIEW'),
        ('PRIVATE-C', 'user-c', 'user-b', 'VIEW')
      ON CONFLICT (resource_id, grantee_id) DO NOTHING
    `);
  }

  private async authorizeInTransaction(
    client: PoolClient,
    ownerId: string,
    resourceId: string,
    viewerId: string,
  ): Promise<AccessLevel> {
    const resource = await client.query(
      `SELECT resource_id
       FROM public.fynx_poc_private_resources
       WHERE resource_id = $1 AND owner_id = $2
       FOR KEY SHARE`,
      [resourceId, ownerId],
    );

    if (resource.rowCount !== 1) {
      throw new NotFoundException('Private resource is not available');
    }

    if (viewerId === ownerId) return 'OWNER';

    // Keep the grant locked until the read/authorization transaction commits.
    // A revocation therefore serializes against an in-flight access check.
    const grant = await client.query(
      `SELECT 1
       FROM public.fynx_poc_private_resource_grants
       WHERE resource_id = $1
         AND owner_id = $2
         AND grantee_id = $3
         AND permission = 'VIEW'
         AND revoked_at IS NULL
       FOR SHARE`,
      [resourceId, ownerId, viewerId],
    );

    if (grant.rowCount !== 1) {
      throw new ForbiddenException('Private resource access is not authorized');
    }

    return 'GRANTED_VIEWER';
  }

  private async checkAccess(
    ownerId: string,
    resourceId: string,
    token: string | undefined,
  ): Promise<{ ownerId: string; resourceId: string; viewerId: string; access: AccessLevel }> {
    this.assertEnabled();
    const client = await this.database.pool.connect();

    try {
      await client.query('BEGIN');
      // Validate and lock the session inside this transaction. A concurrent
      // session revocation cannot commit between authentication and the read.
      const session = await this.sessions.authenticateInTransaction(client, token);
      const access = await this.authorizeInTransaction(
        client,
        ownerId,
        resourceId,
        session.subjectId,
      );
      await client.query('COMMIT');
      return { ownerId, resourceId, viewerId: session.subjectId, access };
    } catch (error) {
      await client.query('ROLLBACK').catch(() => undefined);
      throw error;
    } finally {
      client.release();
    }
  }

  async getPrivateResource(ownerId: string, resourceId: string, token: string | undefined) {
    const access = await this.checkAccess(ownerId, resourceId, token);
    return { ...access, synthetic: true };
  }

  async authorizeProtectedSubscription(
    ownerId: string,
    resourceId: string,
    token: string | undefined,
  ) {
    const access = await this.checkAccess(ownerId, resourceId, token);
    return {
      authorized: true,
      ownerId: access.ownerId,
      resourceId: access.resourceId,
      viewerId: access.viewerId,
      access: access.access,
      synthetic: true,
      transport: 'authorization-check-only',
    };
  }

  async revokeViewerAccess(
    ownerId: string,
    resourceId: string,
    granteeId: string,
    token: string | undefined,
    rawIdempotencyKey: unknown,
  ) {
    this.assertEnabled();
    const client = await this.database.pool.connect();

    try {
      await client.query('BEGIN');
      // Keep the owner session locked through the grant mutation as well.
      const session = await this.sessions.authenticateInTransaction(client, token);
      if (session.subjectId !== ownerId) {
        throw new ForbiddenException('Only the resource owner can revoke this access');
      }
      if (granteeId === ownerId) {
        throw new BadRequestException('The resource owner cannot revoke their own access');
      }
      if (
        typeof rawIdempotencyKey !== 'string' ||
        rawIdempotencyKey.trim().length === 0 ||
        rawIdempotencyKey.trim().length > 128
      ) {
        throw new BadRequestException('A non-empty idempotencyKey of at most 128 characters is required');
      }

      const idempotencyKey = rawIdempotencyKey.trim();
      const requestFingerprint = JSON.stringify({ ownerId, resourceId, granteeId, permission: 'VIEW' });

      const resource = await client.query(
        `SELECT resource_id
         FROM public.fynx_poc_private_resources
         WHERE resource_id = $1 AND owner_id = $2
         FOR KEY SHARE`,
        [resourceId, ownerId],
      );
      if (resource.rowCount !== 1) {
        throw new NotFoundException('Private resource is not available');
      }

      const grant = await client.query<{ revoked_at: Date | null }>(
        `SELECT revoked_at
         FROM public.fynx_poc_private_resource_grants
         WHERE resource_id = $1 AND owner_id = $2 AND grantee_id = $3
         FOR UPDATE`,
        [resourceId, ownerId, granteeId],
      );
      if (grant.rowCount !== 1) {
        throw new ForbiddenException('An active viewer grant is required for revocation');
      }

      // The grant row lock serializes concurrent replays for this grant. The
      // durable idempotency record also rejects key reuse for another operation.
      const prior = await client.query<{ request_fingerprint: string; revoked_at: Date | string }>(
        `SELECT request_fingerprint, revoked_at
         FROM public.fynx_poc_resource_access_revocations
         WHERE idempotency_key = $1`,
        [idempotencyKey],
      );

      if (prior.rowCount === 1) {
        if (prior.rows[0].request_fingerprint !== requestFingerprint) {
          throw new ConflictException('Idempotency key was already used for a different revocation');
        }
        await client.query('COMMIT');
        return {
          revoked: true,
          duplicate: true,
          ownerId,
          resourceId,
          granteeId,
          revokedAt: prior.rows[0].revoked_at,
        };
      }

      if (grant.rows[0].revoked_at !== null) {
        throw new ConflictException('Viewer access has already been revoked with a different idempotency key');
      }

      const updated = await client.query<{ revoked_at: Date | string }>(
        `UPDATE public.fynx_poc_private_resource_grants
         SET revoked_at = now(), revoked_by = $4
         WHERE resource_id = $1
           AND owner_id = $2
           AND grantee_id = $3
           AND revoked_at IS NULL
         RETURNING revoked_at`,
        [resourceId, ownerId, granteeId, ownerId],
      );
      if (updated.rowCount !== 1) {
        throw new ConflictException('Viewer access changed before revocation could be committed');
      }

      const audit = await client.query<{ revoked_at: Date | string }>(
        `INSERT INTO public.fynx_poc_resource_access_revocations
          (idempotency_key, owner_id, resource_id, grantee_id, request_fingerprint)
         VALUES ($1, $2, $3, $4, $5)
         ON CONFLICT (idempotency_key) DO NOTHING
         RETURNING revoked_at`,
        [idempotencyKey, ownerId, resourceId, granteeId, requestFingerprint],
      );

      if (audit.rowCount !== 1) {
        const existing = await client.query<{ request_fingerprint: string; revoked_at: Date | string }>(
          `SELECT request_fingerprint, revoked_at
           FROM public.fynx_poc_resource_access_revocations
           WHERE idempotency_key = $1`,
          [idempotencyKey],
        );
        if (existing.rowCount !== 1 || existing.rows[0].request_fingerprint !== requestFingerprint) {
          throw new ConflictException('Idempotency key was already used for a different revocation');
        }
        await client.query('COMMIT');
        return {
          revoked: true,
          duplicate: true,
          ownerId,
          resourceId,
          granteeId,
          revokedAt: existing.rows[0].revoked_at,
        };
      }

      await client.query('COMMIT');
      return {
        revoked: true,
        duplicate: false,
        ownerId,
        resourceId,
        granteeId,
        revokedAt: updated.rows[0].revoked_at,
      };
    } catch (error) {
      await client.query('ROLLBACK').catch(() => undefined);
      throw error;
    } finally {
      client.release();
    }
  }
}

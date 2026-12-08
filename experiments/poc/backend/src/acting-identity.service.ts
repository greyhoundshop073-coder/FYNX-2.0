import {
  ForbiddenException,
  Injectable,
  InternalServerErrorException,
  OnModuleInit,
} from '@nestjs/common';
import { PoolClient } from 'pg';
import { PostgresPoolService } from './postgres-pool.service';
import { SessionService } from './session.service';

type ShopRole = 'OWNER' | 'CATALOG_EDITOR' | 'SUPPORT';

const ROLE_CAPABILITIES: Record<ShopRole, string[]> = {
  OWNER: ['SHOP_PROFILE_EDIT', 'CATALOG_MANAGE', 'PAYOUT_SETTINGS'],
  CATALOG_EDITOR: ['CATALOG_MANAGE'],
  SUPPORT: ['CUSTOMER_SUPPORT'],
};

@Injectable()
export class ActingIdentityService implements OnModuleInit {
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
        'Acting identity API requires the isolated POC database configuration',
      );
    }
  }

  async onModuleInit(): Promise<void> {
    if (!this.enabled) return;

    await this.database.pool.query(`
      CREATE TABLE IF NOT EXISTS public.fynx_poc_shop_memberships (
        shop_id text NOT NULL,
        user_id text NOT NULL,
        role text NOT NULL CHECK (role IN ('OWNER', 'CATALOG_EDITOR', 'SUPPORT')),
        active boolean NOT NULL DEFAULT true,
        membership_version bigint NOT NULL DEFAULT 1 CHECK (membership_version > 0),
        updated_at timestamptz NOT NULL DEFAULT now(),
        PRIMARY KEY (shop_id, user_id)
      )
    `);

    await this.database.pool.query(`
      CREATE TABLE IF NOT EXISTS public.fynx_poc_shop_settings (
        shop_id text NOT NULL,
        setting_key text NOT NULL,
        setting_value jsonb NOT NULL,
        updated_at timestamptz NOT NULL DEFAULT now(),
        PRIMARY KEY (shop_id, setting_key)
      )
    `);

    // Stable synthetic personas from PUX-P0-04. ON CONFLICT preserves revocations
    // and role changes across API restarts; initialization must never restore access.
    await this.database.pool.query(`
      INSERT INTO public.fynx_poc_shop_memberships
        (shop_id, user_id, role, active, membership_version)
      VALUES
        ('SHOP-A', 'user-a', 'OWNER', true, 1),
        ('SHOP-A', 'staff-a', 'CATALOG_EDITOR', true, 1)
      ON CONFLICT (shop_id, user_id) DO NOTHING
    `);

    await this.database.pool.query(
      `INSERT INTO public.fynx_poc_shop_settings (shop_id, setting_key, setting_value)
       VALUES ('SHOP-A', 'PAYOUT_SETTINGS', '{"mode":"synthetic-test-only"}'::jsonb)
       ON CONFLICT (shop_id, setting_key) DO NOTHING`,
    );
  }

  async listActingIdentities(token: string | undefined) {
    this.assertEnabled();
    const client = await this.database.pool.connect();
    try {
      await client.query('BEGIN');
      const session = await this.sessions.authenticateInTransaction(client, token);
      const memberships = await client.query<{
        shop_id: string; role: ShopRole; membership_version: string;
      }>(
        `SELECT shop_id, role, membership_version FROM public.fynx_poc_shop_memberships
         WHERE user_id = $1 AND active = true ORDER BY shop_id ASC FOR SHARE`,
        [session.subjectId],
      );
      await client.query('COMMIT');
      return {
        identities: [
          { type: 'personal', id: session.subjectId },
          ...memberships.rows.map((membership) => ({
            type: 'shop', id: membership.shop_id, role: membership.role,
            membershipVersion: Number(membership.membership_version),
          })),
        ],
      };
    } catch (error) {
      await client.query('ROLLBACK').catch(() => undefined);
      throw error;
    } finally { client.release(); }
  }

  async getShopContext(token: string | undefined, shopId: string) {
    this.assertEnabled();
    const client = await this.database.pool.connect();
    try {
      await client.query('BEGIN');
      const session = await this.sessions.authenticateInTransaction(client, token);
      const membership = await client.query<{
        role: ShopRole; membership_version: string;
      }>(
        `SELECT role, membership_version FROM public.fynx_poc_shop_memberships
         WHERE shop_id = $1 AND user_id = $2 AND active = true FOR SHARE`,
        [shopId, session.subjectId],
      );
      if (membership.rowCount !== 1) {
        throw new ForbiddenException('Active shop membership is required');
      }
      const { role, membership_version: membershipVersion } = membership.rows[0];
      const result = {
        identity: { type: 'shop', id: shopId }, actorId: session.subjectId,
        role, capabilities: ROLE_CAPABILITIES[role],
        membershipVersion: Number(membershipVersion), synthetic: true,
      };
      await client.query('COMMIT');
      return result;
    } catch (error) {
      await client.query('ROLLBACK').catch(() => undefined);
      throw error;
    } finally { client.release(); }
  }

  async selectPersonalIdentity(token: string | undefined) {
    this.assertEnabled();
    const client = await this.database.pool.connect();
    try {
      await client.query('BEGIN');
      // Keep the session row locked until the identity response is committed.
      // A concurrent revocation therefore orders either before this selection
      // (401) or after it (selection completed while the session was active).
      const session = await this.sessions.authenticateInTransaction(client, token);
      const result = {
        identity: { type: 'personal', id: session.subjectId },
        actorId: session.subjectId,
        capabilities: ['PERSONAL_PROFILE_READ', 'PERSONAL_PROFILE_EDIT'],
        synthetic: true,
      };
      await client.query('COMMIT');
      return result;
    } catch (error) {
      await client.query('ROLLBACK').catch(() => undefined);
      throw error;
    } finally {
      client.release();
    }
  }

  async getOwnerSetting(client: PoolClient, userId: string, shopId: string, settingKey: string) {
    if (settingKey !== 'PAYOUT_SETTINGS') {
      throw new ForbiddenException('This POC endpoint exposes owner-only settings only');
    }

    // Hold the membership lock until the setting read completes. A concurrent
    // role downgrade or revocation cannot race past this authorization check.
    const membership = await client.query<{ role: ShopRole; membership_version: string }>(
      `SELECT role, membership_version
       FROM public.fynx_poc_shop_memberships
       WHERE shop_id = $1 AND user_id = $2 AND active = true
       FOR SHARE`,
      [shopId, userId],
    );

    if (membership.rowCount !== 1 || membership.rows[0].role !== 'OWNER') {
      throw new ForbiddenException('Owner permission is required for this shop setting');
    }

    const setting = await client.query<{ setting_value: unknown; updated_at: Date | string }>(
      `SELECT setting_value, updated_at
       FROM public.fynx_poc_shop_settings
       WHERE shop_id = $1 AND setting_key = $2`,
      [shopId, settingKey],
    );

    if (setting.rowCount !== 1) {
      throw new ForbiddenException('Shop setting is not available');
    }

    return {
      shopId,
      settingKey,
      value: setting.rows[0].setting_value,
      membershipVersion: Number(membership.rows[0].membership_version),
      synthetic: true,
    };
  }

  async readOwnerSetting(token: string | undefined, shopId: string, settingKey: string) {
    this.assertEnabled();
    const client = await this.database.pool.connect();
    try {
      await client.query('BEGIN');
      const session = await this.sessions.authenticateInTransaction(client, token);
      const result = await this.getOwnerSetting(client, session.subjectId, shopId, settingKey);
      await client.query('COMMIT');
      return result;
    } catch (error) {
      await client.query('ROLLBACK').catch(() => undefined);
      throw error;
    } finally {
      client.release();
    }
  }
}

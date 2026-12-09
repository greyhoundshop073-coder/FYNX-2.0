import {
  BadRequestException,
  ConflictException,
  HttpException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
  OnModuleInit,
  ServiceUnavailableException,
} from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { PoolClient } from 'pg';
import { PostgresPoolService } from './postgres-pool.service';
import { SessionService } from './session.service';

/**
 * TASK-04 / TASK-05 / TASK-07 backend contracts.
 *
 * These three journeys are client-driven, so this slice owns only what a server
 * can actually guarantee: owner-scoped media registration and upload
 * completion, idempotent post publication with one canonical outcome, and
 * authoritative notification target resolution. No real file storage, provider
 * upload, push delivery or payment is involved (DEC-025).
 */

const MAX_POST_CODE_POINTS = 2000;
const MAX_MEDIA_PER_POST = 4;
const MAX_MEDIA_BYTES = 25 * 1024 * 1024;
const SAFE_IDEMPOTENCY_KEY = /^[A-Za-z0-9._:-]{8,64}$/;
const SAFE_CHECKSUM = /^[a-fA-F0-9]{64}$/;
const MEDIA_TYPES = new Set(['image', 'video']);

type AssetRow = {
  asset_id: string;
  owner_id: string;
  media_type: string;
  byte_size: string | number;
  checksum: string;
  status: string;
  created_at: Date | string;
  updated_at: Date | string;
};

type PostRow = {
  post_id: string;
  author_id: string;
  body: string;
  status: string;
  created_at: Date | string;
};

type NotificationRow = {
  notification_id: string;
  recipient_id: string;
  target_type: string;
  target_id: string;
  created_at: Date | string;
};

function safeSchemaName(): string {
  const value = process.env.POC_SOCIAL_SCHEMA ?? 'public';
  if (!/^[a-z0-9_]{1,48}$/.test(value)) {
    throw new InternalServerErrorException('Invalid isolated POC social schema name');
  }
  return value;
}

function iso(value: Date | string): string {
  return value instanceof Date ? value.toISOString() : new Date(value).toISOString();
}

@Injectable()
export class SocialService implements OnModuleInit {
  private readonly schema: string;

  constructor(
    private readonly database: PostgresPoolService,
    private readonly sessions: SessionService,
  ) {
    this.schema = safeSchemaName();
  }

  /**
   * Migrations own the canonical schema (migration 0008). This hook only keeps
   * the same statements available to unit-style AppModule construction, and is
   * idempotent by design.
   */
  async onModuleInit(): Promise<void> {
    if (process.env.POC_MODE !== 'true' || !process.env.DATABASE_URL) return;
    const s = `"${this.schema}"`;
    await this.database.pool.query(`CREATE SCHEMA IF NOT EXISTS ${s}`);
    await this.database.pool.query(`
      CREATE TABLE IF NOT EXISTS ${s}."fynx_poc_media_assets" (
        asset_id text PRIMARY KEY,
        owner_id text NOT NULL,
        media_type text NOT NULL,
        byte_size bigint NOT NULL,
        checksum text NOT NULL,
        status text NOT NULL,
        created_at timestamptz NOT NULL DEFAULT now(),
        updated_at timestamptz NOT NULL DEFAULT now()
      )`);
    await this.database.pool.query(`
      CREATE TABLE IF NOT EXISTS ${s}."fynx_poc_posts" (
        post_id text PRIMARY KEY,
        author_id text NOT NULL,
        body text NOT NULL,
        status text NOT NULL,
        created_at timestamptz NOT NULL DEFAULT now()
      )`);
    await this.database.pool.query(`
      CREATE TABLE IF NOT EXISTS ${s}."fynx_poc_post_media" (
        post_id text NOT NULL,
        asset_id text NOT NULL,
        position integer NOT NULL,
        PRIMARY KEY (post_id, asset_id)
      )`);
    await this.database.pool.query(`
      CREATE TABLE IF NOT EXISTS ${s}."fynx_poc_notifications" (
        notification_id text PRIMARY KEY,
        recipient_id text NOT NULL,
        target_type text NOT NULL,
        target_id text NOT NULL,
        created_at timestamptz NOT NULL DEFAULT now()
      )`);
    await this.database.pool.query(`
      CREATE TABLE IF NOT EXISTS ${s}."fynx_poc_idempotency" (
        principal_id text NOT NULL,
        scope text NOT NULL,
        idem_key text NOT NULL,
        request_hash text NOT NULL,
        resource_id text,
        created_at timestamptz NOT NULL DEFAULT now(),
        PRIMARY KEY (principal_id, scope, idem_key)
      )`);
    // Synthetic TASK-07 fixtures: each recipient owns exactly one notification.
    await this.database.pool.query(
      `INSERT INTO ${s}."fynx_poc_notifications"
         (notification_id, recipient_id, target_type, target_id)
       VALUES ('notification-a-1', 'user-a', 'conversation', 'conversation-a-b'),
              ('notification-b-1', 'user-b', 'conversation', 'conversation-a-b')
       ON CONFLICT (notification_id) DO NOTHING`,
    );
  }

  private assertPocDatabase(): void {
    if (process.env.POC_MODE !== 'true' || !process.env.DATABASE_URL) {
      throw new InternalServerErrorException(
        'Social journeys API requires the isolated POC database configuration',
      );
    }
  }

  private validationError(message: string, fieldErrors: Record<string, string>): never {
    throw new BadRequestException({ code: 'VALIDATION_ERROR', message, fieldErrors });
  }

  private rethrowSafe(error: unknown): never {
    if (error instanceof HttpException) throw error;
    throw new ServiceUnavailableException({
      code: 'SOCIAL_SERVICE_UNAVAILABLE',
      message: 'This action could not be completed. Please retry.',
    });
  }

  private requireIdempotencyKey(raw: string | undefined): string {
    const key = typeof raw === 'string' ? raw.trim() : '';
    if (!SAFE_IDEMPOTENCY_KEY.test(key)) {
      return this.validationError('A valid Idempotency-Key header is required.', {
        'Idempotency-Key': 'Send 8-64 letters, digits or . _ : - characters.',
      });
    }
    return key;
  }

  private shapeAsset(row: AssetRow) {
    return {
      assetId: row.asset_id,
      ownerId: row.owner_id,
      mediaType: row.media_type,
      byteSize: Number(row.byte_size),
      checksum: row.checksum,
      status: row.status,
      createdAt: iso(row.created_at),
      updatedAt: iso(row.updated_at),
      synthetic: true,
    };
  }

  private async withTransaction<T>(work: (client: PoolClient) => Promise<T>): Promise<T> {
    this.assertPocDatabase();
    let client: PoolClient;
    try {
      client = await this.database.pool.connect();
    } catch (error) {
      return this.rethrowSafe(error);
    }
    try {
      await client.query('BEGIN');
      const value = await work(client);
      await client.query('COMMIT');
      return value;
    } catch (error) {
      await client.query('ROLLBACK').catch(() => undefined);
      return this.rethrowSafe(error);
    } finally {
      client.release();
    }
  }

  /**
   * Records an idempotency key. Returns the previously stored resource id when
   * the same principal replays the same request, throws on key reuse with a
   * different payload, and returns null when this call owns the key.
   */
  private async claimIdempotency(
    client: PoolClient,
    principalId: string,
    scope: string,
    key: string,
    requestHash: string,
  ): Promise<string | null> {
    const inserted = await client.query<{ resource_id: string | null }>(
      `INSERT INTO "${this.schema}"."fynx_poc_idempotency"
         (principal_id, scope, idem_key, request_hash)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (principal_id, scope, idem_key) DO NOTHING
       RETURNING resource_id`,
      [principalId, scope, key, requestHash],
    );
    if (inserted.rows[0]) return null;

    const existing = await client.query<{ request_hash: string; resource_id: string | null }>(
      `SELECT request_hash, resource_id
         FROM "${this.schema}"."fynx_poc_idempotency"
        WHERE principal_id = $1 AND scope = $2 AND idem_key = $3`,
      [principalId, scope, key],
    );
    const row = existing.rows[0];
    if (!row) {
      throw new ServiceUnavailableException({
        code: 'IDEMPOTENCY_UNAVAILABLE',
        message: 'This action could not be confirmed. Please retry.',
      });
    }
    if (row.request_hash !== requestHash) {
      throw new ConflictException({
        code: 'IDEMPOTENCY_KEY_REUSED',
        message: 'This Idempotency-Key was already used for a different request.',
      });
    }
    if (!row.resource_id) {
      // A concurrent identical request has not finished yet; the client must
      // retry rather than receive a half-built resource.
      throw new ConflictException({
        code: 'IDEMPOTENCY_IN_PROGRESS',
        message: 'This request is still being processed. Please retry.',
      });
    }
    return row.resource_id;
  }

  private async bindIdempotency(
    client: PoolClient,
    principalId: string,
    scope: string,
    key: string,
    resourceId: string,
  ): Promise<void> {
    await client.query(
      `UPDATE "${this.schema}"."fynx_poc_idempotency"
          SET resource_id = $4
        WHERE principal_id = $1 AND scope = $2 AND idem_key = $3`,
      [principalId, scope, key, resourceId],
    );
  }

  // ---------------------------------------------------------------- TASK-04

  async registerAsset(
    sessionToken: string | undefined,
    idempotencyKey: string | undefined,
    payload: unknown,
  ) {
    const key = this.requireIdempotencyKey(idempotencyKey);
    if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
      return this.validationError('Media details are required.', {
        mediaType: 'Send an object with mediaType, byteSize and checksum.',
      });
    }
    const body = payload as Record<string, unknown>;
    const allowed = new Set(['mediaType', 'byteSize', 'checksum']);
    for (const field of Object.keys(body)) {
      if (!allowed.has(field)) {
        return this.validationError('Media details contain an unsupported field.', {
          [field]: 'This field cannot be set by the client.',
        });
      }
    }
    const mediaType = typeof body.mediaType === 'string' ? body.mediaType : '';
    if (!MEDIA_TYPES.has(mediaType)) {
      return this.validationError('Unsupported media type.', {
        mediaType: 'Use "image" or "video".',
      });
    }
    const byteSize = body.byteSize;
    if (typeof byteSize !== 'number' || !Number.isInteger(byteSize) || byteSize <= 0) {
      return this.validationError('Media size is invalid.', {
        byteSize: 'Send a positive whole number of bytes.',
      });
    }
    if (byteSize > MAX_MEDIA_BYTES) {
      return this.validationError('Media file is too large.', {
        byteSize: `Media must be ${MAX_MEDIA_BYTES} bytes or fewer.`,
      });
    }
    const checksum = typeof body.checksum === 'string' ? body.checksum : '';
    if (!SAFE_CHECKSUM.test(checksum)) {
      return this.validationError('Media checksum is invalid.', {
        checksum: 'Send a 64-character hex SHA-256 checksum.',
      });
    }

    const requestHash = `${mediaType}:${byteSize}:${checksum.toLowerCase()}`;

    return this.withTransaction(async (client) => {
      const session = await this.sessions.authenticateInTransaction(client, sessionToken);
      const principal = session.subjectId;

      const existing = await this.claimIdempotency(client, principal, 'media.register', key, requestHash);
      if (existing) {
        const replay = await client.query<AssetRow>(
          `SELECT * FROM "${this.schema}"."fynx_poc_media_assets"
            WHERE asset_id = $1 AND owner_id = $2`,
          [existing, principal],
        );
        if (!replay.rows[0]) {
          throw new ServiceUnavailableException({
            code: 'MEDIA_REPLAY_FAILED',
            message: 'This upload could not be confirmed. Please retry.',
          });
        }
        return this.shapeAsset(replay.rows[0]);
      }

      const assetId = `asset_${randomUUID()}`;
      const inserted = await client.query<AssetRow>(
        `INSERT INTO "${this.schema}"."fynx_poc_media_assets"
           (asset_id, owner_id, media_type, byte_size, checksum, status)
         VALUES ($1, $2, $3, $4, $5, 'pending')
         RETURNING *`,
        [assetId, principal, mediaType, byteSize, checksum.toLowerCase()],
      );
      await this.bindIdempotency(client, principal, 'media.register', key, assetId);
      return this.shapeAsset(inserted.rows[0]);
    });
  }

  async completeAsset(sessionToken: string | undefined, assetId: string) {
    return this.withTransaction(async (client) => {
      const session = await this.sessions.authenticateInTransaction(client, sessionToken);
      const principal = session.subjectId;

      const locked = await client.query<AssetRow>(
        `SELECT * FROM "${this.schema}"."fynx_poc_media_assets"
          WHERE asset_id = $1 AND owner_id = $2
          FOR UPDATE`,
        [assetId, principal],
      );
      const asset = locked.rows[0];
      if (!asset) {
        // Another owner's asset is reported exactly like a missing one so the
        // endpoint cannot be used to probe for other users' asset ids.
        throw new NotFoundException({
          code: 'MEDIA_ASSET_NOT_FOUND',
          message: 'That upload could not be found.',
        });
      }
      if (asset.status === 'uploaded') return this.shapeAsset(asset);

      const updated = await client.query<AssetRow>(
        `UPDATE "${this.schema}"."fynx_poc_media_assets"
            SET status = 'uploaded', updated_at = clock_timestamp()
          WHERE asset_id = $1 AND owner_id = $2
          RETURNING *`,
        [assetId, principal],
      );
      return this.shapeAsset(updated.rows[0]);
    });
  }

  async getAsset(sessionToken: string | undefined, assetId: string) {
    return this.withTransaction(async (client) => {
      const session = await this.sessions.authenticateInTransaction(client, sessionToken);
      const found = await client.query<AssetRow>(
        `SELECT * FROM "${this.schema}"."fynx_poc_media_assets"
          WHERE asset_id = $1 AND owner_id = $2`,
        [assetId, session.subjectId],
      );
      if (!found.rows[0]) {
        throw new NotFoundException({
          code: 'MEDIA_ASSET_NOT_FOUND',
          message: 'That upload could not be found.',
        });
      }
      return this.shapeAsset(found.rows[0]);
    });
  }

  // ---------------------------------------------------------------- TASK-05

  async createPost(
    sessionToken: string | undefined,
    idempotencyKey: string | undefined,
    payload: unknown,
  ) {
    const key = this.requireIdempotencyKey(idempotencyKey);
    if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
      return this.validationError('Post details are required.', {
        body: 'Send an object with body and optional mediaAssetIds.',
      });
    }
    const input = payload as Record<string, unknown>;
    const allowed = new Set(['body', 'mediaAssetIds']);
    for (const field of Object.keys(input)) {
      if (!allowed.has(field)) {
        return this.validationError('Post contains an unsupported field.', {
          [field]: 'This field cannot be set by the client.',
        });
      }
    }
    if (typeof input.body !== 'string') {
      return this.validationError('Post text is required.', { body: 'Enter post text.' });
    }
    const text = input.body.trim();
    if (text.includes('\u0000')) {
      return this.validationError('Post text contains an unsupported character.', {
        body: 'Remove unsupported characters.',
      });
    }
    if (Array.from(text).length === 0) {
      return this.validationError('Post text is required.', { body: 'Enter post text.' });
    }
    if (Array.from(text).length > MAX_POST_CODE_POINTS) {
      return this.validationError('Post text is too long.', {
        body: `Post text must be ${MAX_POST_CODE_POINTS} characters or fewer.`,
      });
    }

    const rawMedia = input.mediaAssetIds ?? [];
    if (!Array.isArray(rawMedia)) {
      return this.validationError('Media references are invalid.', {
        mediaAssetIds: 'Send a list of asset ids.',
      });
    }
    if (rawMedia.length > MAX_MEDIA_PER_POST) {
      return this.validationError('Too many media items.', {
        mediaAssetIds: `Attach ${MAX_MEDIA_PER_POST} items or fewer.`,
      });
    }
    const mediaAssetIds: string[] = [];
    for (const value of rawMedia) {
      if (typeof value !== 'string' || !/^asset_[A-Za-z0-9-]{8,64}$/.test(value)) {
        return this.validationError('Media references are invalid.', {
          mediaAssetIds: 'Each entry must be an asset id.',
        });
      }
      if (!mediaAssetIds.includes(value)) mediaAssetIds.push(value);
    }

    const requestHash = `${text.length}:${mediaAssetIds.join(',')}`;

    return this.withTransaction(async (client) => {
      const session = await this.sessions.authenticateInTransaction(client, sessionToken);
      const principal = session.subjectId;

      const existing = await this.claimIdempotency(client, principal, 'post.publish', key, requestHash);
      if (existing) return this.readPost(client, principal, existing);

      if (mediaAssetIds.length > 0) {
        const owned = await client.query<{ asset_id: string }>(
          `SELECT asset_id FROM "${this.schema}"."fynx_poc_media_assets"
            WHERE owner_id = $1 AND status = 'uploaded' AND asset_id = ANY($2::text[])`,
          [principal, mediaAssetIds],
        );
        const ownedIds = new Set(owned.rows.map((row) => row.asset_id));
        const missing = mediaAssetIds.filter((id) => !ownedIds.has(id));
        if (missing.length > 0) {
          // Never distinguish "belongs to someone else" from "not uploaded yet".
          return this.validationError('Attached media is not ready.', {
            mediaAssetIds: 'Every attached item must be your own completed upload.',
          });
        }
      }

      const postId = `post_${randomUUID()}`;
      await client.query(
        `INSERT INTO "${this.schema}"."fynx_poc_posts" (post_id, author_id, body, status)
         VALUES ($1, $2, $3, 'published')`,
        [postId, principal, text],
      );
      for (const [position, assetId] of mediaAssetIds.entries()) {
        await client.query(
          `INSERT INTO "${this.schema}"."fynx_poc_post_media" (post_id, asset_id, position)
           VALUES ($1, $2, $3)`,
          [postId, assetId, position],
        );
      }
      await this.bindIdempotency(client, principal, 'post.publish', key, postId);
      return this.readPost(client, principal, postId);
    });
  }

  private async readPost(client: PoolClient, authorId: string, postId: string) {
    const found = await client.query<PostRow>(
      `SELECT * FROM "${this.schema}"."fynx_poc_posts"
        WHERE post_id = $1 AND author_id = $2`,
      [postId, authorId],
    );
    const row = found.rows[0];
    if (!row) {
      throw new NotFoundException({
        code: 'POST_NOT_FOUND',
        message: 'That post could not be found.',
      });
    }
    const media = await client.query<{ asset_id: string }>(
      `SELECT asset_id FROM "${this.schema}"."fynx_poc_post_media"
        WHERE post_id = $1 ORDER BY position`,
      [postId],
    );
    return {
      postId: row.post_id,
      authorId: row.author_id,
      body: row.body,
      mediaAssetIds: media.rows.map((entry) => entry.asset_id),
      status: row.status,
      createdAt: iso(row.created_at),
      synthetic: true,
    };
  }

  async getPost(sessionToken: string | undefined, postId: string) {
    return this.withTransaction(async (client) => {
      const session = await this.sessions.authenticateInTransaction(client, sessionToken);
      return this.readPost(client, session.subjectId, postId);
    });
  }

  // ---------------------------------------------------------------- TASK-07

  private static routeFor(targetType: string, targetId: string): string {
    switch (targetType) {
      case 'conversation':
        return `/poc/conversations/${targetId}`;
      case 'post':
        return `/poc/posts/${targetId}`;
      case 'profile':
        return '/poc/profile/me';
      case 'marketplace_listing':
        return `/poc/marketplace/listings/${targetId}`;
      default:
        // Unknown target types resolve to a safe landing route rather than an
        // unvalidated client-side path.
        return '/';
    }
  }

  async notificationTarget(sessionToken: string | undefined, notificationId: string) {
    return this.withTransaction(async (client) => {
      const session = await this.sessions.authenticateInTransaction(client, sessionToken);
      const found = await client.query<NotificationRow>(
        `SELECT * FROM "${this.schema}"."fynx_poc_notifications"
          WHERE notification_id = $1 AND recipient_id = $2`,
        [notificationId, session.subjectId],
      );
      const row = found.rows[0];
      if (!row) {
        throw new NotFoundException({
          code: 'NOTIFICATION_NOT_FOUND',
          message: 'That notification could not be found.',
        });
      }
      return {
        notificationId: row.notification_id,
        target: {
          type: row.target_type,
          id: row.target_id,
          route: SocialService.routeFor(row.target_type, row.target_id),
        },
        createdAt: iso(row.created_at),
        synthetic: true,
      };
    });
  }
}

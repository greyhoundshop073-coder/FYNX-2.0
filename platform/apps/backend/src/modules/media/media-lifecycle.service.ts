import { Inject, Injectable } from '@nestjs/common';
import { DatabaseService } from '../../platform/database/database.service';
import { DomainError } from '../../platform/errors/domain-error';
import { UnitOfWork } from '../../platform/database/unit-of-work';
import { MEDIA_STORAGE_PROVIDER, type MediaStorageProvider } from './media-storage.provider';
import { MEDIA_ASSET_INSPECTION_REQUESTED_TOPIC } from '../../platform/events/platform-events';

const MAX_BATCH = 200;
const DEFAULT_RETENTION_DAYS = 365;

export interface MediaMaintenanceCounts {
  expiredUploads: number;
  objectsDeleted: number;
  objectDeletesPending: number;
  retentionMoved: number;
  inspectionsRequested: number;
}

interface AssetRow {
  id: string;
  owner_user_id?: string;
  status: string;
  object_key?: string;
}

/**
 * P2-005 media lifecycle and retention jobs.
 *
 * Every job is bounded (LIMIT ... FOR UPDATE SKIP LOCKED) so concurrent workers
 * do not double-process an asset. Object deletion stays pending until an
 * approved storage provider confirms the delete; without a provider nothing is
 * reported as deleted and no provider call is faked.
 */
@Injectable()
export class MediaLifecycleService {
  constructor(
    @Inject(DatabaseService) private readonly database: DatabaseService,
    @Inject(UnitOfWork) private readonly unitOfWork: UnitOfWork,
    @Inject(MEDIA_STORAGE_PROVIDER) private readonly storage: MediaStorageProvider | null,
  ) {}

  private bound(limit: number): number {
    if (!Number.isInteger(limit) || limit < 1) return 50;
    return Math.min(limit, MAX_BATCH);
  }

  /** Owner-initiated cancellation of a pending upload intent. */
  async cancelUpload(ownerId: string, assetId: string): Promise<{ assetId: string; status: 'expired' }> {
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(assetId)) {
      throw new DomainError('VALIDATION_FAILED', 'Media id must be a UUID.', { field: 'id' });
    }
    return this.database.withTransaction('media', async (tx) => {
      const found = await tx.query<AssetRow>(
        'SELECT id, owner_user_id, status FROM media_assets WHERE id = $1 FOR UPDATE',
        [assetId],
      );
      const asset = found.rows[0];
      // Foreign assets are reported as not found so ids cannot be enumerated.
      if (asset === undefined || asset.owner_user_id !== ownerId) {
        throw new DomainError('NOT_FOUND', 'Media asset not found.');
      }
      if (asset.status !== 'upload_pending') {
        throw new DomainError('CONFLICT', 'Only a pending upload intent can be cancelled.', { field: 'id', status: asset.status });
      }
      await tx.query(
        `UPDATE media_assets
            SET status = 'expired', storage_cleanup_pending = true, updated_at = now()
          WHERE id = $1`,
        [assetId],
      );
      return { assetId, status: 'expired' as const };
    });
  }

  /** Expire pending intents whose signed upload window has passed; the object becomes cleanup work. */
  async expireStaleUploads(limit = 50): Promise<{ expiredUploads: number }> {
    const bounded = this.bound(limit);
    return this.database.withTransaction('media', async (tx) => {
      const updated = await tx.query<{ id: string }>(
        `WITH due AS (
           SELECT id FROM media_assets
            WHERE status = 'upload_pending' AND upload_expires_at <= now()
            ORDER BY upload_expires_at
            LIMIT $1
            FOR UPDATE SKIP LOCKED
         )
         UPDATE media_assets a
            SET status = 'expired', storage_cleanup_pending = true, updated_at = now()
           FROM due
          WHERE a.id = due.id
         RETURNING a.id`,
        [bounded],
      );
      return { expiredUploads: updated.rowCount ?? 0 };
    });
  }

  /**
   * Delete stored bytes for expired/cancelled/deleted assets. Without a verified
   * storage provider the work stays pending and is reported, never faked.
   */
  async cleanupPendingObjectDeletes(limit = 50): Promise<{ deleted: number; pending: number }> {
    const bounded = this.bound(limit);
    if (this.storage === null) {
      const pending = await this.database.withTransaction('media', async (tx) => {
        const counted = await tx.query<{ count: string }>(
          'SELECT count(*)::text AS count FROM media_assets WHERE storage_cleanup_pending = true',
        );
        return Number(counted.rows[0]?.count ?? 0);
      });
      return { deleted: 0, pending };
    }
    const storage = this.storage;
    let deleted = 0;
    // Keep the row locks for the provider-delete attempt so concurrent workers
    // using SKIP LOCKED cannot claim and count the same object twice. A provider
    // failure leaves pending=true and commits no state change for that row.
    await this.database.withTransaction('media', async (tx) => {
      const due = await tx.query<AssetRow>(
        `SELECT id, object_key FROM media_assets
          WHERE storage_cleanup_pending = true AND object_key IS NOT NULL
          ORDER BY updated_at
          LIMIT $1
          FOR UPDATE SKIP LOCKED`,
        [bounded],
      );
      for (const row of due.rows) {
        try {
          await storage.deleteObject(row.object_key!);
        } catch {
          continue; // Leave pending=true so the next sweep retries.
        }
        const cleared = await tx.query(
          `UPDATE media_assets
              SET storage_cleanup_pending = false, updated_at = now()
            WHERE id = $1 AND storage_cleanup_pending = true`,
          [row.id],
        );
        if (cleared.rowCount === 1) deleted += 1;
      }
    });
    const remaining = await this.database.withTransaction('media', async (tx) => {
      const counted = await tx.query<{ count: string }>(
        'SELECT count(*)::text AS count FROM media_assets WHERE storage_cleanup_pending = true',
      );
      return Number(counted.rows[0]?.count ?? 0);
    });
    return { deleted, pending: remaining };
  }

  /**
   * Move ready assets past their retention window to delete_pending. A ready
   * asset without an explicit retention_expires_at is retained for 365 days from
   * creation/upload completion by default.
   */
  async applyRetention(limit = 50): Promise<{ moved: number }> {
    const bounded = this.bound(limit);
    return this.database.withTransaction('media', async (tx) => {
      const updated = await tx.query<{ id: string }>(
        `WITH due AS (
           SELECT id FROM media_assets
            WHERE status = 'ready'
              AND COALESCE(retention_expires_at, updated_at + ($2 || ' days')::interval) <= now()
            ORDER BY updated_at
            LIMIT $1
            FOR UPDATE SKIP LOCKED
         )
         UPDATE media_assets a
            SET status = 'delete_pending', storage_cleanup_pending = true, updated_at = now()
           FROM due
          WHERE a.id = due.id
         RETURNING a.id`,
        [bounded, DEFAULT_RETENTION_DAYS],
      );
      return { moved: updated.rowCount ?? 0 };
    });
  }

  /**
   * Enqueue idempotent inspection events for assets stuck in 'uploaded' with no
   * inspection receipt. The outbox idempotency key prevents duplicate events.
   */
  async requestMissingInspections(limit = 50): Promise<{ inspectionsRequested: number }> {
    const bounded = this.bound(limit);
    const rows = await this.database.withTransaction('media', async (tx) => {
      const due = await tx.query<{ id: string }>(
        `SELECT id FROM media_assets
          WHERE status = 'uploaded'
          ORDER BY updated_at
          LIMIT $1`,
        [bounded],
      );
      return due.rows;
    });
    let requested = 0;
    for (const row of rows) {
      await this.unitOfWork.run({ module: 'media' }, async () => ({
        response: null,
        events: [{
          topic: MEDIA_ASSET_INSPECTION_REQUESTED_TOPIC,
          payload: { assetId: row.id },
          idempotencyKey: `media-inspection:${row.id}:v1`,
          headers: { 'fynx-module': 'media' },
        }],
      }));
      requested += 1;
    }
    return { inspectionsRequested: requested };
  }

  async runMaintenance(limit = 50): Promise<MediaMaintenanceCounts> {
    const expired = await this.expireStaleUploads(limit);
    const retention = await this.applyRetention(limit);
    const cleanup = await this.cleanupPendingObjectDeletes(limit);
    const inspections = await this.requestMissingInspections(limit);
    return {
      expiredUploads: expired.expiredUploads,
      objectsDeleted: cleanup.deleted,
      objectDeletesPending: cleanup.pending,
      retentionMoved: retention.moved,
      inspectionsRequested: inspections.inspectionsRequested,
    };
  }
}

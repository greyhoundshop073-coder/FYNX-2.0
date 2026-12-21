import { Inject, Injectable } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import type { QueryResultRow } from 'pg';
import { DatabaseService } from '../../platform/database/database.service';
import { UnitOfWork } from '../../platform/database/unit-of-work';
import { DomainError } from '../../platform/errors/domain-error';
import type { MediaReadiness } from '../../platform/contracts/media-readiness';
import { IDENTITY_ACCOUNT_DELETION_REQUESTED_TOPIC, MEDIA_ASSET_INSPECTION_REQUESTED_TOPIC } from '../../platform/events/platform-events';
import type { OutboxRecord } from '../../platform/outbox/outbox.service';
import { validateMediaUpload, type MediaUploadRequest } from './media.policy';
import { MEDIA_STORAGE_PROVIDER, type MediaStorageProvider, type MediaStorageProviderId, type MediaUploadGrant } from './media-storage.provider';
import { MEDIA_CONTENT_INSPECTOR, type MediaContentInspector } from './media-content-inspector';

interface MediaAssetRow extends QueryResultRow {
  id: string;
  owner_user_id: string;
  storage_provider: MediaStorageProviderId;
  object_key: string;
  purpose: string;
  media_kind: 'image' | 'video' | 'audio';
  content_type: string;
  declared_size_bytes: string | number;
  expected_checksum_sha256: string | null;
  size_bytes: string | number | null;
  checksum_sha256: string | null;
  status: string;
  upload_expires_at: Date | string;
}
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const SHA256 = /^[0-9a-f]{64}$/i;

function https(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' && parsed.username === '' && parsed.password === '';
  } catch {
    return false;
  }
}
function validExpiry(value: string): boolean {
  const ms = Date.parse(value);
  return Number.isFinite(ms) && ms > Date.now() && ms <= Date.now() + 600_000;
}

@Injectable()
export class MediaService implements MediaReadiness {
  constructor(
    private readonly database: DatabaseService,
    private readonly unitOfWork: UnitOfWork,
    @Inject(MEDIA_STORAGE_PROVIDER) private readonly storage: MediaStorageProvider | null,
    @Inject(MEDIA_CONTENT_INSPECTOR) private readonly inspector: MediaContentInspector | null,
  ) {}

  async createUploadIntent(ownerId: string, input: MediaUploadRequest) {
    if (!UUID.test(ownerId)) throw new DomainError('UNAUTHENTICATED', 'A valid authenticated identity is required.');
    let policy;
    try {
      policy = validateMediaUpload(input);
    } catch (error) {
      throw new DomainError('VALIDATION_FAILED', error instanceof Error ? error.message : 'Invalid media upload.');
    }
    // Fail closed until both the private store and trusted inspector exist.
    this.requireInspector();
    const storage = this.requireStorage();
    const assetId = randomUUID();
    const objectKey = `media/${ownerId}/${assetId}`;
    const initialExpiry = new Date(Date.now() + 300_000).toISOString();

    // Persist the owner-scoped intent before creating a usable provider grant.
    // If the database write fails, no upload URL has been issued.
    await this.unitOfWork.run({ module: 'media' }, async (tx) => {
      await tx.query(
        `INSERT INTO media_assets(
           id, owner_user_id, storage_provider, object_key, purpose, media_kind, content_type,
           declared_size_bytes, expected_checksum_sha256, status, upload_expires_at
         ) VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,'upload_pending',$10)`,
        [assetId, ownerId, storage.providerId, objectKey, policy.purpose, policy.mediaKind,
          policy.contentType, policy.declaredSizeBytes, policy.checksumSha256, initialExpiry],
      );
      return { response: undefined };
    });

    let grant: MediaUploadGrant;
    try {
      grant = await storage.createUploadGrant({
        objectKey,
        contentType: policy.contentType,
        maximumSizeBytes: policy.declaredSizeBytes,
        checksumSha256: policy.checksumSha256,
        expiresInSeconds: 300,
      });
    } catch {
      await this.setStatus(ownerId, assetId, 'failed', 'upload_pending').catch(() => false);
      throw new DomainError('SERVICE_UNAVAILABLE', 'The media provider could not create an upload grant.');
    }

    const headersAreObject = grant.headers !== null && typeof grant.headers === 'object' && !Array.isArray(grant.headers);
    const headers = headersAreObject ? Object.entries(grant.headers) : [];
    const safeHeaders = headersAreObject && headers.length <= 20 && headers.every(([key, value]) =>
      /^[a-z0-9-]{1,80}$/i.test(key) && typeof value === 'string' &&
      value.length <= 1024 && !/[\\r\\n]/.test(value));
    if (!https(grant.url) || !validExpiry(grant.expiresAt) || !safeHeaders) {
      await this.setStatus(ownerId, assetId, 'failed', 'upload_pending', true).catch(() => false);
      await this.deleteAndClearCleanup(ownerId, assetId, objectKey, storage);
      throw new DomainError('SERVICE_UNAVAILABLE', 'The media provider returned an invalid upload grant.');
    }

    // Do not reveal the grant until its exact expiry is stored against the same
    // still-pending owner record. If this update fails, the grant is never returned.
    try {
      const persisted = await this.unitOfWork.run<{ updated: boolean }>({ module: 'media' }, async (tx) => {
        const result = await tx.query(
          `UPDATE media_assets
              SET upload_expires_at=$3, updated_at=now()
            WHERE id=$1 AND owner_user_id=$2 AND status='upload_pending'
            RETURNING id`,
          [assetId, ownerId, grant.expiresAt],
        );
        return { response: { updated: result.rowCount === 1 } };
      });
      if (!persisted.response.updated) {
        await this.setStatus(ownerId, assetId, 'failed', 'upload_pending', true).catch(() => false);
        await this.deleteAndClearCleanup(ownerId, assetId, objectKey, storage);
        throw new DomainError('CONFLICT', 'The media upload intent changed before the grant could be issued.');
      }
    } catch (error) {
      await this.setStatus(ownerId, assetId, 'failed', 'upload_pending', true).catch(() => false);
      await this.deleteAndClearCleanup(ownerId, assetId, objectKey, storage);
      if (error instanceof DomainError) throw error;
      throw new DomainError('SERVICE_UNAVAILABLE', 'The media upload grant could not be safely committed.');
    }

    return { assetId, uploadUrl: grant.url, headers: grant.headers, expiresAt: grant.expiresAt };
  }

  async completeUploadIntent(ownerId: string, assetId: string) {
    const asset = await this.findOwned(ownerId, assetId);
    if (['uploaded', 'processing', 'ready'].includes(asset.status)) return { assetId, status: asset.status };
    if (asset.status !== 'upload_pending') throw new DomainError('CONFLICT', 'This upload can no longer be completed.');
    if (new Date(asset.upload_expires_at).getTime() <= Date.now()) {
      const changed = await this.setStatus(ownerId, assetId, 'expired', 'upload_pending');
      if (!changed) throw new DomainError('CONFLICT', 'The upload state changed; refresh and retry.');
      throw new DomainError('CONFLICT', 'The upload link has expired. Create a new upload.');
    }

    const storage = this.requireStorage(asset.storage_provider);
    const object = await storage.inspectObject(asset.object_key);
    const expected = Number(asset.declared_size_bytes);
    const valid = object.exists &&
      object.contentType?.toLowerCase() === asset.content_type &&
      typeof object.sizeBytes === 'number' &&
      Number.isSafeInteger(object.sizeBytes) &&
      object.sizeBytes === expected &&
      object.sizeBytes > 0 &&
      object.sizeBytes <= expected &&
      typeof object.checksumSha256 === 'string' &&
      SHA256.test(object.checksumSha256) &&
      asset.expected_checksum_sha256 !== null &&
      object.checksumSha256.toLowerCase() === asset.expected_checksum_sha256;
    if (!valid) {
      const changed = await this.setStatus(ownerId, assetId, 'rejected', 'upload_pending', true);
      if (!changed) throw new DomainError('CONFLICT', 'The upload state changed while the file was being checked. Refresh and retry.');
      // The cleanup flag is committed with the rejection, so a failed or
      // interrupted delete is retried by lifecycle maintenance.
      await this.deleteAndClearCleanup(ownerId, assetId, asset.object_key, storage);
      throw new DomainError('VALIDATION_FAILED', 'The uploaded file did not match the approved type, size or integrity requirements.');
    }

    // The state transition and inspection request are committed atomically.
    const completion = await this.unitOfWork.run<{ status: string }>({ module: 'media' }, async (tx) => {
      const result = await tx.query(
        `UPDATE media_assets
            SET status='uploaded', size_bytes=$3, checksum_sha256=$4, updated_at=now()
          WHERE id=$1 AND owner_user_id=$2 AND status='upload_pending'
          RETURNING status`,
        [assetId, ownerId, object.sizeBytes, object.checksumSha256!.toLowerCase()],
      );
      if (result.rowCount !== 1) {
        throw new DomainError('CONFLICT', 'The upload state changed while the file was being checked. Refresh and retry.');
      }
      return {
        response: { status: result.rows[0]?.status ?? 'uploaded' },
        events: [{
          topic: MEDIA_ASSET_INSPECTION_REQUESTED_TOPIC,
          payload: { assetId },
          idempotencyKey: `media-inspection:${assetId}:v1`,
          headers: { 'fynx-module': 'media', 'fynx-contract-version': '1' },
        }],
      };
    });
    return { assetId, status: completion.response.status };
  }

  /** Durable outbox consumer. Inspection failures throw so the worker retries. */
  async consumeInspectionEvent(event: OutboxRecord): Promise<void> {
    if (event.topic !== MEDIA_ASSET_INSPECTION_REQUESTED_TOPIC) {
      throw new DomainError('VALIDATION_FAILED', 'Unsupported media inspection event topic.');
    }
    const assetId = event.payload.assetId;
    if (typeof assetId !== 'string' || !UUID.test(assetId)) {
      throw new DomainError('VALIDATION_FAILED', 'The media inspection event is invalid.');
    }

    let asset = await this.findById(assetId);
    if (asset.status === 'deleted' || asset.status === 'delete_pending' ||
      asset.status === 'expired' || asset.status === 'ready') return;

    const storage = this.requireStorage(asset.storage_provider);
    if (asset.status === 'rejected') {
      // A previous scan may have rejected the file before object deletion failed.
      // Repeated outbox delivery retries cleanup without re-running the scan.
      await storage.deleteObject(asset.object_key);
      await this.clearStorageCleanup(asset.owner_user_id, asset.id).catch(() => undefined);
      return;
    }
    const inspector = this.requireInspector();

    if (asset.status === 'uploaded') {
      const claimed = await this.transitionStatus(asset.id, 'uploaded', 'processing');
      asset = claimed ? { ...asset, status: 'processing' } : await this.findById(assetId);
    }
    if (asset.status !== 'processing') {
      if (asset.status === 'ready' || asset.status === 'delete_pending' || asset.status === 'deleted') return;
      throw new DomainError('CONFLICT', 'The media item is not in an inspectable state.');
    }

    const result = await inspector.inspect({
      providerId: storage.providerId,
      openObjectStream: () => storage.openObjectStream(asset.object_key),
      objectKey: asset.object_key,
      purpose: asset.purpose,
      mediaKind: asset.media_kind,
      declaredContentType: asset.content_type,
      declaredSizeBytes: Number(asset.declared_size_bytes),
      expectedChecksumSha256: asset.expected_checksum_sha256 ?? '',
    });
    const approved = result.decision === 'clean' &&
      typeof result.detectedContentType === 'string' &&
      result.detectedContentType.toLowerCase() === asset.content_type.toLowerCase() &&
      result.sizeBytes === Number(asset.declared_size_bytes) &&
      Number.isSafeInteger(result.sizeBytes) &&
      typeof result.checksumSha256 === 'string' &&
      SHA256.test(result.checksumSha256) &&
      result.checksumSha256.toLowerCase() === (asset.expected_checksum_sha256 ?? '').toLowerCase();

    if (!approved) {
      const rejected = await this.rejectAndQueueCleanup(asset.id, 'processing');
      if (!rejected) {
        const current = await this.findById(assetId);
        if (current.status !== 'rejected' && current.status !== 'delete_pending' && current.status !== 'deleted') {
          throw new DomainError('CONFLICT', 'The media item changed while inspection was completing.');
        }
      }
      if (rejected || (await this.findById(assetId)).status === 'rejected') {
        // Throw on provider failure so the outbox redelivers cleanup; the
        // persisted cleanup flag also lets lifecycle maintenance retry.
        await storage.deleteObject(asset.object_key);
        await this.clearStorageCleanup(asset.owner_user_id, asset.id).catch(() => undefined);
      }
      return;
    }

    const ready = await this.transitionStatus(asset.id, 'processing', 'ready');
    if (!ready) {
      const current = await this.findById(assetId);
      if (current.status === 'ready' || current.status === 'delete_pending' || current.status === 'deleted') return;
      throw new DomainError('CONFLICT', 'The media item changed while inspection was completing.');
    }
  }

  /** Queues all owner media for storage cleanup after an account deletion completes. */
  async consumeAccountDeletionEvent(event: OutboxRecord): Promise<void> {
    if (event.topic !== IDENTITY_ACCOUNT_DELETION_REQUESTED_TOPIC) {
      throw new DomainError('VALIDATION_FAILED', 'Unsupported account deletion event topic.');
    }
    const userId = event.payload.userId;
    if (typeof userId !== 'string' || !UUID.test(userId)) {
      throw new DomainError('VALIDATION_FAILED', 'The account deletion event is invalid.');
    }
    await this.database.withTransaction('media', async (tx) => {
      await tx.query(
        `UPDATE media_assets
            SET status = 'delete_pending', storage_cleanup_pending = true, updated_at = now()
          WHERE owner_user_id = $1
            AND status NOT IN ('deleted', 'expired')`,
        [userId],
      );
    });
  }

  async createDownloadGrant(ownerId: string, assetId: string) {
    const asset = await this.findOwned(ownerId, assetId);
    if (asset.status !== 'ready') throw new DomainError('CONFLICT', 'This media item is not ready for viewing.');
    const grant = await this.requireStorage(asset.storage_provider).createDownloadGrant({
      objectKey: asset.object_key,
      expiresInSeconds: 300,
    });
    if (!https(grant.url) || !validExpiry(grant.expiresAt)) {
      throw new DomainError('SERVICE_UNAVAILABLE', 'The media provider returned an invalid download grant.');
    }
    return grant;
  }

  /** Buyer grants are issued only for ready assets explicitly reserved for Marketplace listings. */
  async createMarketplaceDownloadGrant(assetId: string) {
    if (!UUID.test(assetId)) throw new DomainError('NOT_FOUND', 'Media item was not found.');
    const asset = await this.findById(assetId);
    if (asset.status !== 'ready' || asset.purpose !== 'marketplace_listing') {
      throw new DomainError('NOT_FOUND', 'Media item was not found.');
    }
    const grant = await this.requireStorage(asset.storage_provider).createDownloadGrant({
      objectKey: asset.object_key,
      expiresInSeconds: 300,
    });
    if (!https(grant.url) || !validExpiry(grant.expiresAt)) {
      throw new DomainError('SERVICE_UNAVAILABLE', 'The media provider returned an invalid download grant.');
    }
    return grant;
  }

  async deleteAsset(ownerId: string, assetId: string) {
    const asset = await this.findOwned(ownerId, assetId);
    if (asset.status === 'deleted') return { assetId, status: 'deleted' as const };
    if (asset.status !== 'delete_pending') {
      const marked = await this.unitOfWork.run<{ changed: boolean }>({ module: 'media' }, async (tx) => {
        const result = await tx.query(
          `UPDATE media_assets
              SET status='delete_pending', storage_cleanup_pending = true, updated_at=now()
            WHERE id=$1 AND owner_user_id=$2 AND status=$3
            RETURNING id`,
          [assetId, ownerId, asset.status],
        );
        return { response: { changed: result.rowCount === 1 } };
      });
      if (!marked.response.changed) {
        const current = await this.findOwned(ownerId, assetId);
        if (current.status === 'deleted') return { assetId, status: 'deleted' as const };
        if (current.status !== 'delete_pending') {
          throw new DomainError('CONFLICT', 'The media state changed while deletion was starting. Retry the request.');
        }
      }
    }
    await this.requireStorage(asset.storage_provider).deleteObject(asset.object_key);
    const deleted = await this.unitOfWork.run<{ changed: boolean }>({ module: 'media' }, async (tx) => {
      const result = await tx.query(
        `UPDATE media_assets
            SET status='deleted', deleted_at=now(), storage_cleanup_pending=false, updated_at=now()
          WHERE id=$1 AND owner_user_id=$2 AND status='delete_pending' RETURNING id`,
        [assetId, ownerId],
      );
      return { response: { changed: result.rowCount === 1 } };
    });
    if (!deleted.response.changed) {
      const current = await this.findOwned(ownerId, assetId);
      if (current.status !== 'deleted') throw new DomainError('CONFLICT', 'The media state changed during deletion. Retry the request.');
    }
    return { assetId, status: 'deleted' as const };
  }

  private requireStorage(expected?: MediaStorageProviderId): MediaStorageProvider {
    if (!this.storage || (expected && this.storage.providerId !== expected)) {
      throw new DomainError('SERVICE_UNAVAILABLE', 'Media is disabled until the approved existing object store is verified and configured.');
    }
    return this.storage;
  }

  private requireInspector(): MediaContentInspector {
    if (!this.inspector) {
      throw new DomainError('SERVICE_UNAVAILABLE', 'Media uploads are disabled until an approved content inspection service is configured.');
    }
    return this.inspector;
  }

  private async findOwned(ownerId: string, assetId: string): Promise<MediaAssetRow> {
    if (!UUID.test(assetId)) throw new DomainError('NOT_FOUND', 'Media item was not found.');
    const result = await this.database.query<MediaAssetRow>(
      `SELECT id, owner_user_id, storage_provider, object_key, purpose, media_kind, content_type,
              declared_size_bytes, expected_checksum_sha256, size_bytes, checksum_sha256,
              status, upload_expires_at
         FROM media_assets
        WHERE id=$1 AND owner_user_id=$2
        LIMIT 1`,
      [assetId, ownerId],
    );
    const row = result.rows[0];
    if (!row) throw new DomainError('NOT_FOUND', 'Media item was not found.');
    return row;
  }

  private async findById(assetId: string): Promise<MediaAssetRow> {
    return this.database.withTransaction('media', async (tx) => {
      const result = await tx.query<MediaAssetRow>(
        `SELECT id, owner_user_id, storage_provider, object_key, purpose, media_kind, content_type,
                declared_size_bytes, expected_checksum_sha256, size_bytes, checksum_sha256,
                status, upload_expires_at
           FROM media_assets WHERE id=$1 LIMIT 1`,
        [assetId],
      );
      const row = result.rows[0];
      if (!row) throw new DomainError('NOT_FOUND', 'Media item was not found.');
      return row;
    });
  }

  private async transitionStatus(assetId: string, expected: string, next: string): Promise<boolean> {
    return this.database.withTransaction('media', async (tx) => {
      const result = await tx.query(
        'UPDATE media_assets SET status=$3, updated_at=now() WHERE id=$1 AND status=$2 RETURNING id',
        [assetId, expected, next],
      );
      return result.rowCount === 1;
    });
  }

  private async rejectAndQueueCleanup(assetId: string, expected: string): Promise<boolean> {
    return this.database.withTransaction('media', async (tx) => {
      const result = await tx.query(
        `UPDATE media_assets
            SET status='rejected', storage_cleanup_pending=true, updated_at=now()
          WHERE id=$1 AND status=$2 RETURNING id`,
        [assetId, expected],
      );
      return result.rowCount === 1;
    });
  }

  private async deleteAndClearCleanup(
    ownerId: string,
    assetId: string,
    objectKey: string,
    storage: MediaStorageProvider,
  ): Promise<void> {
    try {
      await storage.deleteObject(objectKey);
    } catch {
      return; // storage_cleanup_pending remains true for maintenance retry.
    }
    await this.clearStorageCleanup(ownerId, assetId).catch(() => undefined);
  }

  private async clearStorageCleanup(ownerId: string, assetId: string): Promise<void> {
    await this.database.withTransaction('media', async (tx) => {
      await tx.query(
        `UPDATE media_assets
            SET storage_cleanup_pending=false, updated_at=now()
          WHERE id=$1 AND owner_user_id=$2 AND storage_cleanup_pending=true`,
        [assetId, ownerId],
      );
    });
  }

  private async setStatus(
    ownerId: string,
    assetId: string,
    status: string,
    expectedStatus?: string,
    queueCleanup = false,
  ): Promise<boolean> {
    const cleanupSql = queueCleanup ? ', storage_cleanup_pending=true' : '';
    const outcome = await this.unitOfWork.run<{ changed: boolean }>({ module: 'media' }, async (tx) => {
      const result = expectedStatus === undefined
        ? await tx.query(
            `UPDATE media_assets SET status=$3${cleanupSql}, updated_at=now() WHERE id=$1 AND owner_user_id=$2 RETURNING id`,
            [assetId, ownerId, status],
          )
        : await tx.query(
            `UPDATE media_assets SET status=$3${cleanupSql}, updated_at=now() WHERE id=$1 AND owner_user_id=$2 AND status=$4 RETURNING id`,
            [assetId, ownerId, status, expectedStatus],
          );
      return { response: { changed: result.rowCount === 1 } };
    });
    return outcome.response.changed;
  }

  async assertReadyOwned(ownerId: string, mediaIds: readonly string[], purpose?: string): Promise<void> {
    if (mediaIds.length === 0) return;
    const unique = [...new Set(mediaIds)];
    if (unique.length !== mediaIds.length) {
      throw new DomainError('VALIDATION_FAILED', 'Duplicate media items are not allowed.');
    }
    const count = await this.database.withTransaction('media', async (tx) => {
      const result = await tx.query<{ id: string }>(
        `SELECT id FROM media_assets
          WHERE owner_user_id = $1 AND status = 'ready' AND id = ANY($2::uuid[])
            AND ($3::text IS NULL OR purpose = $3)`,
        [ownerId, unique, purpose ?? null],
      );
      return result.rowCount ?? 0;
    });
    if (count !== unique.length) {
      throw new DomainError(
        'VALIDATION_FAILED',
        'Every attached media item must be ready and owned by the publishing account.',
      );
    }
  }
}

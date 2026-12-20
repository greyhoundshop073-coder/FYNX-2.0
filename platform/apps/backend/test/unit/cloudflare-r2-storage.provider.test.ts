import { createHash } from 'node:crypto';
import { describe, expect, it, jest } from '@jest/globals';
import { CloudflareR2StorageProvider, createR2StorageProviderFromEnv } from '../../src/modules/media/cloudflare-r2-storage.provider';

const config = {
  accountId: '44193ab3b6a3f77bd44e3f9643c3bc0e',
  bucketName: 'fynx-media',
  accessKeyId: 'test-access-key',
  secretAccessKey: 'test-secret-key-not-real',
};
const fixedNow = () => new Date('2026-12-20T12:00:00.000Z');

describe('Cloudflare R2 storage adapter', () => {
  it('creates a short-lived HTTPS PUT grant bound to the declared MIME type and SHA-256', async () => {
    const provider = new CloudflareR2StorageProvider(config, fetch, fixedNow);
    const grant = await provider.createUploadGrant({
      objectKey: 'media/00000000-0000-4000-8000-000000000001/00000000-0000-4000-8000-000000000002',
      contentType: 'image/jpeg',
      maximumSizeBytes: 1024,
      checksumSha256: 'ab'.repeat(32),
      expiresInSeconds: 300,
    });
    const url = new URL(grant.url);
    expect(url.protocol).toBe('https:');
    expect(url.hostname).toBe('44193ab3b6a3f77bd44e3f9643c3bc0e.r2.cloudflarestorage.com');
    expect(url.searchParams.get('X-Amz-Expires')).toBe('300');
    expect(url.searchParams.get('X-Amz-SignedHeaders')).toContain('content-type');
    expect(url.searchParams.get('X-Amz-SignedHeaders')).toContain('x-amz-meta-fynx-sha256');
    expect(url.searchParams.get('X-Amz-SignedHeaders')).toContain('x-amz-meta-fynx-size');
    expect(url.searchParams.get('X-Amz-SignedHeaders')).not.toContain('x-amz-checksum-sha256');
    expect(grant.headers['content-type']).toBe('image/jpeg');
    expect(grant.headers['x-amz-meta-fynx-sha256']).toBe('ab'.repeat(32));
    expect(grant.headers['x-amz-meta-fynx-size']).toBe('1024');
    expect(url.searchParams.get('X-Amz-SignedHeaders')).toContain('x-amz-meta-fynx-sha256');
    expect(grant.expiresAt).toBe('2026-12-20T12:05:00.000Z');
  });

  it('refuses object keys outside the owner-scoped media namespace', async () => {
    const provider = new CloudflareR2StorageProvider(config, fetch, fixedNow);
    await expect(provider.createDownloadGrant({ objectKey: '../public/anything', expiresInSeconds: 60 })).rejects.toThrow();
  });

  it('uses authenticated HEAD metadata and independently hashes the private object bytes', async () => {
    const payload = Buffer.alloc(1024, 0x61);
    const checksum = createHash('sha256').update(payload).digest('hex');
    const request = jest.fn<typeof fetch>(async (_input, init) => init?.method === 'HEAD'
      ? new Response(null, { status: 200, headers: { 'content-type': 'image/jpeg', 'content-length': '1024' } })
      : new Response(payload));
    const provider = new CloudflareR2StorageProvider(config, request, fixedNow);
    await expect(provider.inspectObject('media/00000000-0000-4000-8000-000000000001/00000000-0000-4000-8000-000000000002'))
      .resolves.toEqual({ exists: true, contentType: 'image/jpeg', sizeBytes: 1024, checksumSha256: checksum });
    expect(request).toHaveBeenCalledWith(expect.any(URL), expect.objectContaining({ method: 'HEAD', headers: expect.objectContaining({ authorization: expect.stringContaining('AWS4-HMAC-SHA256') }) }));
  });

  it('fails closed when the R2 configuration is partial', () => {
    expect(() => createR2StorageProviderFromEnv({
      MEDIA_STORAGE_PROVIDER: 'cloudflare-r2',
      R2_ACCOUNT_ID: config.accountId,
    })).toThrow(/R2_BUCKET_NAME/);
  });

  it('leaves storage disabled when no provider is selected', () => {
    expect(createR2StorageProviderFromEnv({})).toBeNull();
  });
});

import { createHash, createHmac } from 'node:crypto';
import { Readable } from 'node:stream';
import type { MediaStorageProvider, MediaUploadGrant, StoredMediaObject } from './media-storage.provider';

interface R2Config {
  readonly accountId: string;
  readonly bucketName: string;
  readonly accessKeyId: string;
  readonly secretAccessKey: string;
  readonly endpoint?: string;
}
type FetchLike = typeof fetch;

const EMPTY_SHA256 = createHash('sha256').update('').digest('hex');
const MAX_OBJECT_BYTES = 100 * 1024 * 1024;
const OBJECT_KEY = /^media\/[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}\/[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function sha256(value: string): string {
  return createHash('sha256').update(value, 'utf8').digest('hex');
}
function hmac(key: Buffer | string, value: string): Buffer {
  return createHmac('sha256', key).update(value, 'utf8').digest();
}
function encode(value: string): string {
  return encodeURIComponent(value).replace(/[!'()*]/g, (character) =>
    `%${character.charCodeAt(0).toString(16).toUpperCase()}`);
}
function canonicalQuery(values: Record<string, string>): string {
  return Object.entries(values)
    .map(([key, value]) => [encode(key), encode(value)] as const)
    .sort(([aKey, aValue], [bKey, bValue]) => aKey.localeCompare(bKey) || aValue.localeCompare(bValue))
    .map(([key, value]) => `${key}=${value}`)
    .join('&');
}
function amzTimestamp(date: Date): { readonly date: string; readonly day: string } {
  const compact = date.toISOString().replace(/[:-]|\.\d{3}/g, '');
  return { date: compact, day: compact.slice(0, 8) };
}
function signingKey(secret: string, day: string): Buffer {
  const dateKey = hmac(`AWS4${secret}`, day);
  const regionKey = hmac(dateKey, 'auto');
  const serviceKey = hmac(regionKey, 's3');
  return hmac(serviceKey, 'aws4_request');
}
function safeObjectKey(value: string): string {
  if (!OBJECT_KEY.test(value)) throw new Error('Refusing an object key outside the FYNX owner-scoped media namespace.');
  return value;
}

/**
 * Cloudflare R2's S3-compatible adapter. Uses Node's built-in crypto/fetch so
 * the backend does not need a second SDK or a different credential format.
 *
 * Upload size is checked against the persisted exact byte count after upload;
 * S3-compatible presigned PUT does not provide a portable signed size ceiling.
 * The upload URL binds content-type and SHA-256, and MediaService rejects and
 * schedules deletion for any object whose HEAD metadata does not match.
 */
export class CloudflareR2StorageProvider implements MediaStorageProvider {
  readonly providerId = 'cloudflare-r2' as const;
  private readonly endpoint: URL;

  constructor(
    private readonly config: R2Config,
    private readonly request: FetchLike = fetch,
    private readonly clock: () => Date = () => new Date(),
  ) {
    if (!/^[a-f0-9]{32}$/i.test(config.accountId)) throw new Error('R2_ACCOUNT_ID must be a 32-character Cloudflare account ID.');
    if (!/^[a-z0-9][a-z0-9-]{1,61}[a-z0-9]$/i.test(config.bucketName)) throw new Error('R2_BUCKET_NAME is invalid.');
    if (!config.accessKeyId.trim() || !config.secretAccessKey.trim()) throw new Error('R2 credentials are required.');
    this.endpoint = new URL(config.endpoint ?? `https://${config.accountId}.r2.cloudflarestorage.com`);
    if (this.endpoint.protocol !== 'https:' || this.endpoint.hostname !== `${config.accountId}.r2.cloudflarestorage.com` ||
        this.endpoint.username || this.endpoint.password || this.endpoint.search || this.endpoint.hash ||
        (this.endpoint.pathname !== '/' && this.endpoint.pathname !== '')) {
      throw new Error('R2_ENDPOINT must be the HTTPS S3 endpoint for the configured Cloudflare account.');
    }
  }

  private objectUrl(key: string): URL {
    safeObjectKey(key);
    const url = new URL(this.endpoint.toString());
    url.pathname = `/${encode(this.config.bucketName)}/${key.split('/').map(encode).join('/')}`;
    return url;
  }

  private authorization(method: string, url: URL, headers: Record<string, string>, payloadHash: string): Record<string, string> {
    const timestamp = amzTimestamp(this.clock());
    const signed: Record<string, string> = { ...headers, host: url.host, 'x-amz-content-sha256': payloadHash, 'x-amz-date': timestamp.date };
    const names = Object.keys(signed).map((name) => name.toLowerCase()).sort();
    const canonicalHeaders = names.map((name) => `${name}:${signed[name]!.trim().replace(/\s+/g, ' ')}\n`).join('');
    const signedHeaders = names.join(';');
    const canonicalRequest = [method, url.pathname, url.searchParams.toString(), canonicalHeaders, signedHeaders, payloadHash].join('\n');
    const scope = `${timestamp.day}/auto/s3/aws4_request`;
    const stringToSign = ['AWS4-HMAC-SHA256', timestamp.date, scope, sha256(canonicalRequest)].join('\n');
    const signature = createHmac('sha256', signingKey(this.config.secretAccessKey, timestamp.day))
      .update(stringToSign, 'utf8').digest('hex');
    return {
      ...headers,
      'x-amz-content-sha256': payloadHash,
      'x-amz-date': timestamp.date,
      authorization: `AWS4-HMAC-SHA256 Credential=${this.config.accessKeyId}/${scope}, SignedHeaders=${signedHeaders}, Signature=${signature}`,
    };
  }

  private async signedRequest(method: string, key: string, extraHeaders: Record<string, string> = {}): Promise<Response> {
    const url = this.objectUrl(key);
    const headers = this.authorization(method, url, extraHeaders, EMPTY_SHA256);
    return this.request(url, { method, headers, redirect: 'error' });
  }

  private presign(method: string, key: string, expiresInSeconds: number, signedHeaders: Record<string, string>): string {
    const url = this.objectUrl(key);
    const timestamp = amzTimestamp(this.clock());
    const scope = `${timestamp.day}/auto/s3/aws4_request`;
    const normalizedHeaders: Record<string, string> = { ...signedHeaders, host: url.host };
    const names = Object.keys(normalizedHeaders).map((name) => name.toLowerCase()).sort();
    const canonicalHeaders = names.map((name) =>
      `${name}:${normalizedHeaders[name]!.trim().replace(/\s+/g, ' ')}\n`).join('');
    const signedHeaderNames = names.join(';');
    const query = {
      'X-Amz-Algorithm': 'AWS4-HMAC-SHA256',
      'X-Amz-Credential': `${this.config.accessKeyId}/${scope}`,
      'X-Amz-Date': timestamp.date,
      'X-Amz-Expires': String(expiresInSeconds),
      'X-Amz-SignedHeaders': signedHeaderNames,
    };
    const queryString = canonicalQuery(query);
    const canonicalRequest = [method, url.pathname, queryString, canonicalHeaders, signedHeaderNames, 'UNSIGNED-PAYLOAD'].join('\n');
    const stringToSign = ['AWS4-HMAC-SHA256', timestamp.date, scope, sha256(canonicalRequest)].join('\n');
    const signature = createHmac('sha256', signingKey(this.config.secretAccessKey, timestamp.day))
      .update(stringToSign, 'utf8').digest('hex');
    return `${url.origin}${url.pathname}?${queryString}&X-Amz-Signature=${signature}`;
  }

  async createUploadGrant(input: {
    readonly objectKey: string;
    readonly contentType: string;
    readonly maximumSizeBytes: number;
    readonly checksumSha256: string;
    readonly expiresInSeconds: number;
  }): Promise<MediaUploadGrant> {
    if (!Number.isSafeInteger(input.maximumSizeBytes) || input.maximumSizeBytes < 1 ||
        !/^[0-9a-f]{64}$/i.test(input.checksumSha256) ||
        !Number.isInteger(input.expiresInSeconds) || input.expiresInSeconds < 1 || input.expiresInSeconds > 600 ||
        !/^[a-z0-9.+-]+\/[a-z0-9.+-]+$/i.test(input.contentType)) {
      throw new Error('Invalid R2 upload grant request.');
    }
    const checksum = Buffer.from(input.checksumSha256, 'hex').toString('base64');
    const headers = {
      'content-type': input.contentType,
      // R2 user metadata is signed into the grant; the server still hashes the
      // downloaded bytes independently instead of trusting this client value.
      'x-amz-meta-fynx-sha256': input.checksumSha256.toLowerCase(),
      'x-amz-meta-fynx-size': String(input.maximumSizeBytes),
    };
    const url = this.presign('PUT', input.objectKey, input.expiresInSeconds, headers);
    const expiresAt = new Date(this.clock().getTime() + input.expiresInSeconds * 1000).toISOString();
    return { url, headers, expiresAt };
  }

  async inspectObject(objectKey: string): Promise<StoredMediaObject> {
    const response = await this.signedRequest('HEAD', objectKey);
    if (response.status === 404) return { exists: false };
    if (!response.ok) throw new Error(`R2 object metadata request failed with HTTP ${response.status}.`);
    const rawSize = response.headers.get('content-length');
    const size = rawSize === null ? Number.NaN : Number(rawSize);
    const contentType = response.headers.get('content-type')?.split(';', 1)[0]?.trim().toLowerCase() || undefined;
    if (!Number.isSafeInteger(size) || size < 1 || size > MAX_OBJECT_BYTES) {
      return { exists: true, contentType, sizeBytes: Number.isSafeInteger(size) ? size : undefined };
    }
    // R2's S3 checksum feature matrix does not guarantee FULL_OBJECT SHA-256
    // for every upload mode. Re-read and hash the actual object bytes instead.
    const stream = await this.openObjectStream(objectKey);
    const digest = createHash('sha256');
    let bytes = 0;
    for await (const chunk of stream) {
      const buffer = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk as Uint8Array);
      bytes += buffer.length;
      if (bytes > size || bytes > MAX_OBJECT_BYTES) {
        stream.destroy();
        return { exists: true, contentType, sizeBytes: size };
      }
      digest.update(buffer);
    }
    return {
      exists: true,
      contentType,
      sizeBytes: bytes === size ? bytes : size,
      checksumSha256: bytes === size ? digest.digest('hex') : undefined,
    };
  }

  async openObjectStream(objectKey: string): Promise<Readable> {
    const response = await this.signedRequest('GET', objectKey);
    if (!response.ok || !response.body) throw new Error(`R2 object read failed with HTTP ${response.status}.`);
    return Readable.fromWeb(response.body as import('node:stream/web').ReadableStream<Uint8Array>);
  }

  async createDownloadGrant(input: { readonly objectKey: string; readonly expiresInSeconds: number }): Promise<{ readonly url: string; readonly expiresAt: string }> {
    if (!Number.isInteger(input.expiresInSeconds) || input.expiresInSeconds < 1 || input.expiresInSeconds > 600) {
      throw new Error('Invalid R2 download grant expiry.');
    }
    const url = this.presign('GET', input.objectKey, input.expiresInSeconds, {});
    return { url, expiresAt: new Date(this.clock().getTime() + input.expiresInSeconds * 1000).toISOString() };
  }

  async deleteObject(objectKey: string): Promise<void> {
    const response = await this.signedRequest('DELETE', objectKey);
    if (response.status === 404 || response.ok) return;
    throw new Error(`R2 object deletion failed with HTTP ${response.status}.`);
  }
}

export function createR2StorageProviderFromEnv(source: NodeJS.ProcessEnv = process.env): CloudflareR2StorageProvider | null {
  const selected = (source.MEDIA_STORAGE_PROVIDER ?? '').trim().toLowerCase();
  if (!selected || !['r2', 'cloudflare-r2'].includes(selected)) return null;
  const required: Record<string, string | undefined> = {
    R2_ACCOUNT_ID: source.R2_ACCOUNT_ID,
    R2_BUCKET_NAME: source.R2_BUCKET_NAME,
    R2_ACCESS_KEY_ID: source.R2_ACCESS_KEY_ID,
    R2_SECRET_ACCESS_KEY: source.R2_SECRET_ACCESS_KEY,
  };
  const missing = Object.entries(required).filter(([, value]) => !value?.trim()).map(([name]) => name);
  if (missing.length) throw new Error(`Cloudflare R2 is selected but required configuration is missing: ${missing.join(', ')}.`);
  const accountId = source.R2_ACCOUNT_ID!.trim();
  const endpoint = (source.R2_ENDPOINT ?? `https://${accountId}.r2.cloudflarestorage.com`).trim();
  return new CloudflareR2StorageProvider({
    accountId,
    bucketName: source.R2_BUCKET_NAME!.trim(),
    accessKeyId: source.R2_ACCESS_KEY_ID!.trim(),
    secretAccessKey: source.R2_SECRET_ACCESS_KEY!.trim(),
    endpoint,
  });
}

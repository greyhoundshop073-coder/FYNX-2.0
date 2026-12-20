import { createHash } from 'node:crypto';
import { connect, type Socket } from 'node:net';
import type { MediaContentInspectionInput, MediaContentInspectionResult, MediaContentInspector } from './media-content-inspector';

export interface ClamAvInspectorConfig { readonly host: string; readonly port: number; readonly timeoutMs?: number; readonly maximumBytes?: number; }
const DEFAULT_MAXIMUM_BYTES = 100 * 1024 * 1024;
const PREFIX_LIMIT = 128 * 1024;

function sniff(bytes: Buffer): string | null {
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return 'image/jpeg';
  if (bytes.length >= 8 && bytes.subarray(0, 8).equals(Buffer.from([137,80,78,71,13,10,26,10]))) return 'image/png';
  if (bytes.length >= 12 && bytes.toString('ascii', 0, 4) === 'RIFF' && bytes.toString('ascii', 8, 12) === 'WEBP') return 'image/webp';
  if (bytes.length >= 12 && bytes.toString('ascii', 4, 8) === 'ftyp') {
    const brands = [bytes.toString('ascii', 8, 12), ...Array.from({length: Math.max(0, Math.min(24, Math.floor((bytes.length - 16) / 4)))}, (_, i) => bytes.toString('ascii', 16 + i * 4, 20 + i * 4))];
    if (brands.some((brand) => ['avif', 'avis'].includes(brand))) return 'image/avif';
    if (brands.some((brand) => ['M4A ', 'M4B ', 'M4P '].includes(brand))) return 'audio/mp4';
    if (brands.some((brand) => ['isom','iso2','mp41','mp42','avc1','M4V ','qt  '].includes(brand))) return 'video/mp4';
    return null;
  }
  if (bytes.length >= 4 && bytes.toString('ascii', 0, 4) === 'OggS') {
    const sample = bytes.toString('latin1', 0, Math.min(bytes.length, PREFIX_LIMIT));
    return sample.includes('OpusHead') || sample.includes('vorbis') ? 'audio/ogg' : null;
  }
  if (bytes.length >= 4 && bytes.subarray(0, 4).equals(Buffer.from([0x1a, 0x45, 0xdf, 0xa3]))) {
    const sample = bytes.toString('latin1', 0, Math.min(bytes.length, PREFIX_LIMIT));
    if (!sample.includes('webm')) return null;
    if (sample.includes('V_VP8') || sample.includes('V_VP9') || sample.includes('V_AV1')) return 'video/webm';
    if (sample.includes('A_OPUS') || sample.includes('A_VORBIS')) return 'audio/webm';
    return null;
  }
  if (bytes.length >= 3 && bytes.toString('ascii', 0, 3) === 'ID3') return 'audio/mpeg';
  if (bytes.length >= 2 && bytes[0] === 0xff && (bytes[1]! & 0xe0) === 0xe0) return 'audio/mpeg';
  return null;
}

function writeSocket(socket: Socket, data: Buffer): Promise<void> {
  return new Promise((resolve, reject) => {
    if (socket.destroyed) { reject(new Error('ClamAV connection closed.')); return; }
    if (socket.write(data)) { resolve(); return; }
    socket.once('drain', resolve);
    socket.once('error', reject);
  });
}

/** Scans and hashes the same private object stream using ClamAV clamd INSTREAM. */
export class ClamAvMediaContentInspector implements MediaContentInspector {
  private readonly timeoutMs: number;
  private readonly maximumBytes: number;
  constructor(private readonly config: ClamAvInspectorConfig) {
    if (!config.host.trim()) throw new Error('CLAMAV_HOST is required.');
    if (!Number.isInteger(config.port) || config.port < 1 || config.port > 65535) throw new Error('CLAMAV_PORT is invalid.');
    this.timeoutMs = config.timeoutMs ?? 30_000;
    this.maximumBytes = config.maximumBytes ?? DEFAULT_MAXIMUM_BYTES;
    if (!Number.isSafeInteger(this.timeoutMs) || this.timeoutMs < 1000) throw new Error('CLAMAV_TIMEOUT_MS is invalid.');
    if (!Number.isSafeInteger(this.maximumBytes) || this.maximumBytes < 1) throw new Error('Media inspection byte limit is invalid.');
  }

  async inspect(input: MediaContentInspectionInput): Promise<MediaContentInspectionResult> {
    const socket = connect({ host: this.config.host, port: this.config.port });
    socket.setTimeout(this.timeoutMs, () => socket.destroy(new Error('ClamAV scan timed out.')));
    const response = new Promise<string>((resolve, reject) => {
      let data = '';
      socket.setEncoding('utf8');
      socket.on('data', (chunk: string) => { data += chunk; if (data.includes('\0') || data.endsWith('\n')) resolve(data); });
      socket.once('error', reject);
      socket.once('close', () => { if (!data) reject(new Error('ClamAV closed without a scan result.')); });
    });
    void response.catch(() => undefined);
    try {
      await new Promise<void>((resolve, reject) => { socket.once('connect', resolve); socket.once('error', reject); });
      await writeSocket(socket, Buffer.from('zINSTREAM\0', 'ascii'));
      const hash = createHash('sha256');
      let size = 0;
      let prefix = Buffer.alloc(0);
      for await (const raw of await input.openObjectStream()) {
        const chunk = Buffer.isBuffer(raw) ? raw : Buffer.from(raw as Uint8Array);
        if (chunk.length === 0) continue;
        size += chunk.length;
        if (size > this.maximumBytes || size > input.declaredSizeBytes) {
          socket.destroy();
          return { decision: 'rejected' };
        }
        hash.update(chunk);
        if (prefix.length < PREFIX_LIMIT) prefix = Buffer.concat([prefix, chunk.subarray(0, PREFIX_LIMIT - prefix.length)]);
        const length = Buffer.allocUnsafe(4);
        length.writeUInt32BE(chunk.length, 0);
        await writeSocket(socket, length);
        await writeSocket(socket, chunk);
      }
      await writeSocket(socket, Buffer.alloc(4));
      const scanResult = await response;
      if (!scanResult.includes('stream: OK')) return { decision: 'rejected' };
      const checksum = hash.digest('hex');
      const contentType = sniff(prefix);
      if (!contentType || contentType !== input.declaredContentType.toLowerCase() ||
          size !== input.declaredSizeBytes || checksum !== input.expectedChecksumSha256.toLowerCase()) {
        return { decision: 'rejected' };
      }
      return { decision: 'clean', detectedContentType: contentType, sizeBytes: size, checksumSha256: checksum };
    } finally {
      socket.destroy();
    }
  }
}

export function createClamAvInspectorFromEnv(source: NodeJS.ProcessEnv = process.env): ClamAvMediaContentInspector | null {
  const host = source.CLAMAV_HOST?.trim();
  if (!host) return null;
  return new ClamAvMediaContentInspector({
    host,
    port: Number(source.CLAMAV_PORT ?? '3310'),
    timeoutMs: Number(source.CLAMAV_TIMEOUT_MS ?? '30000'),
    maximumBytes: DEFAULT_MAXIMUM_BYTES,
  });
}

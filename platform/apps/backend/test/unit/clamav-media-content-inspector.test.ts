import { createServer, type Server } from 'node:net';
import { createHash } from 'node:crypto';
import { Readable } from 'node:stream';
import { ClamAvMediaContentInspector } from '../../src/modules/media/clamav-media-content-inspector';

async function fakeClamAv(result: string): Promise<{ server: Server; port: number }> {
  const server = createServer((socket) => {
    let buffer = Buffer.alloc(0);
    let started = false;
    socket.on('data', (chunk) => {
      buffer = Buffer.concat([buffer, chunk]);
      if (!started) {
        const marker = Buffer.from('zINSTREAM\0');
        const index = buffer.indexOf(marker);
        if (index < 0) return;
        buffer = buffer.subarray(index + marker.length);
        started = true;
      }
      while (buffer.length >= 4) {
        const length = buffer.readUInt32BE(0);
        if (buffer.length < 4 + length) return;
        buffer = buffer.subarray(4 + length);
        if (length === 0) { socket.end(result); return; }
      }
    });
  });
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const address = server.address();
  if (!address || typeof address === 'string') throw new Error('Test ClamAV server did not bind.');
  return { server, port: address.port };
}

describe('ClamAV media content inspector', () => {
  const jpeg = Buffer.from([0xff,0xd8,0xff,0xe0,0x00,0x10,0x4a,0x46,0x49,0x46,0x00]);
  const checksum = createHash('sha256').update(jpeg).digest('hex');
  const input = () => ({
    providerId: 'cloudflare-r2' as const,
    objectKey: 'media/00000000-0000-4000-8000-000000000001/00000000-0000-4000-8000-000000000002',
    openObjectStream: async () => Readable.from([jpeg]),
    purpose: 'avatar',
    mediaKind: 'image' as const,
    declaredContentType: 'image/jpeg',
    declaredSizeBytes: jpeg.length,
    expectedChecksumSha256: checksum,
  });

  it('approves only matching bytes after ClamAV returns stream OK', async () => {
    const scanner = await fakeClamAv('stream: OK\0');
    try {
      const inspector = new ClamAvMediaContentInspector({ host: '127.0.0.1', port: scanner.port });
      await expect(inspector.inspect(input())).resolves.toEqual({
        decision: 'clean', detectedContentType: 'image/jpeg', sizeBytes: jpeg.length, checksumSha256: checksum,
      });
    } finally { await new Promise<void>((resolve) => scanner.server.close(() => resolve())); }
  });

  it('rejects malware findings', async () => {
    const scanner = await fakeClamAv('stream: Eicar-Test-Signature FOUND\0');
    try {
      const inspector = new ClamAvMediaContentInspector({ host: '127.0.0.1', port: scanner.port });
      await expect(inspector.inspect(input())).resolves.toEqual({ decision: 'rejected' });
    } finally { await new Promise<void>((resolve) => scanner.server.close(() => resolve())); }
  });

  it('rejects a MIME mismatch even when the scanner reports clean', async () => {
    const scanner = await fakeClamAv('stream: OK\0');
    try {
      const inspector = new ClamAvMediaContentInspector({ host: '127.0.0.1', port: scanner.port });
      await expect(inspector.inspect({ ...input(), declaredContentType: 'image/png' })).resolves.toEqual({ decision: 'rejected' });
    } finally { await new Promise<void>((resolve) => scanner.server.close(() => resolve())); }
  });
});

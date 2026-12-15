import type { Readable } from 'node:stream';
import type { MediaStorageProviderId } from './media-storage.provider';

/**
 * Server-side trust boundary for inspecting private object bytes.
 * Implementations must consume openObjectStream to sniff the actual content
 * type, compute size/SHA-256 and run the approved malware/active-content policy
 * before returning decision='clean'. Metadata or client claims alone cannot
 * mark an asset ready. The stream is private and is never sent to the client.
 */
export interface MediaContentInspectionInput {
  readonly providerId: MediaStorageProviderId;
  readonly objectKey: string;
  readonly openObjectStream: () => Promise<Readable>;
  readonly purpose: string;
  readonly mediaKind: 'image' | 'video' | 'audio';
  readonly declaredContentType: string;
  readonly declaredSizeBytes: number;
  readonly expectedChecksumSha256: string;
}

export type MediaContentInspectionResult =
  | {
      readonly decision: 'clean';
      readonly detectedContentType: string;
      readonly sizeBytes: number;
      readonly checksumSha256: string;
    }
  | { readonly decision: 'rejected' };

export interface MediaContentInspector {
  inspect(input: MediaContentInspectionInput): Promise<MediaContentInspectionResult>;
}

export const MEDIA_CONTENT_INSPECTOR = Symbol('MEDIA_CONTENT_INSPECTOR');

import type { MediaStorageProvider, MediaStorageProviderId } from './media-storage.provider';

/**
 * Server-side trust boundary for inspecting private object bytes.
 * Implementations must read the object from the selected private store, sniff
 * its real content type, enforce size/checksum and run the approved malware/
 * active-content policy before returning decision='clean'. No client value
 * alone is sufficient to mark an asset ready.
 */
export interface MediaContentInspectionInput {
  readonly storage: MediaStorageProvider;
  readonly objectKey: string;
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

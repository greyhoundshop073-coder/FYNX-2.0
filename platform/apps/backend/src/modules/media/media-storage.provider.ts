import type { Readable } from 'node:stream';

export type MediaStorageProviderId='cloudflare-r2'|'neon-object-storage';
export interface MediaUploadGrant { readonly url:string; readonly headers:Readonly<Record<string,string>>; readonly expiresAt:string; }
export interface StoredMediaObject { readonly exists:boolean; readonly contentType?:string; readonly sizeBytes?:number; readonly checksumSha256?:string; }
export interface MediaStorageProvider {
 readonly providerId:MediaStorageProviderId;
 createUploadGrant(input:{readonly objectKey:string;readonly contentType:string;readonly maximumSizeBytes:number;readonly checksumSha256:string;readonly expiresInSeconds:number}):Promise<MediaUploadGrant>;
 inspectObject(objectKey:string):Promise<StoredMediaObject>;
 /** Opens a private server-side stream; callers must never expose this to a client. */
 openObjectStream(objectKey:string):Promise<Readable>;
 createDownloadGrant(input:{readonly objectKey:string;readonly expiresInSeconds:number}):Promise<{readonly url:string;readonly expiresAt:string}>;
 deleteObject(objectKey:string):Promise<void>;
}
export const MEDIA_STORAGE_PROVIDER=Symbol('MEDIA_STORAGE_PROVIDER');

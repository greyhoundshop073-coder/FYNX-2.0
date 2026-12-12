export type MediaPurpose='avatar'|'profile_cover'|'feed_post'|'message_attachment'|'marketplace_listing'|'business_profile'|'support_attachment';
export type MediaKind='image'|'video'|'audio';
export interface MediaUploadRequest { readonly purpose:unknown; readonly contentType:unknown; readonly sizeBytes:unknown; readonly checksumSha256:unknown; }
export interface ValidatedMediaUpload {
 readonly purpose:MediaPurpose; readonly mediaKind:MediaKind; readonly contentType:string;
 readonly declaredSizeBytes:number; readonly maximumSizeBytes:number; readonly checksumSha256:string;
}
export const MEDIA_SIZE_LIMITS=Object.freeze({image:15*1024*1024,video:100*1024*1024,audio:25*1024*1024});
const SHA256=/^[0-9a-f]{64}$/i;
const MIME_TO_KIND:Readonly<Record<string,MediaKind>>=Object.freeze({
 'image/jpeg':'image','image/png':'image','image/webp':'image','image/avif':'image',
 'video/mp4':'video','video/webm':'video',
 'audio/mpeg':'audio','audio/mp4':'audio','audio/ogg':'audio','audio/webm':'audio',
});
const PURPOSE_KINDS:Readonly<Record<MediaPurpose,readonly MediaKind[]>>=Object.freeze({
 avatar:['image'],profile_cover:['image'],feed_post:['image','video'],
 message_attachment:['image','video','audio'],marketplace_listing:['image','video'],
 business_profile:['image'],support_attachment:['image','audio'],
});
export class MediaPolicyError extends Error {
 constructor(message:string){super(message);this.name='MediaPolicyError';}
}
export function validateMediaUpload(input:MediaUploadRequest):ValidatedMediaUpload {
 if(typeof input.purpose!=='string'||!Object.hasOwn(PURPOSE_KINDS,input.purpose))
  throw new MediaPolicyError('The requested media purpose is not supported.');
 if(typeof input.contentType!=='string') throw new MediaPolicyError('A supported media content type is required.');
 const contentType=input.contentType.split(';',1)[0]?.trim().toLowerCase()??'';
 const mediaKind=MIME_TO_KIND[contentType];
 if(!mediaKind) throw new MediaPolicyError('This file type is not supported.');
 const purpose=input.purpose as MediaPurpose;
 if(!PURPOSE_KINDS[purpose].includes(mediaKind)) throw new MediaPolicyError('This media type is not allowed for the selected purpose.');
 if(typeof input.sizeBytes!=='number'||!Number.isSafeInteger(input.sizeBytes)||input.sizeBytes<=0)
  throw new MediaPolicyError('The file size must be a positive whole number of bytes.');
 const maximumSizeBytes=MEDIA_SIZE_LIMITS[mediaKind];
 if(input.sizeBytes>maximumSizeBytes) throw new MediaPolicyError(`This ${mediaKind} file exceeds the allowed ${Math.floor(maximumSizeBytes/1048576)} MB limit.`);
 if(typeof input.checksumSha256!=='string'||!SHA256.test(input.checksumSha256))
  throw new MediaPolicyError('A valid SHA-256 checksum is required for media upload integrity.');
 const checksumSha256=input.checksumSha256.toLowerCase();
 return {purpose,mediaKind,contentType,declaredSizeBytes:input.sizeBytes,maximumSizeBytes,checksumSha256};
}

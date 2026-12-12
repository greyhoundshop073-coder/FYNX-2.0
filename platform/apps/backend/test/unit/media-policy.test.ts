import {describe,expect,it} from '@jest/globals';
import {MEDIA_SIZE_LIMITS,MediaPolicyError,validateMediaUpload} from '../../src/modules/media/media.policy';
describe('media upload policy',()=>{
 it('accepts allow-listed image, video and audio for valid purposes',()=>{
  expect(validateMediaUpload({purpose:'avatar',contentType:'IMAGE/WEBP',sizeBytes:1024})).toMatchObject({purpose:'avatar',mediaKind:'image',contentType:'image/webp',maximumSizeBytes:MEDIA_SIZE_LIMITS.image});
  expect(validateMediaUpload({purpose:'feed_post',contentType:'video/mp4',sizeBytes:1024}).mediaKind).toBe('video');
  expect(validateMediaUpload({purpose:'message_attachment',contentType:'audio/ogg',sizeBytes:1024}).mediaKind).toBe('audio');
 });
 it('rejects SVG, HTML, scripts, archives and unsupported content',()=>{
  for(const contentType of ['image/svg+xml','text/html','application/javascript','application/zip'])
   expect(()=>validateMediaUpload({purpose:'feed_post',contentType,sizeBytes:1024})).toThrow(MediaPolicyError);
 });
 it('rejects mismatched purposes and invalid/oversized sizes',()=>{
  expect(()=>validateMediaUpload({purpose:'avatar',contentType:'video/mp4',sizeBytes:1024})).toThrow('not allowed');
  for(const sizeBytes of [0,-1,1.5,Number.MAX_SAFE_INTEGER+1,'1024',MEDIA_SIZE_LIMITS.image+1])
   expect(()=>validateMediaUpload({purpose:'feed_post',contentType:'image/jpeg',sizeBytes})).toThrow(MediaPolicyError);
 });
});

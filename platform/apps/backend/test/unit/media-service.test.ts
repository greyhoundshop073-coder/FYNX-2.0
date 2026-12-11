import {describe,expect,it,jest} from '@jest/globals';
import {MediaService} from '../../src/modules/media/media.service';
import type {MediaStorageProvider} from '../../src/modules/media/media-storage.provider';
const OWNER='00000000-0000-4000-8000-000000000001';
const fake:MediaStorageProvider={
 providerId:'cloudflare-r2',
 createUploadGrant:async()=>({url:'https://storage.example.test/upload',headers:{'content-type':'image/jpeg'},expiresAt:new Date(Date.now()+60_000).toISOString()}),
 inspectObject:async()=>({exists:true,contentType:'image/jpeg',sizeBytes:1000,checksumSha256:'a'.repeat(64)}),
 createDownloadGrant:async()=>({url:'https://storage.example.test/download',expiresAt:new Date(Date.now()+60_000).toISOString()}),
 deleteObject:async()=>undefined,
};
describe('MediaService provider gate',()=>{
 it('fails closed before database writes while no provider is verified',async()=>{
  const query=jest.fn(); const run=jest.fn();
  const service=new MediaService({query} as never,{run} as never,null);
  await expect(service.createUploadIntent(OWNER,{purpose:'feed_post',contentType:'image/jpeg',sizeBytes:1000})).rejects.toMatchObject({code:'SERVICE_UNAVAILABLE'});
  expect(query).not.toHaveBeenCalled(); expect(run).not.toHaveBeenCalled();
 });
 it('rejects an unsafe file type before contacting storage',async()=>{
  const createUploadGrant=jest.fn(fake.createUploadGrant);
  const storage={...fake,createUploadGrant};
  const service=new MediaService({query:jest.fn()} as never,{run:jest.fn()} as never,storage);
  await expect(service.createUploadIntent(OWNER,{purpose:'avatar',contentType:'image/svg+xml',sizeBytes:1000})).rejects.toMatchObject({code:'VALIDATION_FAILED'});
  expect(createUploadGrant).not.toHaveBeenCalled();
 });
});

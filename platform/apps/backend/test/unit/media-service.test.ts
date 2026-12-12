import {describe,expect,it,jest} from '@jest/globals';
import {MediaService} from '../../src/modules/media/media.service';
import type {MediaStorageProvider} from '../../src/modules/media/media-storage.provider';
const OWNER='00000000-0000-4000-8000-000000000001';
const input={purpose:'feed_post',contentType:'image/jpeg',sizeBytes:1000,checksumSha256:'a'.repeat(64)};
const fake:MediaStorageProvider={
 providerId:'cloudflare-r2',
 createUploadGrant:async()=>({url:'https://storage.example.test/upload',headers:{'content-type':'image/jpeg'},expiresAt:new Date(Date.now()+60_000).toISOString()}),
 inspectObject:async()=>({exists:true,contentType:'image/jpeg',sizeBytes:1000,checksumSha256:'a'.repeat(64)}),
 createDownloadGrant:async()=>({url:'https://storage.example.test/download',expiresAt:new Date(Date.now()+60_000).toISOString()}),
 deleteObject:async()=>undefined,
};
function make(storage:MediaStorageProvider|null){
 const txQuery=jest.fn(async(_sql:string,_values?:unknown[])=>({rows:[],rowCount:1}));
 const query=jest.fn(async(_sql:string,_values?:unknown[])=>({rows:[],rowCount:0}));
 const run=jest.fn(async(_options:{module:string},work:(tx:{query:typeof txQuery})=>Promise<{response:unknown}>)=>{
  const result=await work({query:txQuery});return {response:result.response,replayed:false};
 });
 return {service:new MediaService({query} as never,{run} as never,storage),query,txQuery,run};
}
describe('MediaService provider and lifecycle gates',()=>{
 it('fails closed before database writes while no provider is verified',async()=>{
  const fakeService=make(null);
  await expect(fakeService.service.createUploadIntent(OWNER,input)).rejects.toMatchObject({code:'SERVICE_UNAVAILABLE'});
  expect(fakeService.query).not.toHaveBeenCalled();expect(fakeService.run).not.toHaveBeenCalled();
 });
 it('rejects an unsafe file type before contacting storage',async()=>{
  const createUploadGrant=jest.fn(fake.createUploadGrant);
  const storage={...fake,createUploadGrant};
  const fakeService=make(storage);
  await expect(fakeService.service.createUploadIntent(OWNER,{...input,purpose:'avatar',contentType:'image/svg+xml'})).rejects.toMatchObject({code:'VALIDATION_FAILED'});
  expect(createUploadGrant).not.toHaveBeenCalled();
 });
 it('persists an owner-scoped upload intent and constrains the grant to the declared size',async()=>{
  const createUploadGrant=jest.fn(fake.createUploadGrant);
  const storage={...fake,createUploadGrant};
  const fakeService=make(storage);
  const result=await fakeService.service.createUploadIntent(OWNER,input);
  expect(result.uploadUrl).toBe('https://storage.example.test/upload');
  expect(result.assetId).toMatch(/^[0-9a-f-]{36}$/i);
  expect(createUploadGrant).toHaveBeenCalledWith(expect.objectContaining({
   objectKey:`media/${OWNER}/${result.assetId}`,
   contentType:'image/jpeg',
   maximumSizeBytes:1000,
   checksumSha256:'a'.repeat(64),
   expiresInSeconds:300,
  }));
  expect(fakeService.run).toHaveBeenCalledWith({module:'media'},expect.any(Function));
  expect(fakeService.txQuery.mock.calls[0]?.[0]).toContain('INSERT INTO media_assets');
  expect(fakeService.txQuery.mock.calls[0]?.[1]).toContain(OWNER);
  expect(fakeService.txQuery.mock.calls[0]?.[1]).toContain('cloudflare-r2');
  expect(fakeService.txQuery.mock.calls[0]?.[1]).toContain('a'.repeat(64));
 });
 it('rejects a non-HTTPS signed grant without creating database metadata',async()=>{
  const storage={...fake,createUploadGrant:async()=>({
   url:'http://storage.example.test/upload',headers:{},expiresAt:new Date(Date.now()+60_000).toISOString(),
  })};
  const fakeService=make(storage);
  await expect(fakeService.service.createUploadIntent(OWNER,input)).rejects.toMatchObject({code:'SERVICE_UNAVAILABLE'});
  expect(fakeService.run).not.toHaveBeenCalled();
 });
 it('rejects header-injection values in a signed grant',async()=>{
  const storage={...fake,createUploadGrant:async()=>({
   url:'https://storage.example.test/upload',headers:{'x-test':'safe\r\nAuthorization: Bearer secret'},
   expiresAt:new Date(Date.now()+60_000).toISOString(),
  })};
  const fakeService=make(storage);
  await expect(fakeService.service.createUploadIntent(OWNER,input)).rejects.toMatchObject({code:'SERVICE_UNAVAILABLE'});
  expect(fakeService.run).not.toHaveBeenCalled();
 });
 it('completes only when the stored SHA-256 digest matches the upload intent',async()=>{
  const fixture=make(fake);
  const assetId='00000000-0000-4000-8000-000000000099';
  fixture.query.mockResolvedValue({rows:[{id:assetId,storage_provider:'cloudflare-r2',object_key:'media/'+OWNER+'/'+assetId,content_type:'image/jpeg',declared_size_bytes:1000,expected_checksum_sha256:'a'.repeat(64),status:'upload_pending',upload_expires_at:new Date(Date.now()+60_000).toISOString()}],rowCount:1} as never);
  fixture.txQuery.mockResolvedValue({rows:[{status:'uploaded'}],rowCount:1} as never);
  await expect(fixture.service.completeUploadIntent(OWNER,assetId)).resolves.toMatchObject({assetId,status:'uploaded'});
  expect(fixture.txQuery.mock.calls[0]?.[0]).toContain("status='upload_pending' RETURNING status");
 });
 it.each([
  ['missing provider checksum',undefined],
  ['provider checksum mismatch','b'.repeat(64)],
 ])('rejects an upload with %s before marking it uploaded',async(_label,checksumSha256)=>{
  const deleteObject=jest.fn(async()=>undefined);
  const storage:MediaStorageProvider={...fake,deleteObject,inspectObject:async()=>({exists:true,contentType:'image/jpeg',sizeBytes:1000,checksumSha256})};
  const fixture=make(storage);
  const assetId='00000000-0000-4000-8000-000000000099';
  fixture.query.mockResolvedValue({rows:[{id:assetId,storage_provider:'cloudflare-r2',object_key:'media/'+OWNER+'/'+assetId,content_type:'image/jpeg',declared_size_bytes:1000,expected_checksum_sha256:'a'.repeat(64),status:'upload_pending',upload_expires_at:new Date(Date.now()+60_000).toISOString()}],rowCount:1} as never);
  fixture.txQuery.mockResolvedValue({rows:[{id:assetId}],rowCount:1} as never);
  await expect(fixture.service.completeUploadIntent(OWNER,assetId)).rejects.toMatchObject({code:'VALIDATION_FAILED'});
  const [statusQuery,statusValues]=fixture.txQuery.mock.calls[0]??[];
  expect(statusQuery).toContain('UPDATE media_assets SET status=$3');
  expect(statusQuery).toContain('AND status=$4 RETURNING id');
  expect(statusValues).toEqual([assetId,OWNER,'rejected','upload_pending']);
  expect(deleteObject).toHaveBeenCalledWith('media/'+OWNER+'/'+assetId);
 });

 it('does not report completion when a concurrent state transition wins the conditional update',async()=>{
  const fixture=make(fake);
  const assetId='00000000-0000-4000-8000-000000000099';
  fixture.query.mockResolvedValue({rows:[{id:assetId,storage_provider:'cloudflare-r2',object_key:'media/'+OWNER+'/'+assetId,content_type:'image/jpeg',declared_size_bytes:1000,expected_checksum_sha256:'a'.repeat(64),status:'upload_pending',upload_expires_at:new Date(Date.now()+60_000).toISOString()}],rowCount:1} as never);
  fixture.txQuery.mockResolvedValue({rows:[],rowCount:0} as never);
  await expect(fixture.service.completeUploadIntent(OWNER,assetId)).rejects.toMatchObject({code:'CONFLICT'});
  expect(fixture.txQuery.mock.calls[0]?.[0]).toContain("status='upload_pending' RETURNING status");
 });


 it('creates a short-lived signed download grant only for an owner-scoped ready asset',async()=>{
  const createDownloadGrant=jest.fn(fake.createDownloadGrant);
  const fixture=make({...fake,createDownloadGrant});
  const assetId='00000000-0000-4000-8000-000000000099';
  fixture.query.mockResolvedValue({rows:[{id:assetId,storage_provider:'cloudflare-r2',object_key:'media/'+OWNER+'/'+assetId,content_type:'image/jpeg',declared_size_bytes:1000,expected_checksum_sha256:'a'.repeat(64),status:'ready',upload_expires_at:new Date(Date.now()+60_000).toISOString()}],rowCount:1} as never);
  await expect(fixture.service.createDownloadGrant(OWNER,assetId)).resolves.toMatchObject({url:'https://storage.example.test/download'});
  expect(createDownloadGrant).toHaveBeenCalledWith({objectKey:'media/'+OWNER+'/'+assetId,expiresInSeconds:300});
  expect(fixture.query.mock.calls[0]?.[0]).toContain('owner_user_id=$2');
 });
 it('refuses signed downloads until processing has marked the asset ready',async()=>{
  const createDownloadGrant=jest.fn(fake.createDownloadGrant);
  const fixture=make({...fake,createDownloadGrant});
  fixture.query.mockResolvedValue({rows:[{id:'00000000-0000-4000-8000-000000000099',storage_provider:'cloudflare-r2',object_key:'media/'+OWNER+'/00000000-0000-4000-8000-000000000099',content_type:'image/jpeg',declared_size_bytes:1000,expected_checksum_sha256:'a'.repeat(64),status:'uploaded',upload_expires_at:new Date(Date.now()+60_000).toISOString()}],rowCount:1} as never);
  await expect(fixture.service.createDownloadGrant(OWNER,'00000000-0000-4000-8000-000000000099')).rejects.toMatchObject({code:'CONFLICT'});
  expect(createDownloadGrant).not.toHaveBeenCalled();
 });
 it('does not reveal or sign an asset owned by another user',async()=>{
  const createDownloadGrant=jest.fn(fake.createDownloadGrant);
  const fixture=make({...fake,createDownloadGrant});
  fixture.query.mockResolvedValue({rows:[],rowCount:0} as never);
  await expect(fixture.service.createDownloadGrant(OWNER,'00000000-0000-4000-8000-000000000099')).rejects.toMatchObject({code:'NOT_FOUND'});
  expect(createDownloadGrant).not.toHaveBeenCalled();
 });
 it('rejects an unsafe or expired signed download grant',async()=>{
  const fixture=make({...fake,createDownloadGrant:async()=>({url:'http://storage.example.test/download',expiresAt:new Date(Date.now()+60_000).toISOString()})});
  fixture.query.mockResolvedValue({rows:[{id:'00000000-0000-4000-8000-000000000099',storage_provider:'cloudflare-r2',object_key:'media/'+OWNER+'/00000000-0000-4000-8000-000000000099',content_type:'image/jpeg',declared_size_bytes:1000,expected_checksum_sha256:'a'.repeat(64),status:'ready',upload_expires_at:new Date(Date.now()+60_000).toISOString()}],rowCount:1} as never);
  await expect(fixture.service.createDownloadGrant(OWNER,'00000000-0000-4000-8000-000000000099')).rejects.toMatchObject({code:'SERVICE_UNAVAILABLE'});
 });
 it('deletes storage before marking an owner-scoped asset deleted and is idempotent',async()=>{
  const deleteObject=jest.fn(async()=>undefined);
  const fixture=make({...fake,deleteObject});
  const assetId='00000000-0000-4000-8000-000000000099';
  const objectKey='media/'+OWNER+'/'+assetId;
  fixture.query.mockResolvedValue({rows:[{id:assetId,storage_provider:'cloudflare-r2',object_key:objectKey,content_type:'image/jpeg',declared_size_bytes:1000,expected_checksum_sha256:'a'.repeat(64),status:'ready',upload_expires_at:new Date(Date.now()+60_000).toISOString()}],rowCount:1} as never);
  fixture.txQuery.mockResolvedValue({rows:[{id:assetId}],rowCount:1} as never);
  await expect(fixture.service.deleteAsset(OWNER,assetId)).resolves.toMatchObject({assetId,status:'deleted'});
  expect(deleteObject).toHaveBeenCalledWith(objectKey);
  expect(fixture.txQuery).toHaveBeenCalledTimes(2);
  expect(fixture.txQuery.mock.calls[0]?.[0]).toContain('status=$4');
  expect(fixture.txQuery.mock.calls[1]?.[0]).toContain("status='delete_pending'");
  fixture.query.mockResolvedValue({rows:[{id:assetId,storage_provider:'cloudflare-r2',object_key:objectKey,content_type:'image/jpeg',declared_size_bytes:1000,expected_checksum_sha256:'a'.repeat(64),status:'deleted',upload_expires_at:new Date(Date.now()+60_000).toISOString()}],rowCount:1} as never);
  await expect(fixture.service.deleteAsset(OWNER,assetId)).resolves.toMatchObject({assetId,status:'deleted'});
  expect(deleteObject).toHaveBeenCalledTimes(1);
 });
 it('keeps deletion pending and retryable when the object store delete fails',async()=>{
  const deleteObject=jest.fn(async()=>{throw new Error('provider unavailable');});
  const fixture=make({...fake,deleteObject});
  const assetId='00000000-0000-4000-8000-000000000099';
  fixture.query.mockResolvedValue({rows:[{id:assetId,storage_provider:'cloudflare-r2',object_key:'media/'+OWNER+'/'+assetId,content_type:'image/jpeg',declared_size_bytes:1000,expected_checksum_sha256:'a'.repeat(64),status:'ready',upload_expires_at:new Date(Date.now()+60_000).toISOString()}],rowCount:1} as never);
  fixture.txQuery.mockResolvedValue({rows:[{id:assetId}],rowCount:1} as never);
  await expect(fixture.service.deleteAsset(OWNER,assetId)).rejects.toThrow('provider unavailable');
  expect(fixture.txQuery).toHaveBeenCalledTimes(1);
  expect(deleteObject).toHaveBeenCalledWith('media/'+OWNER+'/'+assetId);
 });
 it('does not delete storage for an asset owned by another user',async()=>{
  const deleteObject=jest.fn(async()=>undefined);
  const fixture=make({...fake,deleteObject});
  fixture.query.mockResolvedValue({rows:[],rowCount:0} as never);
  await expect(fixture.service.deleteAsset(OWNER,'00000000-0000-4000-8000-000000000099')).rejects.toMatchObject({code:'NOT_FOUND'});
  expect(deleteObject).not.toHaveBeenCalled();
 });
});

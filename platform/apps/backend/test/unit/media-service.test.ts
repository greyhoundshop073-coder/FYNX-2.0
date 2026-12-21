import {describe,expect,it,jest} from '@jest/globals';
import {Readable} from 'node:stream';
import {MediaService} from '../../src/modules/media/media.service';
import {MEDIA_ASSET_INSPECTION_REQUESTED_TOPIC} from '../../src/platform/events/platform-events';
import type {OutboxRecord} from '../../src/platform/outbox/outbox.service';
import type {MediaContentInspectionInput,MediaContentInspectionResult,MediaContentInspector} from '../../src/modules/media/media-content-inspector';
import type {MediaStorageProvider} from '../../src/modules/media/media-storage.provider';
const OWNER='00000000-0000-4000-8000-000000000001';
const input={purpose:'feed_post',contentType:'image/jpeg',sizeBytes:1000,checksumSha256:'a'.repeat(64)};
const fake:MediaStorageProvider={
 providerId:'cloudflare-r2',
 createUploadGrant:async()=>({url:'https://storage.example.test/upload',headers:{'content-type':'image/jpeg'},expiresAt:new Date(Date.now()+60_000).toISOString()}),
 inspectObject:async()=>({exists:true,contentType:'image/jpeg',sizeBytes:1000,checksumSha256:'a'.repeat(64)}),
 openObjectStream:async()=>Readable.from([Buffer.from('synthetic fixture bytes')]),
 createDownloadGrant:async()=>({url:'https://storage.example.test/download',expiresAt:new Date(Date.now()+60_000).toISOString()}),
 deleteObject:async()=>undefined,
};
const fakeInspector:MediaContentInspector={
 inspect:jest.fn(async(_input:MediaContentInspectionInput):Promise<MediaContentInspectionResult>=>({decision:'clean',detectedContentType:'image/jpeg',sizeBytes:1000,checksumSha256:'a'.repeat(64)})),
};

function inspectionEvent(assetId:string):OutboxRecord {
 return {
  id:'00000000-0000-4000-8000-000000000088',
  topic:MEDIA_ASSET_INSPECTION_REQUESTED_TOPIC,
  payload:{assetId},
  headers:{},
  idempotencyKey:'media-inspection:'+assetId+':v1',
  status:'pending',
  attempts:0,
  availableAt:new Date(),
  lockedBy:null,
  lockedAt:null,
  leaseToken:null,
  lastError:null,
  createdAt:new Date(),
  deliveredAt:null,
 };
}

function make(storage:MediaStorageProvider|null,inspector:MediaContentInspector|null=fakeInspector){
 const txQuery=jest.fn(async(_sql:string,_values?:unknown[])=>({rows:[],rowCount:1}));
 const query=jest.fn(async(_sql:string,_values?:unknown[])=>({rows:[],rowCount:0}));
 type TestOutboxEvent={topic:string;payload:Record<string,unknown>;idempotencyKey:string;headers?:Record<string,string>};
 type TestWorkResult={response:unknown;events?:TestOutboxEvent[]};
 type TestWork=(tx:{query:typeof txQuery})=>Promise<TestWorkResult>;
 const events:TestOutboxEvent[]=[];
 const withTransaction=jest.fn(async(_module:string,work:(tx:{query:typeof txQuery})=>Promise<unknown>)=>work({query:txQuery}));
 const run=jest.fn(async(_options:{module:string},work:TestWork)=>{
  const result=await work({query:txQuery});events.push(...(result.events??[]));return {response:result.response,replayed:false};
 });
 return {service:new MediaService({query,withTransaction} as never,{run} as never,storage,inspector),query,txQuery,withTransaction,run,events};
}
describe('MediaService provider and lifecycle gates',()=>{
 it('fails closed before database writes while no provider is verified',async()=>{
  const fakeService=make(null);
  await expect(fakeService.service.createUploadIntent(OWNER,input)).rejects.toMatchObject({code:'SERVICE_UNAVAILABLE'});
  expect(fakeService.query).not.toHaveBeenCalled();expect(fakeService.run).not.toHaveBeenCalled();
 });
 it('does not request an upload grant unless the owner-scoped intent has been committed',async()=>{
  let prepared!:ReturnType<typeof make>;
  const createUploadGrant=jest.fn(async()=> {
    expect(prepared.txQuery.mock.calls[0]?.[0]).toContain('INSERT INTO media_assets');
    return {
      url:'https://storage.example.test/upload',headers:{'content-type':'image/jpeg'},
      expiresAt:new Date(Date.now()+60_000).toISOString(),
    };
  });
  const storage={...fake,createUploadGrant};
  prepared=make(storage);
  await expect(prepared.service.createUploadIntent(OWNER,input)).resolves.toMatchObject({uploadUrl:'https://storage.example.test/upload'});
  expect(prepared.txQuery.mock.calls[0]?.[0]).toContain('INSERT INTO media_assets');
  expect(prepared.txQuery.mock.calls[1]?.[0]).toContain('SET upload_expires_at=$3');
 });
 it('marks the pending intent failed when provider grant creation fails and never returns a URL',async()=>{
  const createUploadGrant=jest.fn(async()=>{throw new Error('provider unavailable');});
  const fixture=make({...fake,createUploadGrant});
  await expect(fixture.service.createUploadIntent(OWNER,input)).rejects.toMatchObject({code:'SERVICE_UNAVAILABLE'});
  expect(fixture.txQuery.mock.calls[0]?.[0]).toContain('INSERT INTO media_assets');
  expect(fixture.txQuery.mock.calls[1]?.[0]).toContain('SET status=$3');
  expect(fixture.txQuery.mock.calls[1]?.[1]).toEqual(expect.arrayContaining([OWNER,'failed','upload_pending']));
  expect(createUploadGrant).toHaveBeenCalledTimes(1);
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
 it('rejects a non-HTTPS signed grant and marks the persisted intent failed',async()=>{
  const deleteObject=jest.fn(async(_key:string):Promise<void>=>undefined);
  const storage={...fake,deleteObject,createUploadGrant:async()=>({
   url:'http://storage.example.test/upload',headers:{},expiresAt:new Date(Date.now()+60_000).toISOString(),
  })};
  const fixture=make(storage);
  await expect(fixture.service.createUploadIntent(OWNER,input)).rejects.toMatchObject({code:'SERVICE_UNAVAILABLE'});
  const insertValues=fixture.txQuery.mock.calls[0]?.[1] as unknown[];
  expect(fixture.txQuery.mock.calls[0]?.[0]).toContain('INSERT INTO media_assets');
  expect(fixture.txQuery.mock.calls[1]?.[0]).toContain('SET status=$3');
  expect(fixture.txQuery.mock.calls[1]?.[1]).toEqual([insertValues[0],OWNER,'failed','upload_pending']);
  expect(deleteObject).toHaveBeenCalledWith(insertValues[3]);
 });
 it('rejects header-injection values and marks the persisted intent failed',async()=>{
  const deleteObject=jest.fn(async(_key:string):Promise<void>=>undefined);
  const storage={...fake,deleteObject,createUploadGrant:async()=>({
   url:'https://storage.example.test/upload',
   headers:Object.fromEntries([['x-test','safe'+String.fromCharCode(13,10)+'Authorization: Bearer secret']]),
   expiresAt:new Date(Date.now()+60_000).toISOString(),
  })};
  const fixture=make(storage);
  await expect(fixture.service.createUploadIntent(OWNER,input)).rejects.toMatchObject({code:'SERVICE_UNAVAILABLE'});
  const insertValues=fixture.txQuery.mock.calls[0]?.[1] as unknown[];
  expect(fixture.txQuery.mock.calls[0]?.[0]).toContain('INSERT INTO media_assets');
  expect(fixture.txQuery.mock.calls[1]?.[0]).toContain('SET status=$3');
  expect(fixture.txQuery.mock.calls[1]?.[1]).toEqual([insertValues[0],OWNER,'failed','upload_pending']);
  expect(deleteObject).toHaveBeenCalledWith(insertValues[3]);
 });
 it('completes only when the stored SHA-256 digest matches the upload intent',async()=>{
  const fixture=make(fake);
  const assetId='00000000-0000-4000-8000-000000000099';
  fixture.query.mockResolvedValue({rows:[{id:assetId,storage_provider:'cloudflare-r2',object_key:'media/'+OWNER+'/'+assetId,content_type:'image/jpeg',declared_size_bytes:1000,expected_checksum_sha256:'a'.repeat(64),status:'upload_pending',upload_expires_at:new Date(Date.now()+60_000).toISOString()}],rowCount:1} as never);
  fixture.txQuery.mockResolvedValue({rows:[{status:'uploaded'}],rowCount:1} as never);
  await expect(fixture.service.completeUploadIntent(OWNER,assetId)).resolves.toMatchObject({assetId,status:'uploaded'});
  expect(fixture.txQuery.mock.calls[0]?.[0]).toContain("AND status='upload_pending'");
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
  expect(fixture.txQuery.mock.calls[0]?.[0]).toContain("AND status='upload_pending'");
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
  expect(fixture.txQuery.mock.calls[0]?.[0]).toContain('storage_cleanup_pending = true');
  expect(fixture.txQuery.mock.calls[0]?.[0]).toContain('status=$3');
  expect(fixture.txQuery.mock.calls[1]?.[0]).toContain("status='delete_pending'");
  expect(fixture.txQuery.mock.calls[1]?.[0]).toContain('storage_cleanup_pending=false');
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
  expect(fixture.txQuery.mock.calls[0]?.[0]).toContain('storage_cleanup_pending = true');
  expect(deleteObject).toHaveBeenCalledWith('media/'+OWNER+'/'+assetId);
 });
 it('does not delete storage for an asset owned by another user',async()=>{
  const deleteObject=jest.fn(async()=>undefined);
  const fixture=make({...fake,deleteObject});
  fixture.query.mockResolvedValue({rows:[],rowCount:0} as never);
  await expect(fixture.service.deleteAsset(OWNER,'00000000-0000-4000-8000-000000000099')).rejects.toMatchObject({code:'NOT_FOUND'});
  expect(deleteObject).not.toHaveBeenCalled();
 });
 it('fails closed before issuing an upload grant when the trusted inspector is unconfigured',async()=>{
  const createUploadGrant=jest.fn(fake.createUploadGrant);
  const fixture=make({...fake,createUploadGrant},null);
  await expect(fixture.service.createUploadIntent(OWNER,input)).rejects.toMatchObject({code:'SERVICE_UNAVAILABLE'});
  expect(createUploadGrant).not.toHaveBeenCalled();
  expect(fixture.run).not.toHaveBeenCalled();
 });
 it('commits the uploaded transition and inspection request in one unit of work',async()=>{
  const fixture=make(fake);
  const assetId='00000000-0000-4000-8000-000000000099';
  fixture.query.mockResolvedValue({rows:[{id:assetId,storage_provider:'cloudflare-r2',object_key:'media/'+OWNER+'/'+assetId,purpose:'feed_post',media_kind:'image',content_type:'image/jpeg',declared_size_bytes:1000,expected_checksum_sha256:'a'.repeat(64),size_bytes:null,checksum_sha256:null,status:'upload_pending',upload_expires_at:new Date(Date.now()+60_000).toISOString()}],rowCount:1} as never);
  fixture.txQuery.mockResolvedValue({rows:[{status:'uploaded'}],rowCount:1} as never);
  await expect(fixture.service.completeUploadIntent(OWNER,assetId)).resolves.toMatchObject({assetId,status:'uploaded'});
  expect(fixture.events).toEqual([expect.objectContaining({
   topic:MEDIA_ASSET_INSPECTION_REQUESTED_TOPIC,
   payload:{assetId},
   idempotencyKey:'media-inspection:'+assetId+':v1',
  })]);
 });
 it('moves uploaded media through processing to ready only after clean byte inspection',async()=>{
  const fixture=make(fake);
  const assetId='00000000-0000-4000-8000-000000000099';
  fixture.txQuery
   .mockResolvedValueOnce({rows:[{id:assetId,owner_user_id:OWNER,storage_provider:'cloudflare-r2',object_key:'media/'+OWNER+'/'+assetId,purpose:'feed_post',media_kind:'image',content_type:'image/jpeg',declared_size_bytes:1000,expected_checksum_sha256:'a'.repeat(64),size_bytes:1000,checksum_sha256:'a'.repeat(64),status:'uploaded',upload_expires_at:new Date(Date.now()+60_000).toISOString()}],rowCount:1} as never)
   .mockResolvedValueOnce({rows:[{id:assetId}],rowCount:1} as never)
   .mockResolvedValueOnce({rows:[{id:assetId}],rowCount:1} as never);
  const event=inspectionEvent(assetId);
  await expect(fixture.service.consumeInspectionEvent(event)).resolves.toBeUndefined();
  expect(fixture.withTransaction).toHaveBeenCalledTimes(3);
  expect(fixture.txQuery.mock.calls[1]?.[0]).toContain('status=$2');
  expect(fixture.txQuery.mock.calls[1]?.[1]).toEqual([assetId,'uploaded','processing']);
  expect(fixture.txQuery.mock.calls[2]?.[1]).toEqual([assetId,'processing','ready']);
  expect(fakeInspector.inspect).toHaveBeenCalledWith(expect.objectContaining({
   providerId:'cloudflare-r2',
   openObjectStream:expect.any(Function),
   objectKey:'media/'+OWNER+'/'+assetId,
   declaredContentType:'image/jpeg',
   declaredSizeBytes:1000,
   expectedChecksumSha256:'a'.repeat(64),
  }));
 });
 it('rejects content whose inspected type or digest does not match and deletes the stored object',async()=>{
  const deleteObject=jest.fn(async()=>undefined);
  const inspector:MediaContentInspector={inspect:async()=>({decision:'clean',detectedContentType:'image/png',sizeBytes:1000,checksumSha256:'a'.repeat(64)})};
  const fixture=make({...fake,deleteObject},inspector);
  const assetId='00000000-0000-4000-8000-000000000099';
  fixture.txQuery
   .mockResolvedValueOnce({rows:[{id:assetId,owner_user_id:OWNER,storage_provider:'cloudflare-r2',object_key:'media/'+OWNER+'/'+assetId,purpose:'feed_post',media_kind:'image',content_type:'image/jpeg',declared_size_bytes:1000,expected_checksum_sha256:'a'.repeat(64),size_bytes:1000,checksum_sha256:'a'.repeat(64),status:'uploaded',upload_expires_at:new Date(Date.now()+60_000).toISOString()}],rowCount:1} as never)
   .mockResolvedValueOnce({rows:[{id:assetId}],rowCount:1} as never)
   .mockResolvedValueOnce({rows:[{id:assetId}],rowCount:1} as never);
  const event=inspectionEvent(assetId);
  await fixture.service.consumeInspectionEvent(event);
  expect(fixture.txQuery.mock.calls[2]?.[0]).toContain("SET status='rejected', storage_cleanup_pending=true");
  expect(fixture.txQuery.mock.calls[2]?.[1]).toEqual([assetId,'processing']);
  expect(deleteObject).toHaveBeenCalledWith('media/'+OWNER+'/'+assetId);
  expect(fixture.txQuery.mock.calls[3]?.[0]).toContain('SET storage_cleanup_pending=false');
 });
 it('leaves a failed inspection retryable in processing and completes on redelivery',async()=>{
  const inspect=jest.fn(async(_input:MediaContentInspectionInput):Promise<MediaContentInspectionResult>=>({
   decision:'clean',detectedContentType:'image/jpeg',sizeBytes:1000,checksumSha256:'a'.repeat(64),
  }));
  inspect.mockRejectedValueOnce(new Error('scanner temporarily unavailable'));
  const inspector:MediaContentInspector={inspect};
  const fixture=make(fake,inspector);
  const assetId='00000000-0000-4000-8000-000000000099';
  const uploaded={id:assetId,owner_user_id:OWNER,storage_provider:'cloudflare-r2',object_key:'media/'+OWNER+'/'+assetId,purpose:'feed_post',media_kind:'image',content_type:'image/jpeg',declared_size_bytes:1000,expected_checksum_sha256:'a'.repeat(64),size_bytes:1000,checksum_sha256:'a'.repeat(64),status:'uploaded',upload_expires_at:new Date(Date.now()+60_000).toISOString()};
  const event=inspectionEvent(assetId);
  fixture.txQuery
   .mockResolvedValueOnce({rows:[uploaded],rowCount:1} as never)
   .mockResolvedValueOnce({rows:[{id:assetId}],rowCount:1} as never);
  await expect(fixture.service.consumeInspectionEvent(event)).rejects.toThrow('scanner temporarily unavailable');
  const processing={...uploaded,status:'processing'};
  fixture.txQuery
   .mockResolvedValueOnce({rows:[processing],rowCount:1} as never)
   .mockResolvedValueOnce({rows:[{id:assetId}],rowCount:1} as never);
  await expect(fixture.service.consumeInspectionEvent(event)).resolves.toBeUndefined();
  expect(inspect).toHaveBeenCalledTimes(2);
  expect(fixture.txQuery.mock.calls[1]?.[1]).toEqual([assetId,'uploaded','processing']);
  expect(fixture.txQuery.mock.calls[3]?.[1]).toEqual([assetId,'processing','ready']);
 });

 it('retries rejected-object cleanup on outbox redelivery without re-running inspection',async()=>{
  const deleteObject=jest.fn(async(_objectKey:string):Promise<void>=>undefined);
  deleteObject.mockRejectedValueOnce(new Error('object cleanup temporarily unavailable'));
  deleteObject.mockResolvedValueOnce(undefined);
  const inspect=jest.fn(async(_input:MediaContentInspectionInput):Promise<MediaContentInspectionResult>=>({
   decision:'clean',detectedContentType:'image/jpeg',sizeBytes:1000,checksumSha256:'a'.repeat(64),
  }));
  const inspector:MediaContentInspector={inspect};
  const fixture=make({...fake,deleteObject},inspector);
  const assetId='00000000-0000-4000-8000-000000000099';
  const rejected={id:assetId,owner_user_id:OWNER,storage_provider:'cloudflare-r2',object_key:'media/'+OWNER+'/'+assetId,purpose:'feed_post',media_kind:'image',content_type:'image/jpeg',declared_size_bytes:1000,expected_checksum_sha256:'a'.repeat(64),size_bytes:1000,checksum_sha256:'a'.repeat(64),status:'rejected',upload_expires_at:new Date(Date.now()+60_000).toISOString()};
  const event=inspectionEvent(assetId);
  fixture.txQuery.mockResolvedValueOnce({rows:[rejected],rowCount:1} as never);
  await expect(fixture.service.consumeInspectionEvent(event)).rejects.toThrow('object cleanup temporarily unavailable');
  fixture.txQuery.mockResolvedValueOnce({rows:[rejected],rowCount:1} as never);
  await expect(fixture.service.consumeInspectionEvent(event)).resolves.toBeUndefined();
  expect(deleteObject).toHaveBeenCalledTimes(2);
  expect(inspect).not.toHaveBeenCalled();
  expect(fixture.txQuery.mock.calls.some(([sql]) => String(sql).includes('SET storage_cleanup_pending=false'))).toBe(true);
 });

  it('creates buyer grants only for ready Marketplace listing media', async () => {
    const createDownloadGrant = jest.fn(fake.createDownloadGrant);
    const fixture = make({ ...fake, createDownloadGrant });
    const assetId = '00000000-0000-4000-8000-000000000099';
    fixture.txQuery.mockResolvedValue({ rows: [{
      id: assetId, owner_user_id: OWNER, storage_provider: 'cloudflare-r2',
      object_key: 'media/' + OWNER + '/' + assetId, purpose: 'marketplace_listing',
      media_kind: 'image', content_type: 'image/jpeg', declared_size_bytes: 1000,
      expected_checksum_sha256: 'a'.repeat(64), size_bytes: 1000, checksum_sha256: 'a'.repeat(64),
      status: 'ready', upload_expires_at: new Date(Date.now() + 60_000).toISOString(),
    }], rowCount: 1 } as never);
    await expect(fixture.service.createMarketplaceDownloadGrant(assetId))
      .resolves.toMatchObject({ url: 'https://storage.example.test/download' });
    expect(createDownloadGrant).toHaveBeenCalledWith({
      objectKey: 'media/' + OWNER + '/' + assetId, expiresInSeconds: 300,
    });
  });

  it('does not issue buyer grants for assets outside Marketplace purpose or ready state', async () => {
    const createDownloadGrant = jest.fn(fake.createDownloadGrant);
    const fixture = make({ ...fake, createDownloadGrant });
    const assetId = '00000000-0000-4000-8000-000000000099';
    fixture.txQuery.mockResolvedValue({ rows: [{
      id: assetId, owner_user_id: OWNER, storage_provider: 'cloudflare-r2',
      object_key: 'media/' + OWNER + '/' + assetId, purpose: 'feed_post',
      media_kind: 'image', content_type: 'image/jpeg', declared_size_bytes: 1000,
      expected_checksum_sha256: 'a'.repeat(64), size_bytes: 1000, checksum_sha256: 'a'.repeat(64),
      status: 'ready', upload_expires_at: new Date(Date.now() + 60_000).toISOString(),
    }], rowCount: 1 } as never);
    await expect(fixture.service.createMarketplaceDownloadGrant(assetId)).rejects.toMatchObject({ code: 'NOT_FOUND' });
    expect(createDownloadGrant).not.toHaveBeenCalled();
  });


});

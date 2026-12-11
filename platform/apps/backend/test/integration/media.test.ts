import type {INestApplication} from '@nestjs/common';
import request from 'supertest';
import {createApp} from '../../src/app.factory';
import {DatabaseService} from '../../src/platform/database/database.service';
import {MediaService} from '../../src/modules/media/media.service';
import {configureTestEnv} from './test-env';
configureTestEnv();
describe('media foundation security',()=>{
 let app:INestApplication; let database:DatabaseService; let media:MediaService;
 beforeAll(async()=>{app=await createApp();await app.init();database=app.get(DatabaseService);media=app.get(MediaService);await database.migrate();});
 afterAll(async()=>{await app.close();});
 it('requires identity authentication on media routes',async()=>{
  await request(app.getHttpServer()).post('/api/v1/media/upload-intents').send({purpose:'feed_post',contentType:'image/jpeg',sizeBytes:1000}).expect(401);
 });
 it('does not create metadata or grant URLs until a provider is verified',async()=>{
  await expect(media.createUploadIntent('00000000-0000-4000-8000-000000000001',{purpose:'feed_post',contentType:'image/jpeg',sizeBytes:1000})).rejects.toMatchObject({code:'SERVICE_UNAVAILABLE'});
  const result=await database.query<{count:string}>('SELECT count(*)::text AS count FROM media_assets');
  expect(Number(result.rows[0]?.count)).toBe(0);
 });
});

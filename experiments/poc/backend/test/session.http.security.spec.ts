import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { AddressInfo } from 'node:net';
import { AppModule } from '../src/app.module';

describe('HTTP session and BOLA boundaries', () => {
  let app: INestApplication;
  let baseUrl: string;

  let previousPocMode: string | undefined;

  beforeAll(async () => {
    previousPocMode = process.env.POC_MODE;
    process.env.POC_MODE = 'true';
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication();
    await app.listen(0, '127.0.0.1');
    const address = app.getHttpServer().address() as AddressInfo;
    baseUrl = `http://127.0.0.1:${address.port}`;
  }, 15_000);

  afterAll(async () => {
    if (app) await app.close();
    if (previousPocMode === undefined) delete process.env.POC_MODE;
    else process.env.POC_MODE = previousPocMode;
  });

  async function request(path: string, authorization?: string): Promise<Response> {
    const headers: Record<string, string> = {};
    if (authorization) headers.authorization = authorization;
    return fetch(`${baseUrl}${path}`, { headers });
  }

  it('requires a bearer token for protected identity endpoints', async () => {
    expect((await request('/poc/me')).status).toBe(401);
    expect((await request('/poc/me', 'Basic demo-token-user-a')).status).toBe(401);
    expect((await request('/poc/me', 'Bearer unknown-token')).status).toBe(401);
  });

  it('allows the authenticated owner to read their own private resource', async () => {
    const response = await request('/poc/users/user-a/private', 'Bearer demo-token-user-a');
    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toMatchObject({
      ownerId: 'user-a',
      resourceId: 'private-user-a',
      synthetic: true,
    });
  });

  it('rejects cross-user private-resource access at the HTTP boundary', async () => {
    const response = await request('/poc/users/user-b/private', 'Bearer demo-token-user-a');
    expect(response.status).toBe(401);
  });

  it.each(['demo-token-expired', 'demo-token-revoked'])('rejects expired or revoked token %s', async (token) => {
    const response = await request('/poc/me', `Bearer ${token}`);
    expect(response.status).toBe(401);
  });

  it('keeps the health endpoint free of private identity data', async () => {
    const response = await request('/health');
    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toMatchObject({
      status: 'ok',
      mode: 'isolated-poc',
      syntheticDataOnly: true,
    });
  });

  it('rejects the synthetic demo token when POC mode is disabled', async () => {
    const previousMode = process.env.POC_MODE;
    process.env.POC_MODE = 'false';
    try {
      const response = await request('/poc/me', 'Bearer demo-token-user-a');
      expect(response.status).toBe(500);
    } finally {
      if (previousMode === undefined) delete process.env.POC_MODE;
      else process.env.POC_MODE = previousMode;
    }
  });

});

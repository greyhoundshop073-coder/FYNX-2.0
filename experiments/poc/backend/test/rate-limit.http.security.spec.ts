import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { AddressInfo } from 'node:net';
import { AppModule } from '../src/app.module';

type Envelope = { error: { code: string; message: string; requestId: string } };

describe('HTTP rate limiting and error envelope', () => {
  let app: INestApplication;
  let baseUrl: string;
  const envBackup: Record<string, string | undefined> = {};
  const managedEnv = [
    'POC_MODE',
    'POC_RATE_LIMIT_DEFAULT_MAX',
    'POC_RATE_LIMIT_HEALTH_MAX',
    'POC_RATE_LIMIT_IDENTITY_MAX',
    'POC_RATE_LIMIT_SESSION_REFRESH_MAX',
  ];

  beforeAll(async () => {
    for (const name of managedEnv) envBackup[name] = process.env[name];
    process.env.POC_MODE = 'true';
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication();
    await app.listen(0, '127.0.0.1');
    const address = app.getHttpServer().address() as AddressInfo;
    baseUrl = `http://127.0.0.1:${address.port}`;
  }, 15_000);

  afterAll(async () => {
    if (app) await app.close();
    for (const name of managedEnv) {
      const previous = envBackup[name];
      if (previous === undefined) delete process.env[name];
      else process.env[name] = previous;
    }
  });

  afterEach(() => {
    for (const name of managedEnv) {
      const previous = envBackup[name];
      if (name === 'POC_MODE') continue;
      if (previous === undefined) delete process.env[name];
      else process.env[name] = previous;
    }
  });

  function get(path: string, authorization?: string): Promise<Response> {
    const headers: Record<string, string> = {};
    if (authorization) headers.authorization = authorization;
    return fetch(`${baseUrl}${path}`, { headers });
  }

  function post(path: string, authorization?: string, body?: unknown): Promise<Response> {
    const headers: Record<string, string> = { 'content-type': 'application/json' };
    if (authorization) headers.authorization = authorization;
    return fetch(`${baseUrl}${path}`, {
      method: 'POST',
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  }

  it('returns 429 with a stable envelope and retry hints once the budget is spent', async () => {
    // /health is governed by its own bucket so container probes never consume a
    // client budget; override that bucket to observe exhaustion cheaply.
    process.env.POC_RATE_LIMIT_HEALTH_MAX = '2';

    const first = await get('/health');
    const second = await get('/health');
    const blocked = await get('/health');

    expect(first.status).toBe(200);
    expect(second.status).toBe(200);
    expect(blocked.status).toBe(429);
    expect(blocked.headers.get('ratelimit-limit')).toBe('2');
    expect(blocked.headers.get('retry-after')).toMatch(/^\d+$/);

    const body = (await blocked.json()) as Envelope;
    expect(body.error.code).toBe('too_many_requests');
    expect(body.error.message).toBe('Too many requests');
    expect(body.error.requestId).toMatch(/^[A-Za-z0-9._:-]{8,64}$/);
    expect(blocked.headers.get('x-request-id')).toBe(body.error.requestId);
  });

  it('counts each authenticated principal separately', async () => {
    process.env.POC_RATE_LIMIT_IDENTITY_MAX = '1';

    expect((await get('/poc/me', 'Bearer demo-token-user-a')).status).toBe(200);
    const blocked = await get('/poc/me', 'Bearer demo-token-user-a');
    expect(blocked.status).toBe(429);

    // A different principal still has its own budget.
    expect((await get('/poc/me', 'Bearer demo-token-user-b')).status).toBe(200);
    // Anonymous callers are bucketed by address, not by the token of another user.
    expect((await get('/poc/me')).status).toBe(401);
  });

  it('applies a tighter budget to credential rotation than to ordinary reads', async () => {
    process.env.POC_RATE_LIMIT_SESSION_REFRESH_MAX = '1';

    const rotated = await post('/poc/session/refresh', 'Bearer demo-token-user-c');
    expect(rotated.status).toBe(201);
    const rotatedBody = (await rotated.json()) as {
      token: string;
      subjectId: string;
      rotation: number;
      expiresAt: number;
    };
    expect(rotatedBody.subjectId).toBe('user-c');
    expect(rotatedBody.rotation).toBe(1);
    expect(rotatedBody.token).toMatch(/^fynx_poc_[A-Za-z0-9_-]{20,}$/);
    expect(rotatedBody.expiresAt).toBeGreaterThan(Date.now());

    const blocked = await post('/poc/session/refresh', 'Bearer demo-token-user-c');
    expect(blocked.status).toBe(429);
    expect(((await blocked.json()) as Envelope).error.code).toBe('too_many_requests');
  });

  it('returns the same envelope shape for validation failures', async () => {
    const response = await post('/poc/acting-identity', 'Bearer demo-token-user-a', {
      type: 'unknown-identity',
    });
    expect(response.status).toBe(400);
    const body = (await response.json()) as Envelope;
    expect(body.error.code).toBe('bad_request');
    expect(body.error.message).toBe('Identity type must be personal or shop');
    expect(body.error.requestId).toBeTruthy();
  });

  it('does not echo attacker-supplied request ids that are not safely formatted', async () => {
    const response = await fetch(`${baseUrl}/health`, {
      headers: { 'x-request-id': '<script>alert(1)</script>' },
    });
    expect(response.status).toBe(200);
    expect(response.headers.get('x-request-id')).not.toContain('script');
  });
});

import { INestApplication } from '@nestjs/common';
import { APP_INTERCEPTOR } from '@nestjs/core';
import { Test } from '@nestjs/testing';
import { AddressInfo } from 'node:net';
import { HealthController } from '../src/health.controller';
import { PostgresPoolService } from '../src/postgres-pool.service';
import { RequestIdInterceptor } from '../src/http/request-id.interceptor';
import { API_CONTRACT_VERSION } from '../src/api-version';
import { createShutdownController } from '../src/worker-shutdown';

type ReadinessBody = {
  status: 'ready' | 'unavailable';
  apiVersion: string;
  mode: string;
  dependencies: {
    database: { status: 'up' | 'down'; latencyMs: number };
    redis: { status: 'up' | 'down' | 'not_configured'; latencyMs: number };
  };
};

const MANAGED_ENV = ['POC_MODE', 'DATABASE_URL', 'REDIS_URL'] as const;

function snapshotEnv(): Record<string, string | undefined> {
  const saved: Record<string, string | undefined> = {};
  for (const name of MANAGED_ENV) saved[name] = process.env[name];
  return saved;
}

function restoreEnv(saved: Record<string, string | undefined>): void {
  for (const name of MANAGED_ENV) {
    const value = saved[name];
    if (value === undefined) delete process.env[name];
    else process.env[name] = value;
  }
}

async function startApp(): Promise<{ app: INestApplication; baseUrl: string }> {
  // The readiness surface is mounted without AppModule so a probe test never
  // depends on session bootstrap succeeding against the database under test.
  const moduleRef = await Test.createTestingModule({
    controllers: [HealthController],
    providers: [PostgresPoolService, { provide: APP_INTERCEPTOR, useClass: RequestIdInterceptor }],
  }).compile();
  const app = moduleRef.createNestApplication();
  await app.listen(0, '127.0.0.1');
  const address = app.getHttpServer().address() as AddressInfo;
  return { app, baseUrl: `http://127.0.0.1:${address.port}` };
}

describe('operational readiness and worker shutdown', () => {
  const saved = snapshotEnv();

  beforeEach(() => {
    process.env.POC_MODE = 'true';
  });

  afterAll(() => restoreEnv(saved));

  describe('health endpoints', () => {
    let app: INestApplication;
    let baseUrl: string;

    beforeAll(async () => {
      delete process.env.REDIS_URL;
      delete process.env.DATABASE_URL;
      ({ app, baseUrl } = await startApp());
    }, 15_000);

    afterAll(async () => {
      if (app) await app.close();
    });

    it('keeps liveness independent of database and Redis availability', async () => {
      const response = await fetch(`${baseUrl}/health`);
      expect(response.status).toBe(200);
      const body = (await response.json()) as Record<string, unknown>;
      expect(body).toEqual({
        status: 'ok',
        mode: 'isolated-poc',
        syntheticDataOnly: true,
        apiVersion: API_CONTRACT_VERSION,
      });
      expect(response.headers.get('x-request-id')).toBeTruthy();
    });

    it('reports 503 with per-dependency status when PostgreSQL is unreachable', async () => {
      const { app: brokenApp, baseUrl: brokenUrl } = await startAppWithEnv({
        DATABASE_URL: 'postgresql://fynx_poc:super_secret_poc_password@127.0.0.1:1/fynx_poc',
        REDIS_URL: undefined,
      });

      const startedAt = Date.now();
      const response = await fetch(`${brokenUrl}/health/ready`);
      const body = (await response.json()) as ReadinessBody;
      const elapsed = Date.now() - startedAt;

      expect(response.status).toBe(503);
      expect(body.status).toBe('unavailable');
      expect(body.dependencies.database.status).toBe('down');
      expect(body.dependencies.redis.status).toBe('not_configured');
      expect(body.apiVersion).toBe(API_CONTRACT_VERSION);

      // A readiness probe must fail fast rather than hang a caller.
      expect(elapsed).toBeLessThan(5_000);

      // No connection material may leak into the response.
      const serialized = JSON.stringify(body);
      expect(serialized).not.toContain('super_secret_poc_password');
      expect(serialized).not.toContain('postgresql://');
      expect(serialized).not.toContain('127.0.0.1');

      await brokenApp.close();
    }, 20_000);

    it('reports ready when the configured database answers', async () => {
      if (!saved.DATABASE_URL) {
        // No database in this environment: the failure path above is the only
        // behaviour that can be observed here. The database-backed suites in CI
        // and the local PostgreSQL harness cover the healthy path.
        return;
      }
      const { app: readyApp, baseUrl: readyUrl } = await startAppWithEnv({
        DATABASE_URL: saved.DATABASE_URL,
        REDIS_URL: undefined,
      });

      const response = await fetch(`${readyUrl}/health/ready`);
      const body = (await response.json()) as ReadinessBody;
      expect(response.status).toBe(200);
      expect(body.status).toBe('ready');
      expect(body.dependencies.database.status).toBe('up');
      expect(response.headers.get('x-fynx-api-contract')).toBe(API_CONTRACT_VERSION);

      await readyApp.close();
    }, 20_000);
  });

  describe('two-phase worker shutdown', () => {
    function controller(overrides: { deadlineMs?: number } = {}) {
      const forced: string[] = [];
      const lines: string[] = [];
      const timers: Array<() => void> = [];
      const shutdown = createShutdownController({
        deadlineMs: overrides.deadlineMs ?? 20_000,
        log: (line) => lines.push(line),
        onForceExit: (reason) => forced.push(reason),
        schedule: (callback) => {
          timers.push(callback);
          return {};
        },
      });
      return { shutdown, forced, lines, timers };
    }

    it('drains on the first signal instead of exiting immediately', () => {
      const { shutdown, forced, lines, timers } = controller();

      shutdown.requestStop('SIGTERM');

      expect(shutdown.isStopping()).toBe(true);
      expect(forced).toEqual([]);
      expect(timers).toHaveLength(1);
      expect(lines.join('\n')).toContain('draining in-flight batch');
      expect(lines.join('\n')).not.toContain('SIGTERM');
    });

    it('forces exit when the drain deadline is exceeded', () => {
      const { shutdown, forced, timers } = controller({ deadlineMs: 5_000 });

      shutdown.requestStop('SIGTERM');
      timers[0]();

      expect(forced).toEqual(['deadline_exceeded']);
    });

    it('forces exit on a second signal during draining', () => {
      const { shutdown, forced } = controller();

      shutdown.requestStop('SIGINT');
      shutdown.requestStop('SIGINT');

      expect(forced).toEqual(['second_signal']);
    });
  });
});

async function startAppWithEnv(env: {
  DATABASE_URL: string | undefined;
  REDIS_URL: string | undefined;
}): Promise<{ app: INestApplication; baseUrl: string }> {
  if (env.DATABASE_URL === undefined) delete process.env.DATABASE_URL;
  else process.env.DATABASE_URL = env.DATABASE_URL;
  if (env.REDIS_URL === undefined) delete process.env.REDIS_URL;
  else process.env.REDIS_URL = env.REDIS_URL;
  process.env.POC_MODE = 'true';
  return startApp();
}

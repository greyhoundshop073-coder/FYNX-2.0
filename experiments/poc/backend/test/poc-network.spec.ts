import 'reflect-metadata';
import { Controller, Get, Module, type INestApplication } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import {
  ConfigurationError,
  DEFAULT_BIND_HOST,
  loadConfig,
  resolveBindHost,
  resolveCorsOrigins,
  resolvePort,
} from '../src/config';
import { applyCors } from '../src/http/cors';

/**
 * Network posture checks for the isolated POC.
 *
 * The API must stay on loopback unless an operator explicitly acknowledges a
 * wider bind for authorized device testing, and browsers only receive CORS
 * headers for origins listed in POC_CORS_ORIGINS.
 */
@Controller('poc/health')
class HealthProbeController {
  @Get()
  read() {
    return { status: 'ok' };
  }
}

@Module({ controllers: [HealthProbeController] })
class NetworkProbeModule {}

describe('POC network posture', () => {
  describe('bind address', () => {
    it('defaults to loopback with a fixed development port', () => {
      expect(resolveBindHost({})).toBe(DEFAULT_BIND_HOST);
      expect(resolveBindHost({})).toBe('127.0.0.1');
      expect(resolvePort({})).toBe(4100);
      expect(loadConfig({ POC_MODE: 'true' }).network).toMatchObject({
        host: '127.0.0.1',
        port: 4100,
        corsOrigins: [],
        remoteBindAcknowledged: false,
      });
    });

    it('keeps an explicit loopback address without any acknowledgement', () => {
      expect(resolveBindHost({ POC_BIND_HOST: '127.0.0.1' })).toBe('127.0.0.1');
      expect(resolveBindHost({ POC_BIND_HOST: '::1' })).toBe('::1');
      expect(resolveBindHost({ POC_BIND_HOST: 'localhost' })).toBe('localhost');
    });

    it('refuses a wider bind unless the operator acknowledges it', () => {
      expect(() => resolveBindHost({ POC_BIND_HOST: '0.0.0.0' })).toThrow(ConfigurationError);
      expect(() => resolveBindHost({ POC_BIND_HOST: '192.168.1.20' })).toThrow(ConfigurationError);
      expect(() =>
        resolveBindHost({ POC_BIND_HOST: '0.0.0.0', POC_ALLOW_REMOTE_BIND: 'yes' }),
      ).toThrow(ConfigurationError);
    });

    it('allows an acknowledged LAN address for authorized mobile testing', () => {
      expect(
        resolveBindHost({ POC_BIND_HOST: '192.168.1.20', POC_ALLOW_REMOTE_BIND: 'true' }),
      ).toBe('192.168.1.20');
      const config = loadConfig({
        POC_MODE: 'true',
        POC_BIND_HOST: '0.0.0.0',
        POC_ALLOW_REMOTE_BIND: 'true',
        PORT: '4123',
      });
      expect(config.network).toMatchObject({
        host: '0.0.0.0',
        port: 4123,
        remoteBindAcknowledged: true,
      });
    });

    it('refuses hostnames, malformed addresses and unusable ports', () => {
      expect(() =>
        resolveBindHost({ POC_BIND_HOST: 'poc.internal', POC_ALLOW_REMOTE_BIND: 'true' }),
      ).toThrow(ConfigurationError);
      expect(() =>
        resolveBindHost({ POC_BIND_HOST: '999.1.1.1', POC_ALLOW_REMOTE_BIND: 'true' }),
      ).toThrow(ConfigurationError);
      expect(() => resolvePort({ PORT: '0' })).toThrow(ConfigurationError);
      expect(() => resolvePort({ PORT: '70000' })).toThrow(ConfigurationError);
      expect(() => resolvePort({ PORT: 'not-a-port' })).toThrow(ConfigurationError);
    });
  });

  describe('CORS allowlist', () => {
    it('is empty by default so no browser origin is trusted implicitly', () => {
      expect(resolveCorsOrigins({})).toEqual([]);
      expect(resolveCorsOrigins({ POC_CORS_ORIGINS: '   ' })).toEqual([]);
    });

    it('keeps an explicit, de-duplicated origin list', () => {
      expect(
        resolveCorsOrigins({
          POC_CORS_ORIGINS: 'http://localhost:8081, https://poc.fynx.test:8443,http://localhost:8081',
        }),
      ).toEqual(['http://localhost:8081', 'https://poc.fynx.test:8443']);
    });

    it('refuses wildcards, paths, query strings and non-HTTP schemes', () => {
      expect(() => resolveCorsOrigins({ POC_CORS_ORIGINS: '*' })).toThrow(ConfigurationError);
      expect(() =>
        resolveCorsOrigins({ POC_CORS_ORIGINS: 'https://poc.fynx.test/app' }),
      ).toThrow(ConfigurationError);
      expect(() =>
        resolveCorsOrigins({ POC_CORS_ORIGINS: 'https://poc.fynx.test?x=1' }),
      ).toThrow(ConfigurationError);
      expect(() => resolveCorsOrigins({ POC_CORS_ORIGINS: 'file://tmp' })).toThrow(
        ConfigurationError,
      );
      expect(() => resolveCorsOrigins({ POC_CORS_ORIGINS: 'not an origin' })).toThrow(
        ConfigurationError,
      );
    });
  });

  describe('listener behaviour', () => {
    let app: INestApplication;
    let baseUrl: string;

    beforeAll(async () => {
      app = await NestFactory.create(NetworkProbeModule, { logger: false });
      applyCors(app, ['http://localhost:8081']);
      await app.listen(0, '127.0.0.1');
      const address = app.getHttpServer().address();
      if (typeof address === 'string' || address === null) {
        throw new Error('expected a TCP address for the probe listener');
      }
      baseUrl = `http://127.0.0.1:${address.port}`;
    });

    afterAll(async () => {
      await app.close();
    });

    it('answers a preflight from an allowlisted origin without allowing credentials', async () => {
      const response = await fetch(`${baseUrl}/poc/health`, {
        method: 'OPTIONS',
        headers: {
          origin: 'http://localhost:8081',
          'access-control-request-method': 'GET',
          'access-control-request-headers': 'authorization,x-fynx-poc-timestamp',
        },
      });
      expect(response.status).toBeLessThan(400);
      expect(response.headers.get('access-control-allow-origin')).toBe('http://localhost:8081');
      expect(response.headers.get('access-control-allow-credentials')).toBeNull();
      expect(response.headers.get('access-control-allow-headers')?.toLowerCase()).toContain(
        'x-fynx-poc-timestamp',
      );
    });

    it('withholds CORS headers from an origin outside the allowlist', async () => {
      const response = await fetch(`${baseUrl}/poc/health`, {
        headers: { origin: 'http://attacker.example' },
      });
      expect(response.status).toBe(200);
      expect(response.headers.get('access-control-allow-origin')).toBeNull();
      await expect(response.json()).resolves.toMatchObject({ status: 'ok' });
    });
  });
});

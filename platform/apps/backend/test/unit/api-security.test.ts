import { describe, expect, it, jest } from '@jest/globals';
import type { Request, Response } from 'express';
import {
  apiSecurityHeadersMiddleware,
  createCorsOptions,
  parseCorsAllowedOrigins,
} from '../../src/platform/http/api-security.middleware';

describe('API CORS policy', () => {
  it('uses only explicit HTTPS origins in production and never enables cookies', () => {
    expect(createCorsOptions(
      'https://app.fynxdi.com,https://admin.fynxdi.com',
      'production',
    )).toEqual({
      origin: ['https://app.fynxdi.com', 'https://admin.fynxdi.com'],
      credentials: false,
      methods: ['GET', 'HEAD', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Authorization', 'Content-Type', 'Idempotency-Key', 'X-Request-ID'],
      maxAge: 600,
      optionsSuccessStatus: 204,
    });
  });

  it('defaults development to local Expo origins but production to no browser origins', () => {
    expect(parseCorsAllowedOrigins(undefined, 'development')).toContain('http://localhost:8081');
    expect(parseCorsAllowedOrigins(undefined, 'production')).toEqual([]);
    expect(createCorsOptions(undefined, 'production').origin).toBe(false);
  });

  it('rejects wildcard, path, credentials, insecure remote and malformed origins', () => {
    for (const origin of [
      '*',
      'https://app.fynxdi.com/path',
      'https://user:password@app.fynxdi.com',
      'http://app.fynxdi.com',
      'not-an-origin',
    ]) {
      expect(() => parseCorsAllowedOrigins(origin, 'production')).toThrow();
    }
  });

  it('deduplicates exact origins and permits localhost HTTP only outside production', () => {
    expect(parseCorsAllowedOrigins(
      'http://localhost:8081,http://localhost:8081',
      'test',
    )).toEqual(['http://localhost:8081']);
    expect(() => parseCorsAllowedOrigins('http://localhost:8081', 'production')).toThrow();
  });
});

describe('API security headers', () => {
  it('disables caching and applies conservative browser security headers', () => {
    const setHeader = jest.fn();
    const next = jest.fn();
    apiSecurityHeadersMiddleware(
      {} as Request,
      { setHeader } as unknown as Response,
      next,
    );

    const headers = Object.fromEntries(
      setHeader.mock.calls.map(([name, value]) => [String(name), String(value)]),
    );
    expect(headers).toEqual({
      'Cache-Control': 'no-store',
      Pragma: 'no-cache',
      'X-Content-Type-Options': 'nosniff',
      'X-Frame-Options': 'DENY',
      'Referrer-Policy': 'no-referrer',
      'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
      'X-DNS-Prefetch-Control': 'off',
      'X-Download-Options': 'noopen',
      'X-Permitted-Cross-Domain-Policies': 'none',
    });
    expect(next).toHaveBeenCalledTimes(1);
  });
});

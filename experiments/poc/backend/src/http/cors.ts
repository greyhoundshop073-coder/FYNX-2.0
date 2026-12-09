import type { INestApplication } from '@nestjs/common';

/**
 * Explicit CORS policy for the isolated POC.
 *
 * There is no wildcard and no reflected origin: only the exact origins listed
 * in POC_CORS_ORIGINS receive CORS headers, and credentials are never allowed
 * because the POC authenticates with bearer tokens instead of cookies.
 */
export const POC_ALLOWED_HEADERS = [
  'content-type',
  'authorization',
  'x-request-id',
  'x-fynx-poc-signature',
  'x-fynx-poc-timestamp',
];

export const POC_EXPOSED_HEADERS = [
  'x-request-id',
  'retry-after',
  'x-fynx-rate-limit-degraded',
];

export function applyCors(app: INestApplication, origins: string[]): void {
  app.enableCors({
    // An empty list is passed through as-is: no Origin matches, so the browser
    // receives no CORS headers and refuses to expose the response.
    origin: origins,
    credentials: false,
    methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: POC_ALLOWED_HEADERS,
    exposedHeaders: POC_EXPOSED_HEADERS,
    maxAge: 600,
  });
}

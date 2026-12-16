import type { NextFunction, Request, Response } from 'express';
import { currentRequestId } from './request-context';

export interface ApiCorsOptions {
  origin: string[] | false;
  credentials: false;
  methods: string[];
  allowedHeaders: string[];
  maxAge: number;
  optionsSuccessStatus: number;
}

const DEVELOPMENT_ORIGINS = [
  'http://localhost:8081',
  'http://localhost:19006',
  'http://127.0.0.1:8081',
];

export function parseCorsAllowedOrigins(
  configured: string | undefined,
  nodeEnv: string = process.env.NODE_ENV ?? 'development',
): string[] {
  const isProduction = nodeEnv === 'production';
  const values = configured === undefined
    ? (isProduction ? [] : [...DEVELOPMENT_ORIGINS])
    : configured.split(',').map((origin) => origin.trim()).filter(Boolean);
  const origins = new Set<string>();

  for (const value of values) {
    let parsed: URL;
    try {
      parsed = new URL(value);
    } catch {
      throw new Error('CORS_ALLOWED_ORIGINS must contain valid absolute origins.');
    }

    if (
      parsed.origin !== value ||
      parsed.username !== '' ||
      parsed.password !== '' ||
      parsed.pathname !== '/' ||
      parsed.search !== '' ||
      parsed.hash !== ''
    ) {
      throw new Error('CORS_ALLOWED_ORIGINS entries must be exact origins without paths, queries or credentials.');
    }

    const localHttp = parsed.protocol === 'http:' &&
      ['localhost', '127.0.0.1', '[::1]'].includes(parsed.hostname);
    if (parsed.protocol !== 'https:' && !localHttp) {
      throw new Error('CORS_ALLOWED_ORIGINS must use HTTPS except for localhost development origins.');
    }
    if (isProduction && parsed.protocol !== 'https:') {
      throw new Error('Production CORS origins must use HTTPS.');
    }
    origins.add(parsed.origin);
  }

  return [...origins];
}

/**
 * Bearer-token API CORS policy. Cookies and cross-origin credentials are never
 * enabled. Production has no wildcard/default origin: each browser client must
 * be explicitly allow-listed. Native applications do not use browser CORS.
 */
export function createCorsOptions(
  configured: string | undefined = process.env.CORS_ALLOWED_ORIGINS,
  nodeEnv: string = process.env.NODE_ENV ?? 'development',
): ApiCorsOptions {
  const origins = parseCorsAllowedOrigins(configured, nodeEnv);
  return {
    origin: origins.length > 0 ? origins : false,
    credentials: false,
    methods: ['GET', 'HEAD', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Authorization', 'Content-Type', 'Idempotency-Key', 'X-Request-ID', 'X-Step-Up-Token'],
    maxAge: 600,
    optionsSuccessStatus: 204,
  };
}

/**
 * API responses may contain account and commerce data. Disable caching and
 * add conservative headers. HSTS remains off until the trusted TLS proxy
 * boundary is explicitly configured; forwarded headers are not trusted here.
 */
export function apiSecurityHeadersMiddleware(
  _request: Request,
  response: Response,
  next: NextFunction,
): void {
  response.setHeader('Cache-Control', 'no-store');
  response.setHeader('Pragma', 'no-cache');
  response.setHeader('X-Content-Type-Options', 'nosniff');
  response.setHeader('X-Frame-Options', 'DENY');
  response.setHeader('Referrer-Policy', 'no-referrer');
  response.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  response.setHeader('X-DNS-Prefetch-Control', 'off');
  response.setHeader('X-Download-Options', 'noopen');
  response.setHeader('X-Permitted-Cross-Domain-Policies', 'none');
  next();
}

/**
 * Maximum accepted JSON/API request body. Media bytes never pass through the
 * API (clients upload directly through signed grants), so ordinary requests
 * have no legitimate reason to be larger than this. Cheap Content-Length
 * rejection happens before body parsing; a compressed or chunked body that
 * omits the header is still bounded by the Express JSON/urlencoded parser
 * limits configured in createApp.
 */
export const MAX_REQUEST_BODY_BYTES = 256 * 1024;

export function requestSizeLimitMiddleware(
  request: Request,
  response: Response,
  next: NextFunction,
): void {
  const raw = request.headers['content-length'];
  if (raw !== undefined) {
    const declared = Number(Array.isArray(raw) ? raw[0] : raw);
    if (!Number.isFinite(declared) || declared < 0) {
      response.status(400).json({
        error: { code: 'VALIDATION_FAILED', message: 'Content-Length header is invalid.', requestId: currentRequestId() },
      });
      return;
    }
    if (declared > MAX_REQUEST_BODY_BYTES) {
      response.status(413).json({
        error: {
          code: 'PAYLOAD_TOO_LARGE',
          message: `Request body must not exceed ${MAX_REQUEST_BODY_BYTES} bytes.`,
          requestId: currentRequestId(),
        },
      });
      return;
    }
  }
  next();
}

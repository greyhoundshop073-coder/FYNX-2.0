import type { INestApplication } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import request from 'supertest';
import { createApp } from '../../src/app.factory';
import { hashLoginIdentifier } from '../../src/modules/identity/credentials';
import { DatabaseService } from '../../src/platform/database/database.service';
import { EnvService } from '../../src/platform/env';
import { configureTestEnv } from './test-env';

configureTestEnv();

let app: INestApplication;
let database: DatabaseService;
let http: ReturnType<INestApplication['getHttpServer']>;

beforeAll(async () => {
  app = await createApp();
  await app.init();
  http = app.getHttpServer();
  database = app.get(DatabaseService);
  await database.migrate();
});

afterAll(async () => {
  await app.close();
});

describe('cross-instance registration throttling', () => {
  it('atomically limits concurrent registrations across independent API instances without storing raw email', async () => {
    const secondApp = await createApp();
    await secondApp.init();
    const secondHttp = secondApp.getHttpServer();
    const email = `registration-throttle-${randomUUID()}@example.test`;
    const password = 'correct horse battery';
    const secret = app.get(EnvService).env.identityRateLimitSecret;
    const identifierHash = hashLoginIdentifier(email, secret);

    try {
      const attempts = await Promise.all(
        Array.from({ length: 6 }, (_, index) =>
          request(index % 2 === 0 ? http : secondHttp)
            .post('/api/v1/identity/register')
            .send({ email, password }),
        ),
      );

      const statuses = attempts.map((response) => response.status).sort((left, right) => left - right);
      expect(statuses).toEqual([201, 409, 409, 409, 409, 429]);
      const limited = attempts.find((response) => response.status === 429);
      expect(limited?.body.error.code).toBe('RATE_LIMITED');
      expect(limited?.body.error.details.retryAfterSeconds).toBeGreaterThan(0);

      const stored = await database.query<{
        identifier_hash: string;
        registration_attempts: number;
        blocked_until: Date | string | null;
        expires_at: Date | string;
      }>(
        `SELECT identifier_hash, registration_attempts, blocked_until, expires_at
           FROM identity_registration_attempts
          WHERE identifier_hash = $1`,
        [identifierHash],
      );
      expect(stored.rows).toHaveLength(1);
      expect(stored.rows[0]?.identifier_hash).toMatch(/^[a-f0-9]{64}$/);
      expect(stored.rows[0]?.identifier_hash).not.toContain(email);
      expect(Number(stored.rows[0]?.registration_attempts)).toBe(6);
      const blockedUntil = stored.rows[0]!.blocked_until;
      const expiresAt = stored.rows[0]!.expires_at;
      expect(blockedUntil).not.toBeNull();
      expect(blockedUntil instanceof Date ? blockedUntil.getTime() : Date.parse(blockedUntil as string)).toBeGreaterThan(Date.now());
      expect(expiresAt instanceof Date ? expiresAt.getTime() : Date.parse(expiresAt)).toBeGreaterThan(Date.now());

      // Once both the cooldown and rolling window have expired, a fresh
      // attempt is permitted and the counter starts a new window.
      await database.query(
        `UPDATE identity_registration_attempts
            SET blocked_until = now() - interval '1 second',
                window_started_at = now() - interval '61 minutes'
          WHERE identifier_hash = $1`,
        [identifierHash],
      );
      await request(http)
        .post('/api/v1/identity/register')
        .send({ email, password })
        .expect(409);
      const reset = await database.query<{ registration_attempts: number; blocked_until: Date | string | null }>(
        'SELECT registration_attempts, blocked_until FROM identity_registration_attempts WHERE identifier_hash = $1',
        [identifierHash],
      );
      expect(Number(reset.rows[0]?.registration_attempts)).toBe(1);
      expect(reset.rows[0]?.blocked_until).toBeNull();
    } finally {
      await database.query('DELETE FROM identity_registration_attempts WHERE identifier_hash = $1', [identifierHash]);
      await database.query('DELETE FROM identity_users WHERE email_normalized = $1', [email]);
      await secondApp.close();
    }
  });
});

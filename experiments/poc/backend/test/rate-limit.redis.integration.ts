import { strict as assert } from 'node:assert';
import { spawn, type ChildProcess } from 'node:child_process';
import { existsSync } from 'node:fs';
import { ServiceUnavailableException } from '@nestjs/common';
import { RateLimiter, resolveFailurePolicy } from '../src/rate-limit';

/**
 * Shared-budget verification for the Redis rate limiter.
 *
 * These checks need a real Redis: an in-memory fake would prove nothing about
 * atomicity across processes, which is the whole point of the shared store.
 *
 * REDIS_URL points at the CI Redis service. When REDIS_SERVER_BIN is also set
 * (a redis-server executable), the restart/recovery scenario runs for real;
 * otherwise it reports SKIP and the unavailability scenario still runs.
 */

const REDIS_URL = process.env.REDIS_URL ?? '';
const SERVER_BIN = process.env.REDIS_SERVER_BIN ?? '';
const RUN = `${Date.now()}-${Math.floor(Math.random() * 1e6)}`;
const PREFIX = `fynx:rl:test:${RUN}`;

let passed = 0;
let skipped = 0;
const failures: string[] = [];

async function check(name: string, fn: () => Promise<void> | void): Promise<void> {
  try {
    await fn();
    passed += 1;
    process.stdout.write(`PASS ${name}\n`);
  } catch (error) {
    failures.push(`${name}: ${error instanceof Error ? error.message : String(error)}`);
    process.stdout.write(`FAIL ${name}\n`);
  }
}

function skip(name: string, reason: string): void {
  skipped += 1;
  process.stdout.write(`SKIP ${name} (${reason})\n`);
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function expectUnavailable(promise: Promise<unknown>): Promise<ServiceUnavailableException> {
  try {
    await promise;
  } catch (error) {
    assert.ok(
      error instanceof ServiceUnavailableException,
      `expected ServiceUnavailableException, received ${String(error)}`,
    );
    const body = error.getResponse() as { code?: string };
    assert.equal(body.code, 'rate_limit_unavailable');
    return error;
  }
  throw new Error('expected the shared-store failure policy to reject the request');
}

/** Counts how many of `total` concurrent reservations were allowed. */
async function countAllowed(
  limiters: RateLimiter[],
  limit: number,
  windowMs: number,
  total: number,
  key: string,
): Promise<number> {
  const results = await Promise.all(
    Array.from({ length: total }, (_unused, index) =>
      limiters[index % limiters.length].reserve(key, limit, windowMs, {
        redisUrl: REDIS_URL,
        keyPrefix: PREFIX,
      }),
    ),
  );
  return results.filter((decision) => decision.allowed).length;
}

function startRedis(port: number): ChildProcess {
  const child = spawn(
    SERVER_BIN,
    ['--port', String(port), '--save', '', '--appendonly', 'no', '--dir', '/tmp'],
    { stdio: 'ignore' },
  );
  return child;
}

async function main(): Promise<void> {
  if (!REDIS_URL.trim()) {
    process.stdout.write('SKIP redis rate-limit integration: REDIS_URL is not configured\n');
    return;
  }

  const limiterA = new RateLimiter();
  const limiterB = new RateLimiter();

  await check('two API instances share one budget', async () => {
    const key = `${PREFIX}:shared`;
    const first = await limiterA.reserve(key, 5, 60_000, { redisUrl: REDIS_URL, keyPrefix: PREFIX });
    const second = await limiterB.reserve(key, 5, 60_000, { redisUrl: REDIS_URL, keyPrefix: PREFIX });
    assert.equal(first.store, 'redis');
    assert.equal(second.store, 'redis');
    assert.equal(first.remaining, 4);
    // The second instance observes the first instance's increment.
    assert.equal(second.remaining, 3);

    const rest = await Promise.all(
      [limiterA, limiterB, limiterA].map((limiter) =>
        limiter.reserve(key, 5, 60_000, { redisUrl: REDIS_URL, keyPrefix: PREFIX }),
      ),
    );
    assert.equal(rest.filter((decision) => decision.allowed).length, 3);

    const denied = await limiterB.reserve(key, 5, 60_000, { redisUrl: REDIS_URL, keyPrefix: PREFIX });
    assert.equal(denied.allowed, false, 'the sixth request must be rejected');
    assert.equal(denied.remaining, 0);
    assert.ok(denied.retryAfterSeconds >= 1 && denied.retryAfterSeconds <= 60);
  });

  await check('concurrent requests cannot exceed the shared budget', async () => {
    const key = `${PREFIX}:concurrent`;
    const allowed = await countAllowed([limiterA, limiterB], 10, 60_000, 40, key);
    assert.equal(allowed, 10, `exactly the budget must pass, saw ${allowed}`);
  });

  await check('an expired window restores the full budget', async () => {
    const key = `${PREFIX}:expiry`;
    const options = { redisUrl: REDIS_URL, keyPrefix: PREFIX };
    assert.equal((await limiterA.reserve(key, 2, 400, options)).allowed, true);
    assert.equal((await limiterA.reserve(key, 2, 400, options)).allowed, true);
    assert.equal((await limiterA.reserve(key, 2, 400, options)).allowed, false);
    await sleep(600);
    const recovered = await limiterA.reserve(key, 2, 400, options);
    assert.equal(recovered.allowed, true, 'a new window must start after expiry');
    assert.equal(recovered.remaining, 1);
  });

  await check('separate principals keep separate budgets', async () => {
    const options = { redisUrl: REDIS_URL, keyPrefix: PREFIX };
    const principalA = `${PREFIX}:principal-a`;
    const principalB = `${PREFIX}:principal-b`;
    assert.equal((await limiterA.reserve(principalA, 1, 60_000, options)).allowed, true);
    assert.equal((await limiterA.reserve(principalA, 1, 60_000, options)).allowed, false);
    const other = await limiterB.reserve(principalB, 1, 60_000, options);
    assert.equal(other.allowed, true, 'one exhausted principal must not block another');
  });

  await check('separate buckets for one principal keep separate budgets', async () => {
    const options = { redisUrl: REDIS_URL, keyPrefix: PREFIX };
    const principal = `${PREFIX}:bucket-principal`;
    assert.equal((await limiterA.reserve(`messaging-send:${principal}`, 1, 60_000, options)).allowed, true);
    assert.equal((await limiterA.reserve(`messaging-send:${principal}`, 1, 60_000, options)).allowed, false);
    assert.equal((await limiterA.reserve(`marketplace-read:${principal}`, 1, 60_000, options)).allowed, true);
  });

  await check('counters carry a TTL so they cannot leak forever', async () => {
    const key = `${PREFIX}:ttl`;
    await limiterA.reserve(key, 5, 60_000, { redisUrl: REDIS_URL, keyPrefix: PREFIX });
    const { default: IORedis } = await import('ioredis');
    const client = new IORedis(REDIS_URL, { lazyConnect: true, maxRetriesPerRequest: 1 });
    try {
      await client.connect();
      const ttl = await client.pttl(`${PREFIX}:${key}`);
      assert.ok(ttl > 0 && ttl <= 60_000, `expected a positive TTL, saw ${ttl}`);
    } finally {
      client.disconnect();
    }
  });

  await check('an unavailable store fails closed by default', async () => {
    assert.equal(resolveFailurePolicy(undefined, {}), 'fail-closed');
    const offline = new RateLimiter();
    await expectUnavailable(
      offline.reserve(`${PREFIX}:offline`, 5, 60_000, {
        redisUrl: 'redis://127.0.0.1:6390',
        keyPrefix: PREFIX,
      }),
    );
    await offline.onModuleDestroy();
  });

  await check('local-degrade policy still enforces a limit and marks the response', async () => {
    const degraded = new RateLimiter();
    const options = {
      redisUrl: 'redis://127.0.0.1:6390',
      keyPrefix: PREFIX,
      failurePolicy: 'local-degrade' as const,
    };
    const first = await degraded.reserve(`${PREFIX}:degrade`, 2, 60_000, options);
    assert.equal(first.store, 'local');
    assert.equal(first.degraded, true, 'degradation must be observable, never silent');
    assert.equal(first.allowed, true);
    assert.equal((await degraded.reserve(`${PREFIX}:degrade`, 2, 60_000, options)).allowed, true);
    const blocked = await degraded.reserve(`${PREFIX}:degrade`, 2, 60_000, options);
    assert.equal(blocked.allowed, false, 'degraded mode must still refuse the third request');
    assert.equal(resolveFailurePolicy(undefined, { POC_RATE_LIMIT_REDIS_FAILURE_POLICY: 'local-degrade' }), 'local-degrade');
    await degraded.onModuleDestroy();
  });

  const restartPort = 6401;
  if (SERVER_BIN && existsSync(SERVER_BIN)) {
    await check('a restarted Redis resumes shared enforcement', async () => {
      const restartUrl = `redis://127.0.0.1:${restartPort}`;
      const options = { redisUrl: restartUrl, keyPrefix: PREFIX };
      let child = startRedis(restartPort);
      const limiter = new RateLimiter();
      try {
        let ready = false;
        for (let attempt = 0; attempt < 40; attempt += 1) {
          try {
            const probe = await limiter.reserve(`${PREFIX}:restart-probe`, 100, 60_000, options);
            if (probe.store === 'redis') {
              ready = true;
              break;
            }
          } catch {
            // still starting
          }
          await sleep(150);
        }
        assert.ok(ready, 'the throwaway Redis did not accept commands');

        assert.equal((await limiter.reserve(`${PREFIX}:restart`, 2, 60_000, options)).allowed, true);
        assert.equal((await limiter.reserve(`${PREFIX}:restart`, 2, 60_000, options)).allowed, true);
        assert.equal((await limiter.reserve(`${PREFIX}:restart`, 2, 60_000, options)).allowed, false);

        child.kill('SIGKILL');
        await new Promise((resolve) => child.once('exit', resolve));
        await sleep(200);
        await expectUnavailable(limiter.reserve(`${PREFIX}:restart`, 2, 60_000, options));

        child = startRedis(restartPort);
        let recovered = false;
        for (let attempt = 0; attempt < 40; attempt += 1) {
          try {
            const decision = await limiter.reserve(`${PREFIX}:restart`, 2, 60_000, options);
            if (decision.store === 'redis') {
              recovered = true;
              // The restart cleared the counters, so a fresh budget applies.
              assert.equal(decision.allowed, true);
              break;
            }
          } catch {
            // still restarting
          }
          await sleep(150);
        }
        assert.ok(recovered, 'the limiter did not recover after Redis restarted');
      } finally {
        child.kill('SIGKILL');
        await limiter.onModuleDestroy();
      }
    });
  } else {
    skip('a restarted Redis resumes shared enforcement', 'REDIS_SERVER_BIN is not configured');
  }

  await limiterA.onModuleDestroy();
  await limiterB.onModuleDestroy();

  if (failures.length > 0) {
    process.stdout.write(`\nredis rate-limit integration: ${failures.length} failure(s)\n`);
    for (const failure of failures) process.stdout.write(`  - ${failure}\n`);
    process.exitCode = 1;
    return;
  }
  process.stdout.write(
    `\nredis rate-limit integration: ${passed} passed, ${skipped} skipped\n`,
  );
}

void main();

// Watchdog: a stalled Redis client must fail the suite instead of hanging CI.
const watchdog = setTimeout(() => {
  process.stderr.write('redis rate-limit integration: timed out\n');
  process.exit(1);
}, 90_000);
watchdog.unref();

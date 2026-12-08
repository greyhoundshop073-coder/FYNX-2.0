import { Injectable, Logger, OnModuleDestroy } from '@nestjs/common';
import { Pool, PoolConfig } from 'pg';
import { boundedEnvInt } from './config';

export type DependencyHealth = {
  ok: boolean;
  latencyMs: number;
  errorCode?: string;
};

/**
 * Single PostgreSQL pool for the POC process.
 *
 * Every limit is explicit so connection exhaustion is bounded and observable
 * instead of depending on driver defaults:
 *  - `max` caps concurrent clients (API and worker processes are separate, so
 *    each one has its own ceiling);
 *  - `connectionTimeoutMillis` fails a request instead of queueing forever when
 *    the database is unreachable;
 *  - `statement_timeout`/`query_timeout` stop a single query from holding a
 *    client indefinitely;
 *  - idle clients are recycled so a restarted database does not leave stale
 *    sockets in the pool.
 *
 * An idle-client error (for example the server closing the connection) is
 * logged with a fixed code and never crashes the process.
 */
@Injectable()
export class PostgresPoolService implements OnModuleDestroy {
  readonly pool: Pool;
  private readonly logger = new Logger('PostgresPool');

  constructor() {
    const connectionString = process.env.DATABASE_URL;
    const max = connectionString ? boundedEnvInt(process.env, 'POC_DB_POOL_MAX', 16, 1, 100) : 4;

    const config: PoolConfig = {
      max,
      idleTimeoutMillis: boundedEnvInt(process.env, 'POC_DB_IDLE_TIMEOUT_MS', 10_000, 1_000, 300_000),
      connectionTimeoutMillis: boundedEnvInt(
        process.env,
        'POC_DB_CONNECTION_TIMEOUT_MS',
        5_000,
        250,
        60_000,
      ),
      statement_timeout: boundedEnvInt(process.env, 'POC_DB_STATEMENT_TIMEOUT_MS', 15_000, 250, 120_000),
      application_name: 'fynx-poc-backend',
    };
    if (connectionString) config.connectionString = connectionString;

    this.pool = new Pool(config);
    this.pool.on('error', (error: Error & { code?: string }) => {
      // Fixed code only: driver messages can embed connection details.
      this.logger.error(`idle_client_error code=${error.code ?? 'unknown'}`);
    });
  }

  /**
   * Bounded liveness probe used by the readiness endpoint. Returns a result
   * instead of throwing so the endpoint can report every dependency at once.
   */
  async healthCheck(timeoutMs = 1_500): Promise<DependencyHealth> {
    const startedAt = Date.now();
    let timer: NodeJS.Timeout | undefined;
    try {
      await Promise.race([
        this.pool.query('SELECT 1'),
        new Promise((_, reject) => {
          timer = setTimeout(() => reject(new Error('database health check timed out')), timeoutMs);
        }),
      ]);
      return { ok: true, latencyMs: Date.now() - startedAt };
    } catch (error) {
      const code = (error as { code?: string }).code;
      return { ok: false, latencyMs: Date.now() - startedAt, errorCode: code ?? 'unavailable' };
    } finally {
      if (timer) clearTimeout(timer);
    }
  }

  /** Pool counters for diagnostics. Contains no connection details. */
  counters(): { total: number; idle: number; waiting: number } {
    return {
      total: this.pool.totalCount,
      idle: this.pool.idleCount,
      waiting: this.pool.waitingCount,
    };
  }

  async onModuleDestroy(): Promise<void> {
    await this.pool.end();
  }
}

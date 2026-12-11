import { Injectable, type OnModuleDestroy } from '@nestjs/common';
import { AsyncLocalStorage } from 'node:async_hooks';
import { Pool, type PoolClient, type QueryResult, type QueryResultRow } from 'pg';
import { EnvService } from '../env';
import { DomainError } from '../errors/domain-error';
import { currentRequestId } from '../http/request-context';
import { DatabaseTelemetry } from '../observability/database-telemetry';
import { runMigrations, type MigrationReport } from './migrator';

/**
 * A transaction handle is the only way a domain module may touch PostgreSQL.
 * It carries the owning module name so the database session records which
 * module owns the transaction (set_config('fynx.module', ..., true)).
 */
export interface TxContext {
  readonly module: string;
  readonly client: PoolClient;
  query<R extends QueryResultRow = QueryResultRow>(
    text: string,
    values?: unknown[],
  ): Promise<QueryResult<R>>;
}

export interface DatabaseHealth {
  ok: boolean;
  latencyMs: number;
  serverVersion?: string;
  error?: string;
}

const transactionScope = new AsyncLocalStorage<{ depth: number }>();
const MODULE_NAME_PATTERN = /^[a-z][a-z0-9_]{1,40}$/;

type DatabaseQuery = <R extends QueryResultRow = QueryResultRow>(
  text: string,
  values?: unknown[],
) => Promise<QueryResult<R>>;

function createTxContext(module: string, client: PoolClient, query: DatabaseQuery): TxContext {
  return { module, client, query };
}

@Injectable()
export class DatabaseService implements OnModuleDestroy {
  private readonly pool: Pool;
  private readonly telemetry = new DatabaseTelemetry();

  constructor(private readonly envService: EnvService) {
    const env = this.envService.env;
    this.pool = new Pool({
      connectionString: env.databaseUrl,
      application_name: env.serviceName,
      max: 10,
      idleTimeoutMillis: 10_000,
      connectionTimeoutMillis: 5_000,
    });
    this.pool.on('error', (error: Error) => {
      this.telemetry.recordFailure(currentRequestId(), 'platform', 'POOL', 0, error);
    });
  }

  /** Untyped escape hatch for platform infrastructure and health probes only. */
  async query<R extends QueryResultRow = QueryResultRow>(
    text: string,
    values?: unknown[],
  ): Promise<QueryResult<R>> {
    return this.executeQuery<R>(text, 'platform', () => this.pool.query<R>(text, values));
  }

  /**
   * Opens exactly one database transaction. Nesting is rejected instead of
   * silently joining the outer transaction, because a silently shared
   * transaction is how partial commits and lost rollbacks happen.
   */
  async withTransaction<T>(module: string, fn: (tx: TxContext) => Promise<T>): Promise<T> {
    if (!MODULE_NAME_PATTERN.test(module)) {
      throw new DomainError(
        'TRANSACTION_OWNER_INVALID',
        `Transaction owner "${module}" is not a valid module name.`,
        { module },
      );
    }
    if ((transactionScope.getStore()?.depth ?? 0) > 0) {
      throw new DomainError(
        'TRANSACTION_NESTED',
        'Nested transactions are not supported. Pass the active transaction context to the callee.',
        { module },
      );
    }

    const client = await this.pool.connect();
    const query: DatabaseQuery = <R extends QueryResultRow = QueryResultRow>(
      text: string,
      values?: unknown[],
    ) => this.executeQuery<R>(text, module, () => client.query<R>(text, values));
    try {
      await query('BEGIN');
      await query('SELECT set_config($1, $2, true)', ['fynx.module', module]);
      const result = await transactionScope.run(
        { depth: 1 },
        () => fn(createTxContext(module, client, query)),
      );
      await query('COMMIT');
      return result;
    } catch (error) {
      // The wrapper emits a safe failure event without recording exception text.
      await query('ROLLBACK').catch(() => undefined);
      throw error;
    } finally {
      client.release();
    }
  }

  private async executeQuery<R extends QueryResultRow = QueryResultRow>(
    sql: string,
    module: string,
    execute: () => Promise<QueryResult<R>>,
  ): Promise<QueryResult<R>> {
    const startedAt = Date.now();
    try {
      const result = await execute();
      this.telemetry.recordSuccess(
        currentRequestId(),
        module,
        result.command,
        Math.max(0, Date.now() - startedAt),
      );
      return result;
    } catch (error) {
      this.telemetry.recordFailure(
        currentRequestId(),
        module,
        sql,
        Math.max(0, Date.now() - startedAt),
        error,
      );
      throw error;
    }
  }

  async healthCheck(): Promise<DatabaseHealth> {
    const startedAt = Date.now();
    try {
      const result = await this.executeQuery<{ server_version: string }>(
        "SELECT current_setting('server_version') AS server_version",
        'platform',
        () => this.pool.query<{ server_version: string }>(
          "SELECT current_setting('server_version') AS server_version",
        ),
      );
      return {
        ok: true,
        latencyMs: Date.now() - startedAt,
        serverVersion: result.rows[0]?.server_version ?? 'unknown',
      };
    } catch (error) {
      return {
        ok: false,
        latencyMs: Date.now() - startedAt,
        error: 'PostgreSQL readiness check failed.',
      };
    }
  }

  async migrate(directory?: string): Promise<MigrationReport> {
    return runMigrations(this.pool, directory);
  }

  async onModuleDestroy(): Promise<void> {
    await this.pool.end();
  }
}

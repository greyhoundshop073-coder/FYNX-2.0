const SQL_COMMANDS = new Set([
  'SELECT', 'INSERT', 'UPDATE', 'DELETE', 'WITH', 'BEGIN', 'COMMIT', 'ROLLBACK',
  'CREATE', 'ALTER', 'DROP', 'TRUNCATE', 'SET', 'SHOW', 'RESET', 'CALL', 'DO',
]);

export function classifySqlCommand(sql: string): string {
  const command = /^([a-z]+)/iu.exec(sql.trimStart())?.[1]?.toUpperCase();
  return command !== undefined && SQL_COMMANDS.has(command) ? command : 'OTHER';
}

export interface DatabaseTelemetryRecord {
  readonly event: 'database.query.slow' | 'database.query.failed';
  readonly requestId: string;
  readonly module: string;
  readonly command: string;
  readonly durationMs: number;
  readonly exceptionType?: string;
}

export type DatabaseTelemetryWriter = (line: string) => void;

function writeStdout(line: string): void {
  process.stdout.write(line);
}

/**
 * Emits only slow-query and failed-query summaries. SQL text, parameters,
 * identifiers, row contents, connection details and exception messages/stacks
 * are intentionally excluded to prevent a second store of private data.
 */
export class DatabaseTelemetry {
  constructor(
    private readonly write: DatabaseTelemetryWriter = writeStdout,
    private readonly slowQueryThresholdMs = 100,
  ) {}

  recordSuccess(requestId: string, module: string, command: string, durationMs: number): void {
    if (durationMs < this.slowQueryThresholdMs) return;
    this.write(JSON.stringify({
      event: 'database.query.slow',
      requestId,
      module,
      command: classifySqlCommand(command),
      durationMs,
    }) + '\n');
  }

  recordFailure(
    requestId: string,
    module: string,
    command: string,
    durationMs: number,
    error: unknown,
  ): void {
    this.write(JSON.stringify({
      event: 'database.query.failed',
      requestId,
      module,
      command: classifySqlCommand(command),
      durationMs,
      exceptionType: error instanceof Error ? error.constructor.name : 'UnknownError',
    }) + '\n');
  }
}

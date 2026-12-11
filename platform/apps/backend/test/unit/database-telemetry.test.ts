import { describe, expect, it } from '@jest/globals';
import { classifySqlCommand, DatabaseTelemetry } from '../../src/platform/observability/database-telemetry';

describe('database telemetry privacy and volume', () => {
  it('emits only a command category for slow queries, never SQL or parameter values', () => {
    const lines: string[] = [];
    const telemetry = new DatabaseTelemetry((line) => lines.push(line), 100);
    telemetry.recordSuccess('trace-db-123', 'identity', 'SELECT', 145);

    expect(lines).toHaveLength(1);
    const event = JSON.parse(lines[0] ?? '') as Record<string, unknown>;
    expect(event).toEqual({
      event: 'database.query.slow',
      requestId: 'trace-db-123',
      module: 'identity',
      command: 'SELECT',
      durationMs: 145,
    });
    expect(JSON.stringify(event)).not.toContain('SELECT password_hash FROM identity_users');
    expect(JSON.stringify(event)).not.toContain('password=private');
  });

  it('does not log successful queries below the slow-query threshold', () => {
    const lines: string[] = [];
    const telemetry = new DatabaseTelemetry((line) => lines.push(line), 100);
    telemetry.recordSuccess('trace-db-123', 'platform', 'SELECT', 99);
    expect(lines).toEqual([]);
  });

  it('records failure classification but never exception messages or stacks', () => {
    const lines: string[] = [];
    const telemetry = new DatabaseTelemetry((line) => lines.push(line), 100);
    telemetry.recordFailure(
      'trace-db-456',
      'identity',
      'INSERT INTO identity_users (email) VALUES ($1)',
      12,
      new Error('password=never-log-this'),
    );

    const output = lines.join('');
    expect(output).toContain('"event":"database.query.failed"');
    expect(output).toContain('"command":"INSERT"');
    expect(output).toContain('"exceptionType":"Error"');
    expect(output).not.toContain('identity_users');
    expect(output).not.toContain('password=never-log-this');
    expect(output).not.toContain('stack');
  });

  it('classifies a known SQL verb without exposing the SQL statement', () => {
    expect(classifySqlCommand('  update identity_users set last_login_at = now()')).toBe('UPDATE');
    expect(classifySqlCommand('SELECT * FROM private_table')).toBe('SELECT');
    expect(classifySqlCommand('/* private comment */ SELECT 1')).toBe('OTHER');
  });
});

/**
 * Table ownership is the mechanical part of the module boundary (P2-003).
 *
 * One module owns each table. Another module may read it only through that
 * module's public service, never by joining directly. Tests assert this, so the
 * rule survives refactoring instead of living in a document.
 */
export const PLATFORM_OWNED_TABLES = [
  'outbox_messages',
  'idempotency_keys',
  'processed_events',
  'schema_migrations',
] as const;

export type PlatformOwnedTable = (typeof PLATFORM_OWNED_TABLES)[number];

/** Domain tables added by later Phase 2 modules declare their owner here. */
export const TABLE_OWNERSHIP: Readonly<Record<string, readonly string[]>> = Object.freeze({
  platform: PLATFORM_OWNED_TABLES,
  identity: ['identity_users', 'identity_sessions', 'identity_audit_events', 'identity_login_attempts'],
  media: ['media_assets'],
});

const ALL_OWNED_TABLES: ReadonlySet<string> = new Set(Object.values(TABLE_OWNERSHIP).flat());

/**
 * Extracts table names referenced in FROM / INTO / UPDATE / JOIN clauses.
 * Deliberately conservative: it is used to reject cross-module access, so a
 * false positive is a review conversation, never a silent bypass.
 */
export function tablesReferencedIn(sql: string): string[] {
  const withoutComments = sql
    .replace(/--[^\n]*/g, ' ')
    .replace(/\/\*[\s\S]*?\*\//g, ' ');
  const pattern =
    /\b(?:from|join|into|update)\s+(?:only\s+)?["']?([a-z_][a-z0-9_]*)["']?/gi;
  const found = new Set<string>();
  for (const match of withoutComments.matchAll(pattern)) {
    const table = match[1];
    if (table === undefined) continue;
    const normalised = table.toLowerCase();
    if (normalised === 'select' || normalised === 'lateral') continue;
    found.add(normalised);
  }
  return [...found].sort();
}

export interface TableAccessViolation {
  module: string;
  table: string;
  owner: string;
}

/**
 * Returns every table the module touches that it does not own. Platform modules
 * are the exception: they own the shared infrastructure tables by design.
 */
export function findTableAccessViolations(
  module: string,
  sqlStatements: readonly string[],
): TableAccessViolation[] {
  const owned = new Set(TABLE_OWNERSHIP[module] ?? []);
  const violations: TableAccessViolation[] = [];
  for (const sql of sqlStatements) {
    for (const table of tablesReferencedIn(sql)) {
      if (owned.has(table)) continue;
      const owner = Object.entries(TABLE_OWNERSHIP).find(([, tables]) =>
        tables.includes(table),
      )?.[0];
      if (owner === undefined) continue;
      violations.push({ module, table, owner });
    }
  }
  return violations;
}

export function isKnownTable(table: string): boolean {
  return ALL_OWNED_TABLES.has(table);
}

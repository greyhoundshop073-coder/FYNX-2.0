import { DomainError } from '../errors/domain-error';

export const DEFAULT_PAGE_SIZE = 20;
export const MAX_PAGE_SIZE = 100;
const MAX_CURSOR_LENGTH = 512;

export interface PaginationQuery {
  readonly limit: number;
  readonly cursor: string | null;
}

export interface PageResult<T> {
  readonly items: readonly T[];
  readonly hasMore: boolean;
  readonly nextCursor: string | null;
}

interface CursorPayload {
  readonly v: 1;
  readonly values: readonly string[];
}

function invalidCursor(): DomainError {
  return new DomainError('VALIDATION_FAILED', 'The pagination cursor is invalid.');
}

/** Cursor values are opaque to clients and contain only stable ordering keys. */
export function encodePageCursor(values: readonly (string | number)[]): string {
  if (values.length < 1 || values.length > 4) throw invalidCursor();
  const normalised = values.map((value) => String(value));
  if (normalised.some((value) => value.length === 0 || value.length > 128)) throw invalidCursor();
  return Buffer.from(JSON.stringify({ v: 1, values: normalised } satisfies CursorPayload), 'utf8').toString('base64url');
}

export function decodePageCursor(cursor: string): readonly string[] {
  if (cursor.length === 0 || cursor.length > MAX_CURSOR_LENGTH || !/^[A-Za-z0-9_-]+$/.test(cursor)) {
    throw invalidCursor();
  }
  try {
    const decoded: unknown = JSON.parse(Buffer.from(cursor, 'base64url').toString('utf8'));
    if (typeof decoded !== 'object' || decoded === null) throw invalidCursor();
    const payload = decoded as Partial<CursorPayload>;
    if (payload.v !== 1 || !Array.isArray(payload.values) || payload.values.length < 1 || payload.values.length > 4) {
      throw invalidCursor();
    }
    if (payload.values.some((value) => typeof value !== 'string' || value.length === 0 || value.length > 128)) {
      throw invalidCursor();
    }
    return Object.freeze([...payload.values]);
  } catch {
    throw invalidCursor();
  }
}

export function parsePaginationQuery(query: Record<string, unknown>): PaginationQuery {
  const rawLimit = query.limit;
  let limit = DEFAULT_PAGE_SIZE;
  if (rawLimit !== undefined) {
    if (typeof rawLimit !== 'string' && typeof rawLimit !== 'number') {
      throw new DomainError('VALIDATION_FAILED', 'The page limit must be an integer.');
    }
    const parsed = Number(rawLimit);
    if (!Number.isSafeInteger(parsed) || parsed < 1 || parsed > MAX_PAGE_SIZE) {
      throw new DomainError('VALIDATION_FAILED', `The page limit must be between 1 and ${MAX_PAGE_SIZE}.`);
    }
    limit = parsed;
  }
  const rawCursor = query.cursor;
  if (rawCursor === undefined || rawCursor === '') return Object.freeze({ limit, cursor: null });
  if (typeof rawCursor !== 'string') throw invalidCursor();
  decodePageCursor(rawCursor);
  return Object.freeze({ limit, cursor: rawCursor });
}

/** Fetch limit + 1 rows; the extra row signals another page without a COUNT query. */
export function createPageResult<T>(
  rows: readonly T[],
  limit: number,
  cursorValuesFor: (lastVisibleItem: T) => readonly (string | number)[],
): PageResult<T> {
  if (!Number.isSafeInteger(limit) || limit < 1 || limit > MAX_PAGE_SIZE) {
    throw new DomainError('VALIDATION_FAILED', 'The page limit is invalid.');
  }
  const hasMore = rows.length > limit;
  const items = rows.slice(0, limit);
  const last = items.at(-1);
  return Object.freeze({
    items,
    hasMore,
    nextCursor: hasMore && last !== undefined ? encodePageCursor(cursorValuesFor(last)) : null,
  });
}

import type { INestApplicationContext } from '@nestjs/common';
import { DatabaseService, type TxContext } from '../database/database.service';
import type { OutboxHandler } from './outbox.dispatcher';
import type { OutboxRecord } from './outbox.service';

export const ECHO_TOPIC = 'system.echo.requested';

export type EventEffect = (event: OutboxRecord, tx: TxContext) => Promise<void>;

/**
 * Delivery is at-least-once, so every consumer must be idempotent. The dedupe
 * record and the effect share one transaction: a failed effect rolls back its
 * own dedupe row, which means a retry actually re-runs the work instead of being
 * swallowed as "already processed".
 */
export function createDedupeHandler(
  database: DatabaseService,
  consumer: string,
  effect: EventEffect,
): OutboxHandler {
  return async (event) => {
    await database.withTransaction('platform', async (tx) => {
      const claimed = await tx.query(
        `INSERT INTO processed_events (consumer, event_id)
         VALUES ($1, $2)
         ON CONFLICT (consumer, event_id) DO NOTHING
         RETURNING event_id`,
        [consumer, event.id],
      );
      if (claimed.rowCount === 0) return;
      await effect(event, tx);
    });
  };
}

/**
 * The handler registry. A topic with no handler is dead-lettered rather than
 * retried forever, so a missing registration is visible instead of silent.
 */
export function buildHandlers(
  app: INestApplicationContext,
  effects: Partial<Record<string, EventEffect>> = {},
  directHandlers: Partial<Record<string, OutboxHandler>> = {},
): ReadonlyMap<string, OutboxHandler> {
  const database = app.get(DatabaseService);
  const handlers = new Map<string, OutboxHandler>();

  const echoEffect: EventEffect =
    effects[ECHO_TOPIC] ??
    (async () => {
      // Phase 2 foundation has no downstream echo consumer yet; the contract is
      // the durable round trip. Later modules register a real effect here.
    });

  handlers.set(ECHO_TOPIC, createDedupeHandler(database, 'system.echo', echoEffect));
  // Domain-owned consumers transact and deduplicate using their own module tables.
  // This prevents a platform-owned transaction from writing into a domain module.
  for (const [topic, handler] of Object.entries(directHandlers)) {
    if (handler !== undefined) handlers.set(topic, handler);
  }
  return handlers;
}

-- 0002_outbox_consumer_dedupe.sql
-- FYNX-P2-003: at-least-once delivery requires idempotent consumers. Each
-- consumer records the event ids it has already processed; a duplicate delivery
-- is therefore observable and harmless instead of corrupting derived state.

CREATE TABLE IF NOT EXISTS processed_events (
  consumer     text NOT NULL,
  event_id     uuid NOT NULL,
  processed_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (consumer, event_id)
);

CREATE INDEX IF NOT EXISTS processed_events_recent_idx
  ON processed_events (consumer, processed_at DESC);

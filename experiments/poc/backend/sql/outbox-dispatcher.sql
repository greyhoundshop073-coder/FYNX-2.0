-- Apply to the isolated POC messaging schema only.
-- Required by OutboxDispatcher; message + outbox insert remains one transaction.
ALTER TABLE fynx_poc_messaging.outbox
  ADD COLUMN IF NOT EXISTS attempts integer NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS available_at timestamptz NOT NULL DEFAULT now(),
  ADD COLUMN IF NOT EXISTS locked_until timestamptz,
  ADD COLUMN IF NOT EXISTS lock_token uuid,
  ADD COLUMN IF NOT EXISTS last_error text,
  ADD COLUMN IF NOT EXISTS dead_lettered_at timestamptz;

DROP INDEX IF EXISTS fynx_poc_messaging.outbox_dispatch_ready_idx;

CREATE INDEX IF NOT EXISTS outbox_dispatch_ready_idx
  ON fynx_poc_messaging.outbox (available_at, id)
  WHERE published_at IS NULL AND dead_lettered_at IS NULL;

CREATE TABLE IF NOT EXISTS fynx_poc_messaging.outbox_deliveries (
  event_key text PRIMARY KEY,
  event_type text NOT NULL,
  aggregate_id text NOT NULL,
  payload jsonb NOT NULL,
  delivered_at timestamptz NOT NULL DEFAULT now()
);

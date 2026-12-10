-- 0001_platform_outbox.sql
-- FYNX-P2-003: transactional outbox and request idempotency.
-- PostgreSQL is the durable source of truth (DEC-043). The queue is a table so a
-- committed domain write and its event commit atomically.

CREATE TABLE IF NOT EXISTS outbox_messages (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  topic           text NOT NULL CHECK (topic ~ '^[a-z][a-z0-9_.]{2,80}$'),
  payload         jsonb NOT NULL,
  headers         jsonb NOT NULL DEFAULT '{}'::jsonb,
  idempotency_key text NOT NULL,
  status          text NOT NULL DEFAULT 'pending'
                    CHECK (status IN ('pending', 'in_flight', 'delivered', 'dead')),
  attempts        integer NOT NULL DEFAULT 0 CHECK (attempts >= 0),
  available_at    timestamptz NOT NULL DEFAULT now(),
  locked_by       text,
  locked_at       timestamptz,
  last_error      text,
  created_at      timestamptz NOT NULL DEFAULT now(),
  delivered_at    timestamptz,
  CONSTRAINT outbox_topic_idempotency_key_unique UNIQUE (topic, idempotency_key),
  CONSTRAINT outbox_lock_consistency
    CHECK ((status = 'in_flight') = (locked_by IS NOT NULL))
);

CREATE INDEX IF NOT EXISTS outbox_claimable_idx
  ON outbox_messages (status, available_at)
  WHERE status IN ('pending', 'in_flight');

CREATE TABLE IF NOT EXISTS idempotency_keys (
  scope        text NOT NULL,
  key          text NOT NULL,
  request_hash text NOT NULL,
  status       text NOT NULL DEFAULT 'in_progress'
                 CHECK (status IN ('in_progress', 'completed')),
  response     jsonb,
  created_at   timestamptz NOT NULL DEFAULT now(),
  completed_at timestamptz,
  PRIMARY KEY (scope, key),
  CONSTRAINT idempotency_completion_consistency
    CHECK ((status = 'completed') = (completed_at IS NOT NULL))
);

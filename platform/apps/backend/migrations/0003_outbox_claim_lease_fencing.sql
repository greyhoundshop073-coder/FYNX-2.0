-- 0003_outbox_claim_lease_fencing.sql
-- FYNX-P2-003: a worker may finish after its lock expires and another worker
-- reclaims the message. A unique lease token fences stale acknowledgements so
-- an old worker cannot mark the newer worker's claim delivered or failed.

ALTER TABLE outbox_messages
  ADD COLUMN lease_token uuid;

UPDATE outbox_messages
   SET lease_token = gen_random_uuid()
 WHERE status = 'in_flight'
   AND lease_token IS NULL;

ALTER TABLE outbox_messages
  ADD CONSTRAINT outbox_lease_token_consistency
  CHECK ((status = 'in_flight') = (lease_token IS NOT NULL));

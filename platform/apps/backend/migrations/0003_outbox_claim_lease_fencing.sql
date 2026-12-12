-- 0003_outbox_claim_lease_fencing.sql
-- A unique token identifies each claim, including every stale-lock reclaim.
-- This prevents an old worker from overwriting the state of a newer claim.

ALTER TABLE outbox_messages
  ADD COLUMN lease_token uuid;

UPDATE outbox_messages
   SET lease_token = gen_random_uuid()
 WHERE status = 'in_flight'
   AND lease_token IS NULL;

ALTER TABLE outbox_messages
  ADD CONSTRAINT outbox_lease_token_consistency
  CHECK ((status = 'in_flight') = (lease_token IS NOT NULL));

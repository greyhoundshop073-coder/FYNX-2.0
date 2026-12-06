# DEC-025 Queue Comparison

This folder contains evidence from an isolated, disposable PostgreSQL/Redis experiment only.

## Run

From `experiments/poc/backend`:

```sh
POC_MODE=true DATABASE_URL=postgres://fynx_poc:local_only_poc_password@127.0.0.1:55432/fynx_poc REDIS_URL=redis://127.0.0.1:56379 npm run test:postgres
POC_MODE=true DATABASE_URL=postgres://fynx_poc:local_only_poc_password@127.0.0.1:55432/fynx_poc REDIS_URL=redis://127.0.0.1:56379 npm run test:messaging
POC_MODE=true DATABASE_URL=postgres://fynx_poc:local_only_poc_password@127.0.0.1:55432/fynx_poc REDIS_URL=redis://127.0.0.1:56379 npm run benchmark:queues
```

The CI workflow starts ephemeral PostgreSQL and Redis service containers for the job and runs the same commands. The benchmark emits JSON with enqueue time, end-to-end time, throughput and p50/p95/max queue latency for the same synthetic no-op workload.

## Interpretation limits

- The queue comparison is a first-pass single-run throughput/latency smoke test, not a statistically powered benchmark.
- Jobs do no application work; results are runner/container-specific.
- It does not yet test retry/backoff, process kill, queue outage/restart, dead-letter handling, multi-worker scale, durable idempotency, or database failover.
- PostgreSQL integration tests do test transactional last-unit reservation, rollback of failed reservation, and concurrent duplicate-event idempotency against a real local PostgreSQL engine.
- None of these results select a production queue or authorize cloud provisioning.


## Messaging persistence contract

`npm run test:messaging` runs a disposable PostgreSQL integration contract for one-to-one conversation storage:
- Non-members cannot read or send messages.
- Thirty-two concurrent retries with the same sender/idempotency key create one message and one transactional outbox event.
- The outbox row and message become visible together after commit, so an event consumer has a durable record to process.
- Authorized readers can resume from a message-ID cursor and receive the next messages in order.
- Removing conversation membership prevents later reads and sends.

The test does **not** implement a WebSocket gateway, push transport, offline client queue, outbox dispatcher, delivery receipts or end-to-end encryption. It validates persistence and authorization boundaries only.


## Double-entry ledger contract

`npm run test:ledger` validates an isolated, synthetic journal:
- Integer minor-unit amounts only; all entries in one three-letter currency.
- Debits and credits must balance and be positive.
- Concurrent duplicate postings with the same idempotency key produce one journal.
- Reusing a key with a different request payload is rejected.
- A deferred database constraint rejects unbalanced direct SQL writes at commit.
- Database triggers reject UPDATE/DELETE of posted journal headers and entries, and reject adding new ledger rows after the journal-creation transaction.

This is a journal-integrity experiment only. It does not provide a wallet, hold customer funds, initiate payments, or implement payout/escrow behavior.


## NestJS messaging HTTP API

With the disposable schema fixtures configured, the POC API exposes:
- `POST /poc/conversations/:conversationId/messages` — authenticated member sends a message with an idempotency key and optional canonical product reference.
- `GET /poc/conversations/:conversationId/messages?afterId=<message-id>&limit=<1..100>` — authenticated member reads history or reconnects from a message cursor.

The controller derives the sender from the synthetic bearer session; it does not accept a caller-supplied sender ID. The database service checks conversation membership, persists the message and outbox event in one transaction, and suppresses duplicate requests by the unique idempotency key.

CI exercises the HTTP routes against an ephemeral PostgreSQL schema. This is a Phase 0 API experiment only; it has no live WebSocket/outbox dispatcher, push transport, session refresh, production identity provider or production database migrations.

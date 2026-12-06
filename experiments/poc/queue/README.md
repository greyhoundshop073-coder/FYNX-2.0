# DEC-025 Queue Comparison

This folder contains evidence from an isolated, disposable PostgreSQL/Redis experiment only.

## Run

From `experiments/poc/backend`:

```sh
POC_MODE=true DATABASE_URL=postgres://fynx_poc:local_only_poc_password@127.0.0.1:55432/fynx_poc REDIS_URL=redis://127.0.0.1:56379 npm run test:postgres
POC_MODE=true DATABASE_URL=postgres://fynx_poc:local_only_poc_password@127.0.0.1:55432/fynx_poc REDIS_URL=redis://127.0.0.1:56379 npm run benchmark:queues
```

The CI workflow starts ephemeral PostgreSQL and Redis service containers for the job and runs the same commands. The benchmark emits JSON with enqueue time, end-to-end time, throughput and p50/p95/max queue latency for the same synthetic no-op workload.

## Interpretation limits

- The queue comparison is a first-pass single-run throughput/latency smoke test, not a statistically powered benchmark.
- Jobs do no application work; results are runner/container-specific.
- It does not yet test retry/backoff, process kill, queue outage/restart, dead-letter handling, multi-worker scale, durable idempotency, or database failover.
- PostgreSQL integration tests do test transactional last-unit reservation, rollback of failed reservation, and concurrent duplicate-event idempotency against a real local PostgreSQL engine.
- None of these results select a production queue or authorize cloud provisioning.

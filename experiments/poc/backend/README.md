# Backend contract spike

Dependency-free, deterministic domain contract tests used as the first security/data-integrity harness before wiring the same rules into NestJS + PostgreSQL/queue adapters.

Run:
```sh
node --version
npm --version
npm run test:contracts
```

Coverage:
- Owner-scoped resource access and inactive-session denial.
- Idempotent duplicate webhook/job effect suppression.
- Single-process final-unit inventory reservation invariant.
- Positive balanced debit/credit ledger validation.
- AI consequential execution requiring authenticated matching scope and fresh explicit confirmation.

**Limitations:** these are domain-level unit tests, not proof of HTTP/WebSocket authorization, database transaction isolation, multi-process concurrency, ledger immutability, or full payment/order settlement. The separate PostgreSQL-backed NestJS webhook integration suite verifies raw-body HMAC-SHA256 validation, durable event-ID idempotency and conflicting-replay rejection. It is a synthetic receipt test, not a live payment adapter or settlement implementation.


## Outbox reliability boundary

The isolated PostgreSQL outbox dispatcher claims one event immediately before handling it, renews the lease while the handler runs, and acknowledges only while its lock token remains authoritative. Delivery is at-least-once: every consumer must be idempotent on the event key. Failed delivery attempts use bounded exponential retry (default maximum eight attempts; test override supported). At the limit the row is marked with `dead_lettered_at` and excluded from further automatic claims. Only the fixed `DELIVERY_FAILED` code is persisted; arbitrary handler exception messages are intentionally discarded because they can contain credentials or private payload fragments. The worker reports aggregate failure/dead-letter counts without logging event payloads.

This is POC dead-letter isolation, not a production operator console, replay workflow, retention policy, alerting system or audited manual-redrive control. Those remain open operational requirements.


## Marketplace price-sort boundary

The catalogue API sorts PostgreSQL minor-unit prices only when the filtered result set contains one currency. A multi-currency result returns HTTP 400 for `price_asc` or `price_desc`; `newest` remains available. The POC deliberately does not invent FX rates, base currency or conversion/rounding policy. The integration fixture includes NGN and USD listings and checks both the rejection and single-currency filtered case.

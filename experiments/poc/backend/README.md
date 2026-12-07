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

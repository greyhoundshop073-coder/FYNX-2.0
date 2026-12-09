# FYNX 2.0 — Phase 0 Reliability and Operations Evidence

**Scope:** isolated POC only (`experiments/poc/backend`). No production infrastructure is proposed here.
**Purpose:** record what reliability behaviour is *demonstrated* versus what remains a production gate.

## 1. Delivery pipeline: verified behaviour

All items below are exercised against real PostgreSQL, not mocks.

| Behaviour | Evidence | Result |
|---|---|---|
| Concurrent workers claim each event exactly once | `test/outbox-dispatcher.integration.ts` — 20 events, two workers | PASS |
| Transient handler failure records a safe code and retries | same suite | PASS |
| Worker crash leaves a reclaimable lease | expired-lease reclaim | PASS |
| Crash after side effect, before acknowledgement | one business effect across two attempts | PASS |
| Duplicate delivery key with conflicting payload fails closed | inbox conflict case | PASS |
| A worker does not pre-claim a sequential batch | second worker claims the next event | PASS |
| Long handler keeps its lease (heartbeat) | 6.5 s handler, 5 s lease | PASS |
| Poison event stops retrying at the bound | bounded retries, dead-letter exclusion | PASS |
| **Dead-letter visibility for operators** | `listDeadLetters()` returns only unacknowledged dead letters | PASS |
| **Dead-letter replay restores the retry budget** | `replayDeadLetter()` resets attempts, clears error/dead-letter, re-queues | PASS |
| **Acknowledged events are never replayable** | `replayDeadLetter()` returns false after acknowledgement | PASS |
| **Retention purges only acknowledged rows** | `purgeAcknowledgedDeliveries(86400)` deletes 1, retains pending + dead-lettered | PASS |

Handler error text is never persisted: the column only ever holds the fixed code `DELIVERY_FAILED`,
because handler messages can contain credentials, payload fragments or personal data.

## 2. Operator runbook (POC)

1. **Detect** — query dead letters: `listDeadLetters()` ordered by `dead_lettered_at`.
   In production this becomes an alert on `count(dead_lettered_at) > 0`.
2. **Triage** — read `event_type`, `aggregate_id` and `attempts`. The stored `last_error` is
   intentionally coarse; the detailed cause must be correlated by `event_key` in application logs.
3. **Fix** — repair the consumer defect or the upstream payload. Never edit the event payload in place;
   that would make the recorded event disagree with the business fact it represents.
4. **Replay** — `replayDeadLetter(eventKey)` returns the event to the queue with a full retry budget.
   The consumer must remain idempotent on `event_key`; replay relies on that, not on new guarantees.
5. **Verify** — confirm the row now has `published_at` set and `dead_lettered_at` null.
6. **Retain** — dead letters are never auto-purged. Discarding one is an explicit operator decision with
   a recorded reason; there is no silent-deletion path in the code.

## 3. Data inventory and retention (POC)

| Store | Contents | Personal data | POC retention | Production gate |
|---|---|---|---|---|
| `sessions` | Session/refresh records | Identifier, timestamps | Revoked/expired rows retained for audit | Define deletion window + legal basis |
| `profiles` | Bio text | Yes | Until deleted | GDPR/CCPA deletion workflow |
| `media_assets` | Ownership + checksum + size | Indirect | Until deleted | Storage provider lifecycle policy |
| `posts` | Post body + attachments | Yes | Until deleted | Deletion cascade + takedown |
| `messages` | Message bodies | Yes | Until deleted | Retention + legal hold policy |
| `notifications` | Recipient + target | Yes | Until deleted | Retention + preference enforcement |
| `ledger_*` | Double-entry records | Indirect | Append-only | Financial record retention (legal) |
| `outbox` | Event envelopes | Payload-dependent | Acknowledged rows purgeable; dead letters retained | Archive strategy |
| `fynx_poc_idempotency` | Key → resource mapping | No | TTL decision required | Expiry policy |

**Deletion is not yet implemented end-to-end.** No endpoint deletes a user's data across these tables.
This is the single largest Phase 1 privacy gap and is recorded as an open decision, not as complete.

## 4. Observability

- **Demonstrated:** structured request logging with a request id on every failure, one error envelope,
  generic 5xx messages in production-like mode, dead-letter counters returned from `dispatchBatch`, and
  the dead-letter listing used by the runbook above.
- **Not demonstrated:** metrics, tracing, alert routing, dashboards. `OBS-001`/`OBS-002` remain
  `POC-PARTIAL` / `NOT-IMPLEMENTED` in the traceability matrix.
- **Production gate:** choose a monitoring/alerting provider and define SLOs before Phase 1 launch.

## 5. Incident response (POC)

| Scenario | Current behaviour | Gap |
|---|---|---|
| PostgreSQL unavailable | Requests fail with `503`; no partial writes (transaction rollback) | No retry budget/circuit breaker |
| Redis unavailable | Rate limiting fails closed (requests rejected, not silently allowed) | Documented policy only; no queueing |
| Poison event | Dead-lettered after bounded attempts, visible to operators | No automatic alert |
| Worker crash | Lease expires, another worker reclaims | No worker liveness metric |
| Credential leak in logs | Handler errors never persisted; tokens not logged | Log scrubbing not automated |

## 6. Backup and restore

**Not implemented.** No backup, PITR or restore rehearsal exists in the POC, and none should be simulated
here. Production gate: define RPO/RTO, enable provider PITR, and rehearse one restore before Phase 1
go-live. Recorded as an open gate — not claimed as verified.

## 7. Threat model (POC scope)

| Threat | Control | Verified |
|---|---|---|
| Session theft / fixation | Rotating opaque tokens, revocation, expiry | Yes |
| Horizontal privilege escalation | Every resource read/write derives the principal from the session, never from the request body | Yes |
| Resource enumeration | Cross-owner access returns `404`, not `403` | Yes |
| Replay of a write request | `Idempotency-Key` + request hash; reused key with different payload → `409` | Yes |
| Webhook forgery | Raw-body signature verification | Yes |
| Webhook replay / reordering | Signed timestamp, duplicate and out-of-order handling | Yes |
| Oversell under concurrency | Row-level reservation with concurrency tests | Yes |
| Ledger imbalance | Double-entry constraints + rollback tests | Yes |
| Abuse / brute force | Distributed rate limiting with fail-closed policy | Yes |
| SQL injection | Parameterized queries; schema names validated against an allowlist | Yes |
| Secret leakage in errors | Generic 5xx + fixed failure codes | Yes |

Out of scope for the POC and unverified: MFA, device trust, WAF/DDoS, secret rotation, supply-chain
signing, and all payment-provider security obligations.

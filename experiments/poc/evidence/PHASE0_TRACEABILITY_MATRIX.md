# FYNX 2.0 — Phase 0 Traceability Matrix

**Purpose:** map every canonical Feature Register identifier to what the isolated POC actually proves, so
Phase 1 planning starts from evidence instead of intent.

**Baseline:** branch `poc/task05-backend-security-reliability`.
**Register source:** `docs/FYNX_FEATURE_REGISTER.md` (authoritative; this file does not replace it).
**Rule applied:** a feature is only marked verified when an automated check exercises the authoritative
code path. Documents, fixtures and source inspection never count as verification.

## Status vocabulary

| Status | Meaning |
|---|---|
| `POC-VERIFIED` | Automated server-side check exercises the real implementation on PostgreSQL/Redis. |
| `POC-PARTIAL` | Some authoritative server path is verified; a named part of the feature is not. |
| `CONTRACT-ONLY` | Only a contract/fixture exists (no live provider or no client). |
| `NOT-IMPLEMENTED` | Nothing exists in the POC; Phase 1+ scope. |
| `PRODUCTION-GATE` | Requires a decision, provider, credential or legal input before any implementation. |

## Identity and profiles

| Register ID | POC status | Verified evidence | Owner | Disposition |
|---|---|---|---|---|
| ID-001 sessions | POC-VERIFIED | Session persistence, rotation, expiry and revocation suites | Backend | Phase 1 extends to device management |
| ID-002 profiles | POC-PARTIAL | TASK-03 profile read/update, ownership isolation, validation | Backend | Add avatar/cover, privacy flags |
| ID-003 verification/devices/logout-all | POC-PARTIAL | Revocation of issued sessions is verified; email/SMS verification absent | Backend | PRODUCTION-GATE: verification provider |
| ID-004 profile media/privacy | POC-PARTIAL | Media asset registration and ownership checks | Backend | Add processing/thumbnail lifecycle |

## Social and creation

| Register ID | POC status | Verified evidence | Owner | Disposition |
|---|---|---|---|---|
| SOC-001 feed/posts/media | POC-PARTIAL | Idempotent post publish, post detail, media registration/completion, feed read | Backend | Comments, reactions, follows are Phase 1 |
| SOC-002 stories/groups/saves | NOT-IMPLEMENTED | — | Product | Phase 1+ |
| SOC-003 feed ranking | NOT-IMPLEMENTED | Feed is chronological only | Product | Needs ranking decision |
| SOC-004 post detail/comments | POC-PARTIAL | Post detail read verified; threaded comments absent | Backend | Phase 1 |
| SOC-005 stories | NOT-IMPLEMENTED | — | Product | Phase 1+ |
| SOC-006 groups | NOT-IMPLEMENTED | — | Product | Phase 1+ |
| SOC-007 social safety | NOT-IMPLEMENTED | — | Trust & Safety | See SAF-* |
| CRT-001 composer | POC-PARTIAL | Post create contract with validation and idempotency | Backend | Client composer UI unverified |
| CRT-002/003 camera, video, editing | NOT-IMPLEMENTED | Only a media *record* model exists; no capture/processing | Mobile | Device-bound; needs native build evidence |
| CRT-004 media library/transcoding | NOT-IMPLEMENTED | — | Backend | PRODUCTION-GATE: storage + transcoding provider |

## Messaging and notifications

| Register ID | POC status | Verified evidence | Owner | Disposition |
|---|---|---|---|---|
| MSG-001 conversations/messages | POC-VERIFIED | Conversation create, membership authorization, message persistence, idempotent send | Backend | Attachments reuse the media asset model |
| MSG-002 delivery/read/reconnect | POC-PARTIAL | Server-side message ordering and duplicate suppression verified | Backend | Client reconnect/read receipts unverified |
| MSG-003 voice/video | NOT-IMPLEMENTED | — | Mobile | PRODUCTION-GATE: RTC provider |
| MSG-004/005/006 requests, groups, edit/delete | NOT-IMPLEMENTED | — | Backend | Phase 1+ |
| NTF-001 notification centre | POC-PARTIAL | Recipient-scoped notification target resolution with route payload | Backend | Delivery channels absent |
| NTF-002/003 push, deep links, dedup | CONTRACT-ONLY | Target route contract only; no push provider | Mobile | PRODUCTION-GATE: push credentials |

## Marketplace

| Register ID | POC status | Verified evidence | Owner | Disposition |
|---|---|---|---|---|
| MKT-001 shelves/campaigns | NOT-IMPLEMENTED | — | Product | Phase 1+ |
| MKT-002 search/filters | POC-PARTIAL | Listing search with trigram index; filter/sort subsets | Backend | Ranking decision open |
| MKT-003 product detail/variants | POC-PARTIAL | Listing + variant persistence and read | Backend | — |
| MKT-004 shops/onboarding | POC-PARTIAL | Seller ownership on listings verified | Backend | Onboarding/verification absent |
| MKT-005 wishlist/compare | NOT-IMPLEMENTED | — | Product | Phase 1+ |
| MKT-006 product-context messaging | POC-PARTIAL | Messaging exists; product-context linking absent | Backend | Phase 1 |
| MKT-007 cart/checkout/payment | NOT-IMPLEMENTED | — | Payments | PRODUCTION-GATE: live provider prohibited in Phase 0 |
| MKT-008 fulfilment/returns | NOT-IMPLEMENTED | — | Product | Phase 1+ |
| MKT-009 reviews/seller centre | NOT-IMPLEMENTED | — | Product | Phase 1+ |
| MKT-010 canonical product identity | POC-PARTIAL | Single listing/variant identity model | Architecture | Confirm cross-surface reuse |
| MKT-011 campaign advertising | NOT-IMPLEMENTED | — | Product | PRODUCTION-GATE: legal + billing |
| MKT-012/013 fees, escrow, disputes | CONTRACT-ONLY | Ledger entries and fee snapshot columns exist; no live money | Payments | PRODUCTION-GATE: DEC-025 |
| MKT-014 handover/evidence | NOT-IMPLEMENTED | — | Product | Phase 1+ |
| MKT-015 inventory reservation | POC-VERIFIED | Marketplace PostgreSQL API tests: 40 concurrent requests against one remaining variant yield exactly one reservation and 39 conflicts; same-key replay is idempotent; different-payload key reuse rejected; seller self-reservation and non-owner release denied; owner release replay is safe; lazy expiry restores stock exactly once. Expo and Flutter reservation/release clients are tested. | Backend + Mobile | Synthetic 15-minute holds only; no order, checkout, payment or expiry worker |
| MKT-016 provider webhook | POC-VERIFIED | Signature verification, duplicate and out-of-order handling | Backend | Synthetic events only |

## Wallet, payments, AI, platform

| Register ID | POC status | Verified evidence | Owner | Disposition |
|---|---|---|---|---|
| WAL-001 ledger history | POC-PARTIAL | Balanced double-entry ledger with constraints and rollback | Backend | Statements/receipts absent |
| WAL-002/003 transfers, funding, payouts | NOT-IMPLEMENTED | — | Payments | PRODUCTION-GATE: licensing |
| WAL-004/005/006 wallet UX, deposits, reconciliation | NOT-IMPLEMENTED | — | Payments | PRODUCTION-GATE |
| AI-001 assistant/conversations | NOT-IMPLEMENTED | Extension points and permission boundaries documented only | AI | PRODUCTION-GATE: provider + data-use decision |
| AI-002/003/004 writing, shopping, voice | NOT-IMPLEMENTED | — | AI | PRODUCTION-GATE |
| AI-005 AI studio/privacy/usage | CONTRACT-ONLY | Documented permission/audit boundaries; no runtime | AI | PRODUCTION-GATE |
| PAY-001 provider abstraction/webhooks | POC-PARTIAL | Signed webhook verification + idempotent receipt verified | Backend | No live provider by design |
| PAY-002 refunds/chargebacks | NOT-IMPLEMENTED | — | Payments | PRODUCTION-GATE |
| SRCH-001 universal search | POC-PARTIAL | Marketplace search only | Backend | Phase 1 expands entities |
| SRCH-002/003 global search, suggestions | NOT-IMPLEMENTED | — | Backend | Phase 1+ |
| SAF-001/002/003 safety, moderation, abuse | NOT-IMPLEMENTED | Rate limiting exists as abuse control only | Trust & Safety | Phase 1+ |
| ADM-001/002/003 admin, audit, approvals | NOT-IMPLEMENTED | — | Platform | Phase 1+ |
| BIZ-001/002 business profiles, seller centre | NOT-IMPLEMENTED | — | Product | Phase 1+ |
| GLO-001/002 locale, currency, RTL | NOT-IMPLEMENTED | — | Platform | Phase 1+ |
| OBS-001 logs/metrics/traces | POC-PARTIAL | Structured request-id logging, generic 5xx, dead-letter visibility | Backend | Metrics/tracing are a production gate |
| OBS-002 crash/perf/alerting | NOT-IMPLEMENTED | — | Platform | PRODUCTION-GATE: monitoring vendor |
| REL-001 weak network, offline, retry | POC-PARTIAL | Outbox retry, lease recovery, crash-window idempotency, dead-letter replay and retention verified | Backend | Client offline queue unverified |

## Traceability defects found

1. The canonical register carries no task, owner-of-record or disposition column, so register-to-task
   traceability is reconstructed here rather than read from the register itself. Recommended: add
   `Task`, `Owner` and `Disposition` columns to `docs/FYNX_FEATURE_REGISTER.md` under Project Lead
   authority (this file must not fork it).
2. `P0-001`–`P0-009` identifiers appear only inside the three `FYNX_P0_005_*` backend documents. There is
   no canonical P0-001…P0-009 definition register, so per-ID status for the non-005 identifiers cannot
   be honestly assigned. See `PHASE0_EXIT_REPORT.md` §8.

## Verification log (final execution cycle)

Appended after the review corrections. Each entry is a check that actually ran on this branch; entries are
dated by the commit they validated.

| Date | Check | Result | Evidence |
|---|---|---|---|
| 2026-12-08 | Distributed rate limiting against real Redis (`test:rate-limit`) | **9 passed, 0 skipped** | includes two-instance shared budget, concurrency, window expiry, per-principal and per-bucket isolation, TTL, fail-closed on store loss, local-degrade policy, and **Redis restart resuming shared enforcement** |
| 2026-12-08 | Typecheck | PASS | `tsc --noEmit` |
| 2026-12-08 | Unit suites | **88/88 PASS** | 11 suites |
| 2026-12-08 | Security suites | **44/44 PASS** | 5 suites |
| 2026-12-08 | Outbox delivery, retry, crash recovery, dead-letter replay, retention | **11/11 PASS** | real PostgreSQL |
| 2026-12-08 | TASK-04/05/07 social contracts | **13/13 PASS** | real PostgreSQL |
| 2026-12-08 | TASK-03 profile API | **8/8 PASS** | real PostgreSQL |

### Corrections to earlier claims

- **Redis restart is no longer unproven.** An earlier cycle recorded 8 passing with the restart scenario
  skipped because no `redis-server` binary was configured. With a real server the scenario runs and
  passes, so the rate limiter is now fully evidenced rather than partially evidenced.
- **Exact-head CI.** Heads containing only documentation or evidence produced **no** GitHub Actions run
  because of workflow path filters. The branch workflow now triggers on `experiments/poc/evidence/**`, so
  evidence commits re-validate the backend. The 0-run mechanism is documented in
  `PHASE0_EXIT_REPORT.md` §12.1 rather than left as an unexplained gap.
- **No duplicate handoff.** The Project-Lead-owned handoff on this branch is byte-identical to the PR #12
  version; this workstream's evidence lives in backend-owned documents (`PHASE0_EXIT_REPORT.md`
  Appendix A holds the text to append to PR #12).

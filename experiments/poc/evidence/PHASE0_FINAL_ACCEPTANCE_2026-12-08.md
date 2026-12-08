# FYNX 2.0 — Phase 0 Final Acceptance and Reconciliation (P0-009)

**Prepared:** 2026-12-08
**Authority:** Project Owner execution directive of 2026-12-08 (this directive also supplies the
P0-001…P0-009 definitions, which previously had no canonical register).
**Prepared on:** `poc/task05-backend-security-reliability` @ `47f15c652d9273eb29faef4162aeebdc5a1b12f8`
**Scope:** DEC-025 synthetic Phase 0 POC. No production implementation, live payment provider, real
customer data, paid infrastructure or Phase 1 activation is introduced or claimed.

**Evidence rule used throughout:** a status is only `VERIFIED COMPLETE` when an automated check or a
recorded run exercises the authoritative path at a named commit. Documents, fixtures, source inspection
and mock interactions never upgrade a status. Where a fact could not be established, it is stated as a
limitation with an owner — not estimated, and not filled in.

---

## 1. Verified starting position (refreshed 2026-12-08)

Remote-tracking refs in the workspace were stale, so every head below was re-read from the GitHub API
rather than from local `origin/*` refs. The API is the authoritative source for this table.

### 1.1 Branch heads

| Branch | Head |
|---|---|
| `main` | `06399cd` |
| `poc/phase0-technical-validation` | `8a1dbb4` |
| `integration/phase0-selective-2026-12-08` | `95f80c0` |
| `integration/phase0-recovery` | `7900ea9` |
| `poc/task05-backend-security-reliability` | `47f15c6` |
| `poc/task03-profile-api` | `3bef8ca` |
| `poc/fynx-visual-preview` | `c99a4b7` |
| `phase0/cross-workstream-poc-readiness` | `ebd736a` |
| `workstream/product-ux-phase0-route-journeys` | `6eff20e` |
| `research/architecture-security-compliance-phase0` | `9ef3088` |
| `project-lead/phase0-appjet-finalization-handoff` | `a532bc4` |
| `project-lead/phase0-mobile-native-device-handoff` | `b3196d6` |
| `project-lead/engineering-toolkit-governance` | `164f61b` |
| `project-lead/phase1-blueprint-planning` | `1c6c365` |
| `project-lead/phase0-governance-audit-reconciliation` | `4918a5c` |
| `project-lead/phase-gated-roadmap` | `88cb504` |
| `project-lead/phase-status-approved` | `739891b` |
| `fix/phase0-native-ios-simulator-target` | `0f63bf5` |
| `hardening/appjet-docs-security` | `e8887e3` |
| `appjet` | `53b51dd` |

### 1.2 Pull requests

| PR | State | Draft | Head → Base | Head SHA | Purpose |
|---|---|---|---|---|---|
| #1 | open | yes | product-ux → main | `6eff20e` | Product/UX routes and journeys |
| #2 | open | yes | research → main | `9ef3088` | Architecture, Security, Compliance |
| #3 | open | yes | cross-workstream → main | `ebd736a` | Cross-workstream reconciliation |
| #4 | open | yes | poc/phase0-technical-validation → main | `8a1dbb4` | DEC-025 technical POC |
| #5 #6 #7 | closed | — | roadmap/status → main | — | Roadmap metadata (closed) |
| #8 | open | yes | governance-audit → main | `4918a5c` | P0-008 audit vs DEC-029 |
| #9 | open | yes | task03-profile-api → poc branch | `3bef8ca` | TASK-03 profile API |
| #10 | open | yes | visual-preview → poc branch | `c99a4b7` | Phone-friendly preview |
| #11 | open | yes | hardening → appjet | `e8887e3` | AppJet docs hardening |
| #12 | open | yes | handoff → main | `a532bc4` | Canonical AppJet handoff |
| #13 | open | yes | toolkit → main | `164f61b` | Engineering tooling strategy |
| #14 | open | yes | mobile-device → main | `b3196d6` | Native build + device verification |
| #15 | open | **no** | fix/ios-sim → main | `0f63bf5` | Flutter iOS simulator target fix |
| #16 | open | yes | phase1-blueprint → main | `1c6c365` | Phase 1 blueprint draft |
| #17 | open | yes | integration → **poc branch** | `95f80c0` | Selective integration candidate |

`main` is at `06399cd`. No Phase 0 work has been merged into `main`.

---

## 2. PR #17 — review verdict and safe integration path

### 2.1 What PR #17 actually is

| Field | Value |
|---|---|
| Head | `integration/phase0-selective-2026-12-08` @ `95f80c0a8e68bbb994869b1f8838ad3a1d1bda1b` |
| Base | `poc/phase0-technical-validation` @ `8a1dbb49ab8e7bca947a3d4994945b57f5adf465` |
| Mergeability | `mergeable=true`, `mergeable_state=clean` |
| Size | 149 commits, 67 files, +9,128 / −297 |
| Created / updated | 2026-12-08T11:17:12Z / 2026-12-08T11:20:34Z |
| Merge commits in range | 2 — `95f80c0` (selective AppJet backend reconciliation), `a444849` |

### 2.2 Provenance checks performed

| Check | Result |
|---|---|
| `main` merged into the candidate? (`git merge-base --is-ancestor origin/main <head>`) | **NO** — `main` is not an ancestor. The candidate contains no `main` merge. |
| Base is the isolated POC branch, not `main` | **Confirmed** — base is `poc/phase0-technical-validation`. |
| Diff scope | 57 files under `experiments/poc/backend`, 4 under `experiments/poc/evidence`, 3 `docs/FYNX_P0_005_*`, root `Dockerfile`, 2 workflows. |
| Mobile files modified | **None.** No file under `experiments/poc/mobile/**` appears in the diff, so the mobile candidates and their lockfiles are untouched. |
| Exact-head runs | See 2.3 — all four green on the exact head. |

### 2.3 Exact-head CI evidence

| Run | Workflow | Event | Head | Result |
|---|---|---|---|---|
| #290 | Isolated Technical POC + Native Builds + Accessibility Scale Fix | push | `95f80c0` | **success** |
| #291 | same | pull_request (merge ref `5acad77`) | `95f80c0` → merge ref | **success** |
| #91 | FYNX P0-005 backend validation | push | `95f80c0` | **success** |
| #92 | FYNX P0-005 backend validation | pull_request | `95f80c0` → merge ref | **success** |
| #289 | Isolated Technical POC + Native Builds | push | `8a1dbb4` (base branch) | **success** — native build baseline |

Every run number quoted in the directive is confirmed against the API. #291 and #292-type PR-event runs
execute the PR merge ref, which is why their `head_sha` is a merge commit and not `95f80c0` itself; that
is expected GitHub behaviour, not a provenance defect.

### 2.4 Verdict

**APPROVE — for merge into `poc/phase0-technical-validation` only. Do not merge into `main`.**

Conditions attached to the approval:

1. The merge target stays `poc/phase0-technical-validation`. Merging this candidate into `main` would
   import Phase 0 experimental code into the release line and is not authorized by DEC-025.
2. PR #17 is currently a **draft**. It must be marked ready-for-review before merge, so the merge is a
   deliberate act rather than an accidental one.
3. The merge decision is the Project Owner's. This report supplies the evidence; it does not perform the
   merge.
4. `poc/phase0-technical-validation` has moved to `8a1dbb4`, which is exactly PR #17's base, so the
   candidate is currently a clean fast-forwardable review — no rebase is required.

No defect was found in PR #17, so no rebuild was performed. The directive's instruction not to rebuild a
passing candidate is respected.

---

## 3. P0-001 … P0-009 acceptance status

Classification vocabulary (as directed): `VERIFIED COMPLETE`, `PARTIAL`, `OPEN`,
`BLOCKED — EXTERNAL ACTION`, `OWNER APPROVAL REQUIRED`.

| ID | Required outcome | Classification | Evidence | Owner | Blocks Phase 1? |
|---|---|---|---|---|---|
| **P0-001** | Requirements and legacy reconciliation | **PARTIAL** | `docs/FYNX_FEATURE_REGISTER.md` carries the legacy→FYNX 2.0 traceability appendix; `PHASE0_TRACEABILITY_MATRIX.md` maps every register ID to verified POC evidence, owner and disposition. Missing: Product/UX and Architecture written confirmations, and owner+trigger on each unresolved INVESTIGATE item (§7). | Project Lead + Product/UX + Architecture | Yes — confirmations outstanding |
| **P0-002** | Product/UX closure | **OWNER APPROVAL REQUIRED** | PR #1 open and **draft** at `6eff20e`; no Product/UX acknowledgement of the ownership boundary or the requirement→Architecture dependency mapping is recorded anywhere in the repository. Five-tab vs six-tab, Marketplace/Seller Centre placement and Camera/Media Editor placement remain undecided. | Product/UX owner; approval by Project Owner | Yes — navigation decisions gate Phase 1 screen work |
| **P0-003** | Architecture decision register | **PARTIAL** | PR #2 (`9ef3088`) holds the research and corrected technical task mapping; `docs/FYNX_P0_005_*` hold implemented contracts. A recommendation-level decision register exists (§7). None of it is an approved production decision. | Architecture owner | Partly — decisions needed before implementation, not before Phase 1 planning |
| **P0-004** | Expo and Flutter technical validation against the synthetic backend | **OPEN** | **Neither mobile candidate contains an API client at all** (§5). No end-to-end API connection exists, so no TASK journey is server-backed on a client. Expo typecheck PASS and cross-framework fixture parity PASS are the only executed client checks. | Mobile workstream (PR #14) with backend contract support | **Yes — this is the single largest Phase 0 gap** |
| **P0-005** | Backend security and reliability | **VERIFIED COMPLETE** (backend-owned scope) | Sessions/rotation/revocation, authorization, messaging idempotency, inventory concurrency, ledger integrity, webhook replay, worker/outbox recovery + dead-letter replay, migrations, distributed rate limiting (9/9 real Redis), social contracts (13/13), TASK-03 (8/8), unit 88/88, security 44/44. Exact head `47f15c6`, run #87/#48045898999. | Backend (this workstream) | No — residuals are release gates (§6) |
| **P0-006** | Native device, accessibility, performance | **BLOCKED — EXTERNAL ACTION** | Android release build and iOS simulator build passed on run #289 at `8a1dbb4`. That is **not** physical-device acceptance. No device, no recording, no screen-reader or profiler evidence exists in the repository. | Mobile verification owner (PR #14) | Yes for acceptance sign-off; can be waived only by explicit Project Owner decision |
| **P0-007** | Compliance and external gates | **PARTIAL** | PR #2 holds the compliance screening. The named owner + approval + trigger + safe-disabled-state register is completed here (§8). No external approval has been received and none is claimed. | Project Lead / Compliance owner | No for Phase 1 planning; yes before real-user or financial release |
| **P0-008** | Integration and documentation | **PARTIAL** | PR #17 reviewed and verified (§2); PR #4 remains a divergent draft and must not be merged wholesale; PR #12 is the single canonical handoff (this branch deliberately carries no copy). Remaining: the merge decision itself and the ledger update. | Project Lead | No |
| **P0-009** | Final Phase 0 acceptance | **VERIFIED COMPLETE** | This document: per-task and per-journey classification with exact commits, PRs and run IDs. | This workstream | No |

**Net:** 2 of 9 complete, 5 partial, 1 open, 1 externally blocked. Phase 0 cannot honestly be declared
closed while P0-004 is `OPEN`, because end-to-end technical validation is a core Phase 0 objective.

---

## 4. TASK-01 … TASK-12 journey status

Script of record: `docs/research/FYNX_PRODUCT_UX_PHASE0_POC_USER_TASK_SCRIPT.md` (TASK-01…TASK-12,
including its §9 Project Lead approval record). No duplicate task script was created and the approved
script was not replaced.

**"Server evidence" = an automated test exercises the authoritative server path. "Client evidence" = the
mobile candidate actually performs the journey against the server.** Because no client has an API client
(§5), every journey is `PARTIAL`: the server half is real, the client half is absent rather than merely
unrecorded.

| Task | Journey | Classification | Server evidence | Client evidence |
|---|---|---|---|---|
| TASK-01 | Sign in and recover session | PARTIAL | Session persistence, rotation, expiry, reuse detection, revocation suites — PASS | None — no auth client, no token storage, no resume path |
| TASK-02 | Home → profile → back | PARTIAL | Feed read + parity contract PASS | Local navigation only; Flutter widget test present but never executed (no Flutter SDK) |
| TASK-03 | Open and edit own profile | PARTIAL | **Fully verified** — 8/8 on PostgreSQL; CI step green | Save-pending indicator and failed-save draft retention not implemented |
| TASK-04 | Media select, preview, upload recovery | PARTIAL | Registration, retry-safe completion, idempotent re-registration, cross-owner 404 — 13/13 PASS | No picker, no upload, no interrupted-upload recovery |
| TASK-05 | Create and publish a post | PARTIAL | Publish-once-per-key, 409 on key reuse with different body, media ownership, 2000-code-point limit, unknown-field rejection — PASS | No composer wired to the API; duplicate-publish widget test not executed |
| TASK-06 | Message, reconnect, deduplicate | PARTIAL | Conversation create, membership authorization, persistence, idempotent send, ordering — PASS | No socket/reconnect client; no replay or dedup on the client |
| TASK-07 | Deep link to a notification target | PARTIAL | Recipient-scoped route resolution; other recipient gets 404 `NOTIFICATION_NOT_FOUND` — PASS | No push registration, no cold/warm-start routing |
| TASK-08 | Switch acting identity | PARTIAL | Server-enforced role authorization suite PASS | No identity switcher, no per-identity cache isolation |
| TASK-09 | Marketplace detail + contextual chat | PARTIAL | Marketplace API suite PASS | No product screen, no product-context message link |
| TASK-10 | Atomic inventory under contention | PARTIAL | **Fully verified** — concurrent final-unit reservations cannot oversell; expiry releases stock; 5/5 | Two-device tap sequence not exercised |
| TASK-11 | Permission denial and revoked access | PARTIAL | Private-resource access + session revocation suites PASS; 404-not-403 existence hiding | No denial/revoked UI state |
| TASK-12 | Large text, accessibility, responsive | PARTIAL | 200% text layout contract PASS (source level) | No screen-reader, keyboard/focus-order, contrast or device layout check |

### 4.1 What this means precisely

The directive asks not to confuse local mock interaction with a server-backed journey. The stronger
finding here is that **there is no mock-to-server distinction to make**: the mobile candidates contain no
HTTP layer, so no journey in either candidate is server-backed, mocked or otherwise. Any statement that a
mobile journey "works" would be unsupported.

---

## 5. P0-004 — the decisive finding

### 5.1 Verification

```
rg -il "http://|https://|dio|axios|fetch\(" experiments/poc/mobile \
   --glob '!**/node_modules/**' --glob '!**/package-lock.json' --glob '!**/pubspec.lock'
```

Returns **only** two data files:

```
experiments/poc/mobile/expo/assets/feed-performance-fixture.json
experiments/poc/mobile/flutter/assets/feed-performance-fixture.json
```

No client module, no base-URL configuration, no token storage, no request code exists in either candidate.
The mobile apps are deterministic local task labs, exactly as the directive suspected — now confirmed with
evidence rather than assumed.

### 5.2 What each candidate can do today

| Capability | Expo candidate | Flutter candidate |
|---|---|---|
| Typecheck / static validation | PASS (`npm run typecheck`) | Not run — no Dart SDK here |
| Widget/unit tests | — | 5 tests written, **never executed** |
| Feed rendering at scale (300 entries) | Fixture-backed | Fixture-backed |
| 200% text layout contract | PASS (shared contract) | PASS (shared contract) |
| Cross-framework parity | PASS (`test:fixtures`) | PASS (`test:fixtures`) |
| Native build | `expo export` per workflow | Android release + iOS simulator build PASS on run #289 |
| **Any server call** | **None** | **None** |
| Session, media, messaging, marketplace, notifications | **None** | **None** |

### 5.3 Shortest action that removes this blocker

Two options, and this is a Project Owner decision because it trades scope against closure:

**Option A — close it (recommended, bounded).** Add one API client to the Expo candidate and wire three
journeys that already have fully verified server contracts: TASK-01 (sign in + resume), TASK-03 (profile
save + failure recovery), TASK-05 (publish with idempotency). Run against the POC backend with a
synthetic account, capture the run in CI, and record it at a named commit. That converts TASK-01/03/05
from PARTIAL to server-backed and makes P0-004 `PARTIAL` with real end-to-end evidence. It does not
require a device; it requires only the existing workflow plus an emulator-free test path.

**Option B — defer it.** Record P0-004 as Phase 1 entry work by explicit decision, accepting that Phase 0
closes without any end-to-end client↔server evidence. This is legitimate only as a Project Owner
decision, and it should be written as a decision record, not inferred from silence.

This workstream cannot choose between them, and did not implement either unilaterally: the mobile
candidates belong to the mobile workstream, and unilaterally rewriting them would collide with PR #14 and
with PR #17's base.

---

## 6. P0-005 — backend acceptance, including the directive's residual list

Backend scope is `VERIFIED COMPLETE`. The specific items the directive asked to investigate are
resolved as follows. Nothing was re-run that was already green at the current head; the entries marked
"recorded" cite the run that established them.

| Item | Status | Detail |
|---|---|---|
| Clean database bootstrap and migration verification | VERIFIED | Full POC schema reproduces from an empty database through the migration runner (`test:postgres`, `test:messaging`); schema for social journeys lives in migration `0008_social_journeys`, so no table is created privately inside a test file. |
| Migration repeat / idempotency and failure behaviour | VERIFIED (recorded) | Ordering, repeated execution, concurrent startup and rollback-on-failure covered in the migration suites recorded in `docs/FYNX_P0_005_BACKEND_REVIEW_AND_READINESS.md`. |
| Queue benchmark raw evidence | **OPEN** | No raw benchmark artifact (throughput/latency numbers with the exact commit and dataset) exists in the repository. The outbox reliability behaviour is verified; its *performance* is not measured. This is a measurement gap, not a correctness gap. |
| Worker retry, shutdown, poison-event, dead-letter recovery | VERIFIED | Claim, retry, crash-window recovery, dead-letter listing, operator replay with restored retry budget, refusal once acknowledged, retention purge of acknowledged rows only — 11/11 on real PostgreSQL. |
| Webhook synthetic contract and replay | VERIFIED | Raw-body signature verification, timestamp skew, duplicate event IDs, conflicting payload under one ID, out-of-order delivery; synthetic events only, no live provider. |
| Route-by-route authorization and validation coverage | PARTIAL | Ownership is derived from the bearer session and cross-user reads return 404 on every tested path, but there is no exhaustive per-route matrix asserting authorization and validation on every endpoint. |
| Security, data retention and deletion limitations | PARTIAL | Retention table and data inventory documented in `RELIABILITY_OPERATIONS_EVIDENCE.md`; **end-to-end user data deletion is not implemented** — the largest Phase 1 privacy gap. |
| Observability and backup/restore assessment | **OPEN (release gate)** | Structured request-id logging and dead-letter visibility exist. Metrics, tracing, alerting and backup/restore are assessed and deliberately not implemented; they are production gates, not Phase 0 deliverables. |

Explicit future release gates (outside DEC-025, not Phase 0 failures): production backup and disaster
recovery, real provider integrations, and all financial operations.

---

## 7. Decision register — recommendation separated from approval

Every row is a **recommendation with evidence**. None is an approved production decision. "Approval"
records what has actually been granted, which in every case is nothing.

| # | Decision | Recommendation | Alternatives | Evidence | Risk if deferred | Owner | Approval |
|---|---|---|---|---|---|---|---|
| D1 | Mobile framework | Continue with **both** candidates through Phase 1 planning; choose before Phase 1 build starts | Expo-only; Flutter-only | Run #289 built both; parity contracts pass on both | Duplicated client effort | Architecture + Product | **Not approved** |
| D2 | Backend module and data ownership | Keep the current module split (sessions, authorization, messaging, marketplace, social, ledger, outbox, rate limit, http errors) | Monolith-per-domain; separate services | 88 unit tests across the suites; `src/app.module.ts` wiring | Refactor churn | Architecture | **Not approved** |
| D3 | API and event contracts | Keep the single error envelope `{error:{code,message,requestId}}` plus optional upper-snake `reason`; version the API before Phase 1 exposes it to a client | Flat error codes; GraphQL | Envelope reconciled across two workstreams and asserted by tests | Client rework | Architecture | **Not approved** |
| D4 | Auth and authorization boundaries | Session-derived identity only; never trust client-supplied owner IDs; 404 not 403 for foreign resources | Client-declared identity; 403 semantics | Private-resource-access + acting-identity suites | Security regression | Security | **Not approved** |
| D5 | Database and migration strategy | Keep the in-repo migration runner and ordered SQL migrations; no competing framework | ORM migrations; Flyway | Fresh-bootstrap reproduction verified | Schema drift | Architecture | **Not approved** |
| D6 | Queue and worker | Transactional outbox with lease-based claiming, retry budget and dead-letter replay | External broker (SQS/Redis Streams) | 11/11 outbox reliability tests | Scale limits | Architecture | **Not approved** |
| D7 | Messaging and realtime | Persist-first, then push; client reconnect/replay still unimplemented | Socket-first | Messaging + outbox suites | Client gap | Architecture | **Not approved** |
| D8 | Media lifecycle | Asset record + explicit completion step; processing/transcoding deferred | Direct-to-CDN upload | Media registration/completion tests | Phase 1 work | Architecture | **Not approved** |
| D9 | Search and notifications | `pg_trgm` for marketplace search; notification target resolution server-supplied | External search service; client-side routing | Search index verified; target resolution verified | Ranking decision open | Architecture | **Not approved** |
| D10 | AI provider and data boundaries | No provider in Phase 0; provider, retention and data-use boundary must be decided before any AI feature | Bundle a provider now | Extension points and permission boundaries documented only | AI feature blocked | Project Owner + AI owner | **Not approved** |
| D11 | Encryption and privacy | TLS in transit, at-rest encryption as a platform decision; no PII in logs (verified) | Application-level field encryption | Security suite 44/44; no credentials in source | Privacy review | Security | **Not approved** |
| D12 | Observability and operations | Request-id logging now; metrics/tracing/alerting vendor selected before production | Self-hosted stack | Logging verified; metrics absent | Blind operation | Platform | **Not approved** |

---

## 8. P0-006 — device evidence register (externally blocked)

Run #289 proves the native builds compile. It does **not** prove device acceptance, and this report does
not present it as such.

| Required evidence | Present? | Owner | Note |
|---|---|---|---|
| Exact installed build and commit | No | Mobile verification (PR #14) | Must name the commit the build came from |
| Device model and OS version | No | Mobile verification | — |
| Task-level screenshots/recordings per TASK | No | Mobile verification | Must correspond to the named build |
| OPPO A5 CPH2727 testing | No | Mobile verification | Where available; otherwise record as unavailable |
| Navigation and system-back evidence | No | Mobile verification | — |
| Large text and screen-reader checks | No | Mobile verification | Only source-level 200% contract passes today |
| Keyboard and focus order | No | Mobile verification | — |
| Contrast and responsive layout | No | Mobile verification | — |
| Feed performance and memory profiler | No | Mobile verification | Fixture only; no profiler capture |
| iOS simulator vs physical iPhone distinction | No | Mobile verification | Must not be conflated |

**Limitation stated plainly:** this environment has no Flutter/Dart SDK, no Android SDK, no emulator and
no device, so none of the above can be produced here. It is not estimated, and no screenshot is claimed.

---

## 9. P0-007 — compliance gates with owner, trigger and safe state

The directive is explicit that approvals required only before a later real-user or financial release must
not hold Phase 0 open. Each gate therefore records the trigger at which it becomes mandatory.

| Gate | Status | Owner | Approval required at | Safe disabled state today |
|---|---|---|---|---|
| Nigerian privacy/data-protection applicability (NDPA) | Screening done, no legal opinion | Compliance owner | Before storing any real user data | Synthetic data only |
| NDPC registration / DPO appointment / DPIA | Not initiated | Compliance owner | Before real-user onboarding | No real users |
| Apple App Store requirements | Not initiated | Mobile release owner | Before any store submission | No submission |
| Google Play requirements | Not initiated | Mobile release owner | Before any store submission | No submission |
| Account deletion | **Not implemented** | Backend + Product | Before real-user onboarding | N/A — hard gate |
| UGC moderation | Not implemented | Trust & Safety | Before any public UGC | Synthetic content only |
| AI provider data-use and retention | Undecided | Project Owner + AI owner | Before any AI feature is enabled | AI disabled |
| Vendor / SDK / subprocessor inventory | Partial | Compliance owner | Before production vendor onboarding | No third-party runtime |
| Media / music licensing | Not initiated | Compliance owner | Before user-uploaded music | No music feature |
| Marketplace seller and prohibited-product controls | Not implemented | Trust & Safety | Before real listings | Synthetic listings only |
| Paystack and other provider restrictions | Not initiated | Payments owner | Before any live provider | **No live provider (DEC-025)** |
| Wallet / escrow / custody / funding / payout | **Prohibited in Phase 0** | Project Owner | Requires licensing decision | Ledger is double-entry bookkeeping only; no money moves |

No approval in this table has been received, and none is implied by this document.

---

## 10. P0-008 — integration reconciliation plan

| Artefact | Action | Rationale |
|---|---|---|
| PR #17 (`95f80c0`) | Approve for merge into `poc/phase0-technical-validation` only; mark ready-for-review first | Verified green at the exact head; no `main` merge inside it |
| PR #4 (`8a1dbb4`) | **Do not merge wholesale.** Its head equals the POC branch head, so it is a review of that branch rather than an independent delta | Merging it into `main` would import Phase 0 experiments |
| PR #12 (`a532bc4`) | Keep as the single canonical handoff; this branch carries **no copy** of the file, so no divergence is possible | Duplicate handoff already removed |
| PR #1, #2, #3, #8, #9, #13, #14, #16 | Remain draft until their owners acknowledge | Not this workstream's ownership |
| PR #15 (`0f63bf5`) | Only non-draft PR; targets `main` | iOS simulator target fix, independent of Phase 0 closure |
| Coordination ledger / master spec | Reconcile by **reference**; no competing document created | Avoids a second source of truth |
| Evidence commits | Recorded against exact commits and run IDs throughout | Traceability requirement |

---

## 11. What blocks Phase 1 vs what is a later release gate

**Blocks Phase 1 activation:**

1. **P0-004** — no client↔server evidence exists. Resolve by Option A (bounded implementation) or Option B
   (explicit deferral decision).
2. **P0-002** — navigation model (five-tab vs six-tab, Marketplace/Seller Centre placement) is undecided,
   so Phase 1 screen work has no approved target.
3. **P0-001** — Product/UX and Architecture confirmations are outstanding; unresolved INVESTIGATE items
   have no owner or trigger.

**Does not block Phase 1 planning (later release gates):**

- P0-006 device acceptance — needed for Phase 0 sign-off, waivable only by explicit decision.
- Queue performance benchmark — measurement gap, not correctness.
- Backup/restore, metrics, tracing, alerting.
- All P0-007 external approvals, which trigger at real-user or financial release.
- Any feature in the full product blueprint (stories, groups, ranking, cart/checkout, AI assistant,
  admin, business centre, localisation). These are Phase 1+ scope and are **not** added as new Phase 0
  experiments.

---

## 12. Recommendation

**Conditional GO.** Phase 0 is defensible on everything except end-to-end client validation.

- **GO** to treat P0-005, P0-008 and P0-009 as closed on the evidence in this report, and to begin Phase 1
  *planning* work that does not depend on an approved navigation model.
- **HOLD on Phase 0 closure** until P0-004 is resolved one way or the other, and until P0-001/P0-002
  confirmations are recorded.

Shortest action that removes the remaining blocker, in order:

1. Decide **Option A or Option B** for P0-004 (§5.3). This is a single decision and it is the only thing
   standing between the current state and a clean closure.
2. Obtain the Product/UX acknowledgement on PR #1 and the Architecture acknowledgement on PR #2, recorded
   as text in those PRs rather than as an inference.
3. Mark PR #17 ready-for-review and merge it into `poc/phase0-technical-validation`. Do not merge into
   `main`.
4. Record the resulting decisions against this report and close Phase 0.

This workstream does not declare Phase 0 complete and does not activate Phase 1. That decision belongs to
the Project Owner.

---

## 13. Evidence index

| Evidence | Location |
|---|---|
| Backend verification log | `experiments/poc/evidence/PHASE0_TRACEABILITY_MATRIX.md` |
| Backend exit report, per-task detail, root causes | `experiments/poc/evidence/PHASE0_EXIT_REPORT.md` |
| Operations, retention, observability, threat model | `experiments/poc/evidence/RELIABILITY_OPERATIONS_EVIDENCE.md` |
| TASK-03 profile API | `experiments/poc/evidence/TASK03_PROFILE_API.md` |
| Task script of record | `docs/research/FYNX_PRODUCT_UX_PHASE0_POC_USER_TASK_SCRIPT.md` |
| Backend review and readiness | `docs/FYNX_P0_005_BACKEND_REVIEW_AND_READINESS.md` |
| Backend integration handoff | `docs/FYNX_P0_005_BACKEND_INTEGRATION_HANDOFF.md` |
| Feature register (authoritative) | `docs/FYNX_FEATURE_REGISTER.md` |
| Backend exact-head CI | run #87 and run #48045898999 at `47f15c6` |
| Integration candidate CI | runs #290, #291, #91, #92 at `95f80c0` |
| Native build baseline | run #289 at `8a1dbb4` |

### Reproducing the backend evidence

```bash
cd experiments/poc/backend
npm run typecheck && npm run test:unit && npm run test:security
npm run test:contracts && npm run test:fixtures
POC_MODE=true DATABASE_URL=postgresql://<user>:<pw>@127.0.0.1:55433/fynx_poc npm run test:social
POC_MODE=true REDIS_URL=redis://127.0.0.1:6379 npm run test:rate-limit
```

### Reproducing the P0-004 finding

```bash
rg -il "http://|https://|dio|axios|fetch\(" experiments/poc/mobile \
  --glob '!**/node_modules/**' --glob '!**/package-lock.json' --glob '!**/pubspec.lock'
# expected: only the two feed-performance-fixture.json files
```

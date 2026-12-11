# FYNX 2.0 — P1-007-B Test Blueprint

**Task:** FYNX-P1-007 · **Phase:** 1 — Product Blueprint and Architecture Lock
**Status:** DONE
**Accountable for acceptance:** Project Lead
**Companion:** `P1-007-A-TRACEABILITY-MATRIX.md` (which feature each test proves)

---

## 1. The position this blueprint starts from

**Zero Phase 1 product-acceptance assertions have been executed.** This is not a claim that the repository
contains no tests. Phase 0 has a separate, limited technical POC with NestJS/backend tests, PostgreSQL/Redis
integration tests, and Expo/Flutter task-lab checks. Its successful GitHub Actions run
[47707759246](https://github.com/greyhoundshop073-coder/FYNX-2.0/actions/runs/47707759246)
passed the original four-job backend, Expo, Flutter and PostgreSQL/Redis workflow. The later and more
comprehensive backend run [48094234390](https://github.com/greyhoundshop073-coder/FYNX-2.0/actions/runs/48094234390)
on POC head `b212729` passed its backend and PostgreSQL/Redis jobs, including the expanded profile,
social, messaging, outbox recovery, webhook, ledger and queue suites. The earlier failure
[47705825400](https://github.com/greyhoundshop073-coder/FYNX-2.0/actions/runs/47705825400)
is retained in history; later heads fixed the messaging HTTP failure. The POC results are separately inventoried in
`P1-005-D` §§2–5 and do not constitute acceptance of any of the 81 feature groups, 16 threat groups or
38 route-acceptance tests in the Phase 1 product blueprint.

This blueprint specifies **what the full product must prove and how**. Every product-acceptance assertion
specified here remains `NOT RUN` unless a Phase 1 test ID has its own linked evidence. POC and
documentation-validator successes must never be reported as product acceptance passes.

---

## 2. Status vocabulary — five words, used strictly

| Status | Meaning | Who may set it |
| --- | --- | --- |
| `PASS` | Executed in the stated environment, assertion satisfied, evidence link recorded | CI or an engineer, with a log or artefact |
| `FAIL` | Executed, assertion violated | CI or an engineer, with the failure output |
| `BLOCKED` | Cannot execute because a prerequisite is missing — a gate is closed, a credential is absent, a decision is open | Whoever attempted it, naming the prerequisite |
| `NOT RUN` | Specified but never executed | Default for everything in Phase 1 |
| `WAIVED` | Deliberately not executed, with a written reason and an approver | Project Lead only, recorded in the waiver register |

**Rules that make the vocabulary honest:**

1. A test is never `PASS` because a build succeeded. A green build is not a green behaviour.
2. A test is never `WAIVED` to make a red suite green. A waiver needs a named approver and a reason a reviewer
   would accept.
3. `BLOCKED` is not `PASS` with a note. A blocked security test is an open risk, listed as such.
4. Skipped tests are counted and reported as skipped, never silently omitted from the total.
5. A `PASS` on a mock or in-memory substitute for the real datastore does not count as a `PASS` for a test whose
   pass condition is about real transaction behaviour. This is the rule the Project Owner set explicitly after
   Phase 0: SQLite and in-memory results are not acceptable evidence for concurrency, constraint or isolation
   behaviour.

---

## 3. Test layers

Nine layers. Each has a purpose, a boundary, and a reason it cannot be replaced by a layer below it.

### 3.1 Unit tests

- **Purpose:** pure logic — money arithmetic, ranking scores, state-machine transitions, formatters, validators.
- **Boundary:** no network, no database, no clock, no randomness. Time and IDs injected.
- **Must not:** test framework behaviour or assert on implementation details that a refactor would legitimately
  change.
- **Target:** every module's domain logic; 100% of the ledger arithmetic and the order state machine.
- **Runtime budget:** full suite under 30 seconds.

### 3.2 API and contract tests

- **Purpose:** every endpoint's request/response shape, status codes, error codes and auth requirement.
- **Boundary:** real HTTP against a real app instance with a real database; external providers stubbed at the
  boundary, not inside the handler.
- **Must assert:** the documented error code (e.g. `403 FEATURE_GATED` with `gate` field), not merely a status
  number.
- **Contract drift:** a snapshot of each endpoint's schema is committed; a change fails the suite until the
  contract document is updated in the same commit.

### 3.3 Database and migration tests

- **Purpose:** schema invariants, constraints, triggers, grants, and migration forward/backward behaviour.
- **Environment:** **real PostgreSQL** — mandatory. Redis real where the test concerns it.
- **Must prove** the invariants from P1-005-B: `CHECK (on_hand >= 0)` refuses a negative write; the deferred
  zero-sum trigger rejects an unbalanced ledger transaction; append-only tables reject `UPDATE`/`DELETE` for the
  application role; `approved_by <> requested_by` rejects self-approval; the unique index on `provider_event_id`
  rejects a duplicate webhook.
- **Migration discipline:** every migration is tested up, down, and up again on a database containing seeded data.
  A migration that cannot roll back is a finding, not a shortcut.

### 3.4 Integration tests

- **Purpose:** two or more modules cooperating — publish → feed → notification; listing → search index;
  order → ledger → outbox → consumer.
- **Environment:** real PostgreSQL, real Redis, provider stubs.
- **Must prove** the event actually arrives and the consumer is idempotent on replay.

### 3.5 UI and end-to-end tests

- **Purpose:** the user journey as a user experiences it, on a real client.
- **Scope discipline:** one test per critical journey, not per screen. Critical journeys: register → verify →
  post; browse → product detail → contact seller; create → draft → publish; open conversation → send → read
  receipt; seller → create listing → see it in search; report → moderator action → appeal.
- **Gate-journey tests are mandatory:** with commerce disabled, the buy path must show the gate notice and must
  **not** present an enabled-looking purchase control. This is asserted as a behaviour, not eyeballed.

### 3.6 Visual and screenshot tests

- **Purpose:** catch regressions in the mirror-glass design system — token drift, spacing collapse, contrast loss.
- **Scope:** the 12 highest-traffic screens plus every component in every state from P1-004-A §7.
- **Baseline discipline:** screenshots are committed with a reviewable diff; a baseline is never updated merely
  to make a suite pass. Font loading must be settled before capture or the test is flaky by construction.

### 3.7 Accessibility tests

- **Purpose:** prove WCAG 2.2 AA obligations, not claim them.
- **Automated:** contrast on rendered text, touch-target size, accessible name on every interactive element,
  focus order, and that no state is conveyed by colour alone.
- **Manual, and recorded as manual:** screen-reader pass on the six critical journeys with VoiceOver and
  TalkBack, at 200% font scaling, in light and dark. **None has been performed.**
- **Honesty rule:** an automated a11y scan passing is not an accessibility audit. The report must say
  "automated checks passed; no manual screen-reader verification performed" unless a human did it.

### 3.8 Security tests

- **Purpose:** prove the controls in P1-006-A rather than assert them in prose.
- **Content:** the 16 threat test groups (`SEC-T01`..`SEC-T16`), plus authorization coverage (every route has an
  auth class and an ownership check), input fuzzing on public endpoints, and dependency advisory scanning.
- **Must run against real PostgreSQL** for anything involving constraints or concurrency (T-12 especially).
- **Route-inventory test:** fails when a new route lacks an authorization annotation. This is the control that
  prevents the next IDOR, and it is cheap.

### 3.9 Performance and resilience tests

- **Purpose:** establish a baseline and catch regressions — not to predict production capacity.
- **In scope:** feed first-page latency, product search latency, message send round trip, image upload of a
  realistic size, and the app's behaviour on a slow 3G profile.
- **Out of scope, deliberately:** concurrency benchmarks intended to estimate how many users the platform
  supports. Those measurements do not establish a reliable ceiling and are not a substitute for load testing in
  the target environment.
- **Resilience:** provider timeout → user-visible retry, not a hang; queue consumer crash → job resumes without
  duplication; process death during draft editing → draft recovered.

---

## 4. Test case ID convention

```
<FEATURE or THREAT>-<nnn>[-<letter>]
```

Examples: `MSG-001-03`, `SEC-T03-b`, `CMP-003-05`.

- Feature and threat tests use their Feature Register or threat ID as the prefix. Route tests use `RT-NNN` and point to one or more canonical routes and features in P1-007-A §12.1.
- The number is stable once allocated; a deleted test leaves a gap rather than renumbering.
- The letter suffix marks a variant of the same assertion under different conditions (e.g. `SEC-T03-b` is the
  order IDOR variant of `SEC-T03-a`).

Counts specified in P1-007-A: **81 feature test groups**, **16 threat test groups**, **38 route acceptance tests**
from P1-003. Total specified Phase 1 product-acceptance assertions exceed 430. Executed against the
Phase 1 acceptance suite: **0**. The separate Phase 0 POC test results are not included in this count.

---

### 4.1 Route acceptance test IDs (`RT-NNN`)

Route acceptance tests are a separate stable test namespace because they prove navigation, routing, authorization at entry points, stack state and restoration across multiple feature IDs. Their source of truth is `P1-003-ROUTE-REGISTRY.md` §11; the route-by-route trace is in `P1-007-A` §12.1.

| Group | IDs | Coverage | Current state |
|---|---|---|---|
| Registry integrity | `RT-001`–`RT-006` | Registry reachability, canonical destinations, ID stability, route metadata, deep-link parity and link privacy | **6 NOT RUN** |
| Back and stack | `RT-010`–`RT-020` | Parent Back, tab roots/stacks, overlays, discard confirmation, checkout completion, predictive/iOS Back, depth | **11 NOT RUN** |
| Deep links and authorization | `RT-030`–`RT-039` | Auth target return, deleted/private targets, conversation membership, block hiding, gates, expiry, stale content, notification routing and payload privacy | **10 NOT RUN** |
| Restoration | `RT-050`–`RT-055` | Composer/listing drafts, financial cache, tab roots, conversation read boundary and Marketplace filters | **6 NOT RUN** |
| Identity and gates | `RT-060`–`RT-064` | Seller/personal context, in-flight mutation ownership, disabled gate states, seller onboarding and duplicate route pushes | **5 NOT RUN** |
| **Total** | **38 stable IDs** | Each ID has exact route scope, linked feature/control, pass condition and accountable owner in `P1-007-A` §12.1 | **38 NOT RUN** |

**Exact route test ID inventory:** `RT-001`, `RT-002`, `RT-003`, `RT-004`, `RT-005`, `RT-006`, `RT-010`, `RT-011`, `RT-012`, `RT-013`, `RT-014`, `RT-015`, `RT-016`, `RT-017`, `RT-018`, `RT-019`, `RT-020`, `RT-030`, `RT-031`, `RT-032`, `RT-033`, `RT-034`, `RT-035`, `RT-036`, `RT-037`, `RT-038`, `RT-039`, `RT-050`, `RT-051`, `RT-052`, `RT-053`, `RT-054`, `RT-055`, `RT-060`, `RT-061`, `RT-062`, `RT-063`, `RT-064`.

These entries are specified acceptance tests, not executed results. Phase 1 CI validates the blueprint only. `NOT RUN` is the correct state until the corresponding Phase 2 route implementation and test environment are available.

## 5. Environments

| Environment | Datastore | Providers | Purpose |
| --- | --- | --- | --- |
| Local dev | Real PostgreSQL + Redis via container | Stubbed | Fast iteration |
| CI | **Real PostgreSQL + Redis service containers** | Stubbed | Every push; the only environment that can produce `PASS` for DB tests |
| Staging | Real managed PostgreSQL + Redis | Sandbox credentials | Pre-release verification, migrations against realistic data |
| Production | Real | Real | Smoke checks and monitoring only, never destructive tests |

**The Phase 1 `appjet` workflow currently provisions no PostgreSQL or Redis services**; it runs the
governance/blueprint validator only. A separate Phase 0 POC workflow did provision PostgreSQL 17.6 and
Redis 8.2.1 and passed selected backend integration scenarios. The latest expanded backend POC run
[48094234390](https://github.com/greyhoundshop073-coder/FYNX-2.0/actions/runs/48094234390)
also passed the backend and PostgreSQL/Redis jobs on POC head `b212729`. These runs prove bounded POC
behaviours and service-container setup, not that the Phase 1 acceptance suite has been implemented or run. Phase 2 database tests must run in an explicitly configured CI environment
against real service containers. The Phase 1 workflow modification/approval requirement remains OD-57;
do not infer approval from the separate POC workflow.

### 5.1 Test data

- Fixtures are deterministic and seeded, never production-derived.
- No real customer data, ever. No real payment credentials, ever.
- Seed data covers: a personal member, a business owner, a verified seller with a shop, a moderator, an admin, a
  blocked pair, a minor-band account, an empty account, and an account pending deletion.
- The blocked pair and the minor-band account exist specifically so that blocking and age-band tests have
  something real to assert against.

---

## 6. Evidence requirements

A test result without evidence is an opinion. Each `PASS` must link:

1. **The test ID** and the assertion.
2. **The environment** it ran in (CI run link, or local with datastore versions).
3. **The commit SHA** tested.
4. **The output** — log, report artefact, or screenshot.
5. **The date**.

Where a test cannot produce machine evidence (manual screen-reader pass, physical device check), the record
states who performed it, on which device, and when. **No such record exists for any FYNX feature, and no
physical device testing has been performed** — including on the OPPO A5 CPH2727 named as the target device. That
remains unverified.

---

## 7. Release gates — the tests that must be green before anything ships

These are not "nice to have coverage". Each one, if red, blocks the release regardless of feature completeness.

| Gate | Tests | Why it blocks |
| --- | --- | --- |
| **G-1 Money correctness** | Ledger zero-sum, integer minor units, rounding, currency formatting | A money bug is a legal event |
| **G-2 Authorization** | `SEC-T03-a..e`, `SEC-T04-a/b`, route inventory | One IDOR is a breach |
| **G-3 Idempotency** | `SEC-T07`, `REL-001-*`, publish dedupe | Duplicate posts and double charges destroy trust |
| **G-4 Log safety** | `SEC-T09`, `OBS-002-*` | A leaked message body cannot be unleaked |
| **G-5 Blocking** | `SOC-007-*`, `SAF-003-*` across every read path | A block that leaks is a safety failure |
| **G-6 Gate honesty** | Gate-notice tests on every gated surface | A dead buy button is a misrepresentation |
| **G-7 Deletion** | `CMP-003-*` full sequence | Deletion that does not delete is a privacy failure |
| **G-8 Append-only audit** | `ADM-003-*`, DB grant tests | Audit that can be edited is not audit |

---

## 8. Phase 2 entry criteria for testing

Phase 2 may begin implementation only when all of the following are true. This is the executor's
recommendation to the Project Lead, not a self-granted authorization.

1. CI provides real PostgreSQL and Redis service containers and runs the suite against them (OD-57).
2. The invariant tests from P1-005-B are written **before** the first mutation endpoint exists — specifically the
   `CHECK (on_hand >= 0)`, ledger zero-sum trigger, append-only grants and the self-approval constraint.
3. The route-inventory authorization test exists before the second route is added.
4. The log-redaction test exists before the first log line is written.
5. A waiver register exists with the Project Lead as the only approver.
6. The decisions that block tests are resolved: **OD-48** (log retention), **OD-49** (age band, blocks
   `SEC-T15`), **OD-50** (AI provider, blocks five features), **OD-24** (push credentials), **OD-25**
   (translators), **OD-26** (analytics consent), **OD-54** (moderation staffing), **OD-55** (seller
   verification), **OD-56** (ranking policy), **OD-57** (workflow modification approval).

---

## 9. What this blueprint deliberately does not do

- It does not specify a coverage percentage target. A percentage invites tests written to raise the number.
- It does not require a test for every function. It requires a test for every **claim**.
- It does not treat the governance workflow as a product test. Validating that documents exist proves documents
  exist.
- It does not schedule manual device or accessibility verification it cannot perform, and it does not pretend
  they have happened.

---

## 10. Acceptance for P1-007-B

1. Five statuses defined, with rules preventing `PASS` without evidence and `WAIVED` without an approver. ✅
2. Nine test layers, each with purpose, boundary and a reason it cannot be replaced by a lower layer. ✅
3. Real PostgreSQL and Redis mandated for constraint, concurrency and isolation tests; in-memory substitutes
   explicitly excluded as evidence. ✅
4. Test ID convention ties every test to a feature or threat. ✅
5. Evidence requirements listed, including the honest statement that no manual device or screen-reader
   verification has occurred. ✅
6. Eight release gates that block shipping on failure. ✅
9. All 38 route-acceptance tests have stable IDs, route scopes, pass conditions, ownership and `NOT RUN` status recorded in P1-007-A §12.1. ✅
7. Phase 2 entry criteria stated as a recommendation, with the workflow approval (OD-57) recorded as the Lead's
   decision. ✅
8. No Phase 1 product-acceptance test claimed as executed. Total specified assertions > 430; Phase 1
   acceptance assertions executed = 0. Separate Phase 0 POC test results are cited but not substituted. ✅

---

## Appendix — Evidence classes and their limits

The plan requires evidence rules that distinguish source presence, mock behaviour, CI, native builds,
device behaviour and production readiness. They are not interchangeable, and no lower class may be
reported as a higher one:

| Class | What it proves | What it does not prove |
|---|---|---|
| E0 — Source presence | The code or document exists | That it runs, or that it is correct |
| E1 — Unit test | Isolated logic is correct | Integration, persistence or UI behaviour |
| E2 — Mocked integration | Control flow against a stub | Real provider behaviour, real database constraints |
| E3 — CI integration | Behaviour against real PostgreSQL/Redis service containers | Native build, device behaviour, production configuration |
| E4 — Native build | The app compiles and packages for the target platform | Device behaviour or store acceptance |
| E5 — Device journey | The journey works on real hardware | Scale, abuse resistance or production readiness |
| E6 — Production readiness | Approved scope, controls, monitoring and owner sign-off | Nothing further |

For the **Phase 1 product-acceptance assertions in this blueprint**, no linked implementation test has
executed: these assertions remain `NOT RUN`. This is not an E0-only statement about the entire repository.
Phase 0 produced selected E1/E2/E3 evidence for backend and framework POC scenarios; see
`P1-005-D` §§2–5, the four-job run 47707759246, and the later backend/DB run 48094234390. That
evidence is bounded to those POC scenarios and does not prove the full Phase 1 release criteria.

E3 has therefore been demonstrated for selected Phase 0 POC integration tests, but the Phase 1
`appjet` workflow still provisions no PostgreSQL/Redis service containers and runs no product suite
(`OD-57`). E4 and E5 remain unachieved: AppJet does not compile/package the native applications or
run physical-device journeys. No native build or device success is implied; those criteria remain
`NOT RUN`, not PASS.

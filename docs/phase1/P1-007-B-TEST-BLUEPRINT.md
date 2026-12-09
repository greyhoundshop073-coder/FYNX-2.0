# FYNX 2.0 — P1-007-B Test Blueprint

**Task:** FYNX-P1-007 · **Phase:** 1 — Product Blueprint and Architecture Lock
**Status:** DONE
**Accountable for acceptance:** Project Lead
**Companion:** `P1-007-A-TRACEABILITY-MATRIX.md` (which feature each test proves)

---

## 1. The position this blueprint starts from

**Zero tests have been executed.** No test file exists in this repository for any FYNX feature, because no
implementation exists. The Phase 0 branches contain no test suite and no CI job that runs one — the only workflow
job validates governance documents.

That has one consequence for this document: it specifies **what must be proven and how**, not what has been
proven. Every test below is `NOT RUN`. Any report that implies otherwise would be false.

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

- The prefix is the Feature Register ID or the threat ID, so a test always names the thing it proves.
- The number is stable once allocated; a deleted test leaves a gap rather than renumbering.
- The letter suffix marks a variant of the same assertion under different conditions (e.g. `SEC-T03-b` is the
  order IDOR variant of `SEC-T03-a`).

Counts specified in P1-007-A: **81 feature test groups**, **16 threat test groups**, **38 route acceptance tests**
from P1-003. Total specified assertions exceed 430. Executed: **0**.

---

## 5. Environments

| Environment | Datastore | Providers | Purpose |
| --- | --- | --- | --- |
| Local dev | Real PostgreSQL + Redis via container | Stubbed | Fast iteration |
| CI | **Real PostgreSQL + Redis service containers** | Stubbed | Every push; the only environment that can produce `PASS` for DB tests |
| Staging | Real managed PostgreSQL + Redis | Sandbox credentials | Pre-release verification, migrations against realistic data |
| Production | Real | Real | Smoke checks and monitoring only, never destructive tests |

**The CI service-container requirement is the concrete infrastructure need for Phase 2.** It does not exist in
the current workflow, which provisions no services at all. Phase 2 cannot claim a passing database test until
the workflow provides PostgreSQL and Redis service containers and runs the suite against them. This is stated as
a prerequisite, not as a task the executor may quietly perform by weakening governance — modifying the workflow
requires the Project Lead's approval, which is OD-57.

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
7. Phase 2 entry criteria stated as a recommendation, with the workflow approval (OD-57) recorded as the Lead's
   decision. ✅
8. No test claimed as executed. Total specified assertions > 430; executed = 0. ✅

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

Current evidence state: **E0 only.** Every assertion in this blueprint is specified and NOT RUN.
E3 is currently unreachable because the CI workflow provisions no PostgreSQL or Redis service
containers (`OD-57`). E4 and E5 are unreachable in this environment: AppJet does not compile or
package native Android/iOS applications and cannot run device tests, so any native build or device
claim would be unsupported. Where the plan asks for native and device verification, the honest state
is **NOT RUN**, not PASS.

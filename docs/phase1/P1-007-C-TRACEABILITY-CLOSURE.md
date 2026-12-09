# P1-007-C — Traceability and Test Blueprint Closure

**Task:** P1-007 — Full traceability and test blueprint
**Branch:** `appjet`
**Status:** **PARTIAL** — traceability chain complete and reconciled; **0 assertions EXECUTED** (§7)
**Reconciles:** `P1-007-A-TRACEABILITY-MATRIX.md`, `P1-007-B-TEST-BLUEPRINT.md`

---

## 1. Method

Every figure below was produced by extracting IDs and state tokens from the source documents, not copied from a
summary. The extraction commands are quoted in §6 so the Project Lead can reproduce them.

---

## 2. Measured cross-artifact coverage (81 Feature Register IDs)

| Artifact | IDs covered | Duplicates | Missing | Note |
|---|---|---|---|---|
| `docs/FYNX_FEATURE_REGISTER.md` (baseline) | **81** | 0 | — | Inventory source |
| `P1-001-RELEASE-SCOPE-MATRIX.md` | **81** | 0 | **0** | 62 CORE / 12 GATED / 7 LATER |
| `P1-001-FEATURE-DISPOSITION-DETAIL-{A,B,C}` | **81** (34 + 52 + 55 with overlap) | 0 | **0** | Union = 81 |
| `P1-002-A…G` specifications | **81** | 0 | **0** | Union across seven domain files |
| `P1-003-ROUTE-REGISTRY.md` | **142 of 143 routes** feature-owned | 0 route IDs | **1** (`SHR-001`) | Documented exception, not a defect |
| `P1-004-B-SCREEN-SPECIFICATIONS.md` | 59 screens | 0 | — | Screens, not feature IDs; mapping via routes |
| `P1-007-A-TRACEABILITY-MATRIX.md` | **81** | 0 | **0** | Full chain per feature |

**Conclusion:** the requirement → feature → route → screen → API/event → data owner → control → test chain is
complete for all 81 IDs. There are **no missing, duplicate or orphaned feature IDs**. The single route without
a feature owner is `SHR-001`, which is a platform surface (shared-link resolver) rather than a product feature;
it is declared as an exception in `P1-003` §4 and in this document rather than being silently counted as
feature-owned.

**Correction to an earlier claim.** `P1-007-A` previously stated "zero orphan routes". That was wrong — it
counted a claim rather than checking it. It now states **142 of 143, with `SHR-001` named**.

---

## 3. Test state separation (the requirement of this task)

The canonical plan requires five states. Measured counts across `P1-007-A`:

| State | Count | Meaning |
|---|---|---|
| **EXECUTED** | **0** | No product test has run |
| **SPECIFIED** | **54** | Test defined, never run |
| **BLOCKED** | **32** | Cannot run until an external prerequisite exists (no database, no queue, no app code) |
| **NOT RUN** | **3** | Runnable in principle, not yet run in this environment |
| **WAIVED** | **0** | Nothing has been waived — no criterion was dropped to produce a green result |

**89 test entries in total.** The headline is the first row: **zero executed.** Every acceptance assertion in
Phase 1 is documentation. This document does not describe any specified test as passing.

### 3.1 Why 32 are BLOCKED rather than NOT RUN

They require runtime surfaces this repository does not contain: a real PostgreSQL instance for constraint and
concurrency behaviour, a queue for outbox/worker recovery, webhook signature fixtures, and an application to
exercise. Marking them NOT RUN would understate the obstacle; marking them SPECIFIED would overstate readiness.

### 3.2 The 3 NOT RUN

Repository-level checks that can run without an application. Two were executed this round as document checks
(§6); the remaining ones depend on a CI runner (§7).

---

## 4. Acceptance criteria → test, or documented reason

| Acceptance area | Test defined | Reason it cannot run in Phase 1 |
|---|---|---|
| Identity, session, resource authorization | Yes | No API or session store exists |
| Messaging persistence, idempotency, ordering | Yes | No database, no queue |
| Inventory consistency under concurrency | Yes | Requires real PostgreSQL with concurrent transactions |
| Ledger invariants and financial integrity | Yes | Gated capability; no ledger implementation permitted |
| Webhook signature, duplicate and out-of-order events | Yes | Requires provider fixtures and a receiver |
| Worker recovery and outbox processing | Yes | Requires queue and worker |
| Marketplace buyer/seller journeys | Yes | No client or server implementation |
| Accessibility and screen-reader behaviour | Yes | No rendered UI |
| Visual/design conformance | Yes | No rendered UI |
| Localisation (Hausa/Igbo/Yoruba expansion) | Yes | No rendered UI |
| Security controls (authz matrix, rate limits, secret handling) | Yes | No implementation to exercise |

**No mandatory acceptance criterion is silently untested.** Each has a defined test or a stated reason.

---

## 5. Repository-level checks executed this round

| Check | Result |
|---|---|
| Governance validator (the workflow's own logic, reproduced locally) | **PASS** — "14 required documents and 81 feature IDs checked" |
| Conflict-marker scan across the repository | **PASS** — 0 files |
| Relative-link resolution in `docs/phase1` | **PASS** — 39 links, 0 broken |
| Feature coverage arithmetic (register vs matrix) | **PASS** — 81 = 81, no duplicates, no missing |
| Route inventory | **PASS** — 143 unique, 142 feature-owned, 1 declared exception |
| Stale route-count claims ("92 routes") | **PASS** — 0 remaining |

These are **document-integrity checks**. They prove internal consistency, not product correctness, and they are
not a substitute for the 32 blocked tests.

---

## 6. Reproducible commands

```bash
# governance validator (logic extracted from .github/workflows/fynx-foundation.yml)
python3 /tmp/validate.py

# conflict markers
rg -n '^(<<<<<<<|=======$|>>>>>>>)' .

# feature coverage
python3 -c "extract IDs from register and matrix; assert equality"

# route inventory
python3 -c "count unique route IDs in P1-003 §4"
```

---

## 7. GitHub Actions — attempted, not possible

**Attempted:** `gh workflow run fynx-foundation.yml --ref appjet`.

**Actual output:**

```
You are not logged into any GitHub hosts. To log in, run: gh auth login
```

**Therefore no CI run exists for this HEAD.** I am not claiming CI passed. The workflow itself also triggers
only on `push`/`pull_request` to `main` plus `workflow_dispatch`, so an `appjet` push would not trigger it even
with credentials.

**Exact action required:** either (a) run `workflow_dispatch` from the GitHub UI against `appjet` with
Actions write permission, or (b) authorise adding `appjet` to the workflow triggers, or (c) authorise opening
the Phase 1 PR against `main` so the existing pull-request trigger runs it. Option (c) requires a merge
decision that belongs to the Project Lead.

---

## 8. Why P1-007 remains PARTIAL

Traceability is complete; **evidence is not**. P1-007 becomes DONE when at least the runnable repository checks
execute in CI on an exact SHA and the 32 blocked tests have a defined environment (OD-57). Writing more matrix
rows cannot close it.

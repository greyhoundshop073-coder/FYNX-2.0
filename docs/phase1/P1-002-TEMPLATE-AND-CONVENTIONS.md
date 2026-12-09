# FYNX 2.0 — P1-002 Template and Conventions

**Task:** FYNX-P1-002 · **Phase:** 1 · **Status:** DONE
**Purpose:** Fixes the specification template, naming, state vocabulary and evidence conventions used by
`P1-002-A` through `P1-002-G` so that 79 features read as one document set rather than seven essays.

---

## 1. Why this file exists

P1-002 expands every Feature Register ID into a buildable specification. Without a shared template,
"buildable" degrades into prose of uneven depth, and Phase 2 engineers cannot tell a considered decision
from a gap. This file is the contract for what a complete P1-002 entry looks like.

## 2. The 17 template fields

Every feature in `-A`..`-G` carries these fields in this order. A field is never omitted; if it does not
apply, it says **N/A** and gives the reason.

| # | Field | What it must contain |
|---|---|---|
| 1 | Problem and user value | The user problem, not the feature name. One sentence of value. |
| 2 | Personas and permissions | Which personas (from `P1-001-PERSONA-AND-ROLE-MATRIX.md`) and what each may do. |
| 3 | Entry points and screen placement | Every route into the feature and where it lives in the five-tab shell. |
| 4 | Primary journey | Numbered happy path from entry to completion. |
| 5 | Alternate and connected journeys | Error paths, second personas, and handoffs to other feature IDs. |
| 6 | Sections, controls and actions | Screen regions and every action, including overflow actions. |
| 7 | States | The eight states in §3, each with concrete behaviour. |
| 8 | Client state vs server authority | What the client may hold, and what only the server decides. |
| 9 | API contracts | Proposed method, path, request, response and error codes. |
| 10 | Data entities and lifecycle | Entities, key fields, and state transitions including deletion. |
| 11 | Auth, authorization, privacy, consent | Who may do what, plus privacy and consent implications. |
| 12 | Notifications, deep links, analytics, audit, moderation | All five surfaces, or N/A with reason. |
| 13 | Idempotency, concurrency, abuse, recovery | Duplicate-request behaviour, races, abuse limits, crash recovery. |
| 14 | Dependencies and external providers | Feature IDs and third parties, including gated ones. |
| 15 | Disposition | CORE / GATED / LATER / EXCLUDED, consistent with P1-001. |
| 16 | Acceptance criteria | Testable statements, prefixed `AC-<ID><letter>`. |
| 17 | Test evidence | Test types, and an honest status. Phase 1 status is **NOT RUN** unless stated. |

## 3. The eight states (field 7)

Every interactive feature must address all eight. "Not applicable" is allowed only with a reason.

1. **Loading** — skeletons over the shape of the content; no full-screen spinner over an empty region.
2. **Empty** — explains why it is empty and offers the next action. A first-run empty state differs from a
   filtered empty state, which must name the active filter.
3. **Success** — explicit, specific confirmation naming what changed.
4. **Validation** — field-level, on blur rather than per keystroke, naming the fix.
5. **Failure** — a server or network failure preserves user input and offers retry; never a silent discard.
6. **Offline** — cached content is labelled as saved; unsafe mutations are blocked rather than queued.
7. **Retry** — retries are idempotent where the operation is a write.
8. **Disabled** — a disabled control states why, and where an appeal exists, links to it.

Two additional states are required where relevant: **restricted** (account or content limited by
moderation) and **stale** (cached data older than the freshness budget).

## 4. Mutation safety rule

A write is classified before it is specified:

- **Idempotent-safe** (post, comment, save, follow): may be retried and may be queued offline with an
  explicit queued indicator.
- **Never queued** (credential change, two-step change, session revoke, payment, transfer, deletion of an
  account): must be blocked offline and must never be replayed automatically.

Field 13 records which class applies. This rule is the reason some features say "mutations blocked
offline" rather than "queued".

## 5. Disposition rules

Dispositions are fixed by `P1-001-RELEASE-SCOPE-MATRIX.md` and are restated, never re-decided.

- **CORE** — in Release 1.
- **GATED** — specified and modelled, but shipped behind a server-side flag that is off by default; no
  enabled-looking control is rendered while the flag is off.
- **LATER** — specified at lower depth; not built in R1.
- **EXCLUDED** — out of scope; recorded so it is not reintroduced silently.

Where one Feature Register ID contains parts of different dispositions, the split is recorded inside the
ID and raised as **OD-03** for Project Lead confirmation. New IDs are never invented for a split.

## 6. Naming conventions

- Feature IDs keep their Feature Register form (`MKT-004`), never renumbered.
- Route IDs use `R-<AREA>-<n>` and are defined only in P1-003. P1-002 refers to routes by intent
  ("product detail route") and does not fix the path, so P1-003 remains the single source of truth.
- Screen IDs use `S-<AREA>-<n>` and are defined only in P1-004.
- Acceptance criteria use `AC-<ID><letter>` (e.g. `AC-MKT004b`).
- Open decisions use `OD-<n>` and live only in `P1-001-OPEN-DECISION-REGISTER.md`.
- API paths are versioned `/v1/...` and are **proposed** until P1-005 ratifies the conventions.

## 7. Proposed-contract discipline

Field 9 contracts are proposals, not approvals. They exist so that P1-005 can ratify or amend a concrete
shape instead of inventing one, and so that P1-007 can trace route → API → test. They follow these
conventions throughout:

- Resource-oriented paths, plural nouns, `Idempotency-Key` on unsafe writes.
- Cursor pagination (`cursor`, `nextCursor`); never offset pagination for feeds.
- Errors as a stable machine code plus a human-safe message: `{code, message, details?}`.
- No PII in paths. No price or availability values copied into social payloads (they are references).
- `403` for authorization, `404` for non-existence **or** hidden existence (to avoid enumeration),
  `422` for validation, `429` with `retryAfterSeconds`, `503 dependency_unavailable` for provider outage.

## 8. Honesty rules for Phase 1

Phase 1 produces specifications, not evidence of working software. Therefore:

1. Test evidence status is **NOT RUN** unless a check was actually executed. A specification is not a test.
2. A mock, local-only action or POC endpoint is never described as a production capability.
3. External approvals (legal, regulatory, payment provider, app store) are never claimed. They appear as
   gates with an owner and an evidence requirement.
4. Gated financial capability is specified but never described as available, and never with a live-looking
   button.
5. Unperformed device checks (e.g. the OPPO A5 CPH2727 target) are recorded as unperformed.

## 9. Coverage ledger

Every Feature Register ID appears exactly once across `-A`..`-G`:

| File | IDs | Count |
|---|---|---|
| `P1-002-A-IDENTITY-AND-SOCIAL.md` | ID-001..004, SOC-001..007 | 11 |
| `P1-002-B-CREATE-AND-MESSAGING.md` | CRT-001..004, MSG-001..006 | 10 |
| `P1-002-C-MARKETPLACE-CORE.md` | MKT-001..005, MKT-009, MKT-010, MKT-015 | 8 |
| `P1-002-D-MARKETPLACE-GATED.md` | MKT-006..008, MKT-011..014, MKT-016 | 8 |
| `P1-002-E-WALLET-PAYMENTS-AI.md` | WAL-001..006, PAY-001..002, AI-001..005 | 13 |
| `P1-002-F-PLATFORM.md` | NTF-001..003, SRCH-001..003, GLO-001..002, REL-001, OBS-001..002 | 11 |
| `P1-002-G-SAFETY-ADMIN-COMPLIANCE.md` | SAF-001..003, ADM-001..003, BIZ-001..002, CMP-001..010 | 18 |
| **Total** | | **79** |

## 10. Open items this template raises

- **OD-03** — confirm intra-ID disposition splits (SOC-002, SOC-005/006, MKT-009) are acceptable.
- **OD-07** — confirm the R1 ranking approach (explainable ranker with chronological fallback).
- **OD-16** — confirm whether anonymous discovery is permitted at all in R1.

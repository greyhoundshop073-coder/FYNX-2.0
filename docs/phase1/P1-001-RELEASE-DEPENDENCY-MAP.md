# FYNX 2.0 — P1-001 Release Dependency Map

**Task:** FYNX-P1-001 · **Phase:** 1 · **Status:** DONE
**Companions:** `P1-001-RELEASE-SCOPE-MATRIX.md`, `-PERSONA-AND-ROLE-MATRIX.md`, `-OPEN-DECISION-REGISTER.md`

This map records what must exist before what. It is the build-order authority for
Phase 2 planning and the reason a feature cannot be scheduled in isolation.

**Reading the arrows:** `A → B` means **B depends on A** (A must exist first).

---

## 1. Foundation layer (nothing ships before this)

These are not features users see; they are the substrate every other feature assumes.
A common failure mode is scheduling a visible feature before its substrate and then
discovering it must be rebuilt.

```
GLO-001 (locale/currency/timezone)
   → GLO-002 (multi-language)
   → every money display, every timestamp, every string

ID-001 (registration/login/recovery/sessions)
   → ID-002 (profiles) → ID-003 (sessions/devices) → ID-004 (account security)
   → every authenticated surface

Persona/role model (P1-001) + ADM-001 (roles/audit)
   → every privileged action in the product

OBS-001 (logs/metrics/traces)
   → every diagnosable failure, and a prerequisite for REL-001 being fixable

REL-001 (offline/retry/degradation)
   → every mutating action in MSG, CRT, MKT, NTF
```

**Build-order rule D1:** GLO-001, ID-001..003, ADM-001, OBS-001 and REL-001 are
scheduled **first**, before any surface that appears in a screenshot. Skipping this is
how "we'll add offline handling later" becomes a rewrite.

---

## 2. Identity chain

```
ID-001 → ID-002 → ID-003 → ID-004
   │        │
   │        ├──→ BIZ-001 (business identity attaches to an existing account, OD-17)
   │        │        └──→ MKT-004 (seller onboarding/verification)
   │        │                 └──→ BIZ-002 (Seller Centre operations)
   │        │                          └──→ MKT-009 (listings/inventory/orders)
   │        └──→ SOC-001 (posting as an identity) — requires A6 identity visibility
   └──→ CMP-002 (consent versioning, deletion) — must exist with the first account
```

**Rule D2:** `CMP-002` (consent versioning + deletion) ships **with** ID-001, not after.
An account that cannot be deleted and whose consent is unrecorded is a defect at launch.

---

## 3. Social chain

```
SOC-001 (feed/posts/comments/reactions/follows)
   ├──→ SOC-002 (saves, share — CORE portion)
   ├──→ SOC-003 (short video) → needs CRT-004 (media pipeline)
   ├──→ SOC-004 (discovery/ranking) → needs SRCH-001 + MKT-010 for mixed results
   ├──→ SOC-007 (profile feeds) → needs ID-002
   └──→ SAF-001 (report/block) — ships WITH SOC-001, not later

SOC-005 (groups), SOC-006 (Status/Stories) — LATER (R2)
```

**Rule D3:** `SAF-001` (report + block) ships **with** the first surface that allows
user-to-user contact. A social product without blocking is not shippable, and retrofitting
block semantics into messaging and search is materially harder than designing it in.

---

## 4. Creation chain

```
CRT-004 (media upload/storage/processing)
   → CRT-001 (Create Studio, drafts, editing, publishing)
   → CRT-002 (camera/gallery)
   → CRT-003 (video creation/editing)
   → SOC-003 (short video playback)

AI-002 (contextual writing/captions) depends on CRT-001 + AI-001
```

**Rule D4:** `CRT-004` precedes every media surface, including AI attachments (AI-001),
review evidence (MKT-009), handover evidence (MKT-014) and copyright evidence (CMP-010).
It is the single most depended-upon technical component in the product and must be
designed in P1-005 before any UI work.

---

## 5. Messaging chain

```
MSG-001 (direct messages, requests, attachments, delivery/read, reconnect)
   ├──→ MSG-002 (group messages) — CORE
   ├──→ MSG-004 (message actions/search/notification integration)
   ├──→ MKT-006 (product-context buyer/seller messaging)
   │        └──→ MKT-014 (handover coordination)
   └──→ MSG-006 (safety: report/block in chat) — with SAF-001

MSG-003 (voice/video calling), MSG-005 (advanced chat features) — LATER (R2)
```

**Rule D5:** `MSG-001` depends on REL-001's reconnect design. Messaging that duplicates
messages on reconnect is worse than messaging that shows "reconnecting" honestly.

---

## 6. Marketplace chain — the critical path

This is the most dependency-dense area and where the gate sits.

```
MKT-010 (canonical product identity)
   ├──→ MKT-001 (home/shelves/categories)
   ├──→ MKT-002 (search/filter/sort) ← SRCH-001, SRCH-003
   ├──→ MKT-003 (product details/variants/stock)
   │        ├──→ MKT-005 (wishlist/compare/recent/alerts)
   │        ├──→ MKT-006 (product-context messaging) ← MSG-001
   │        └──→ MKT-015 (inventory reservation/concurrency)
   ├──→ MKT-004 (shops/onboarding/verification) ← BIZ-001, ADM-002
   │        └──→ BIZ-002 (Seller Centre) → MKT-009 (listing mgmt)
   └──→ MKT-014 (delivery/pickup handover/evidence) ← CRT-004

──────── GATE BOUNDARY (commerce disabled by default) ────────

MKT-007 (cart/checkout/payment)  ← PAY-001, CMP-005
   ├──→ MKT-012 (fee snapshot)   ← PAY-001
   ├──→ MKT-013 (escrow state machine) ← PAY-001, PAY-002, CMP-005
   ├──→ MKT-008 (returns/refunds/disputes) ← PAY-002
   ├──→ MKT-016 (provider webhooks/reconciliation) ← PAY-001
   └──→ MKT-011 (campaign advertising) — LATER beyond the gate
```

**Rule D6:** Everything above the gate boundary is R1 CORE and independently shippable.
Everything below it is specified but server-flag disabled. **No CORE feature may depend
on a GATED feature.** If a CORE feature appears to need one, the dependency is a design
error to fix in P1-002 — this rule is checked in the P1-007 traceability matrix.

**Rule D7:** `MKT-015` (inventory correctness) is CORE even while checkout is gated,
because sellers manage stock manually in R1 and overselling in a manual workflow is still
a data-integrity failure. It must be solved at the database layer (P1-005), not in the UI.

---

## 7. Wallet and payment chain (all gated)

All six Wallet feature IDs are **GATED for Release 1** under DEC-046 and DEC-020. The dependency map is
for future design only; no Wallet screen, balance, ledger, receipt, statement, funding, transfer, withdrawal,
bill-payment or payout capability is user-enabled in R1.

```
WAL-001 (Wallet home, ledger history and receipts) ← ID-003, BIZ-002, GLO-001, CMP-002/003
WAL-004 (onboarding, balance, currency, transaction detail, receipts and statements) ← WAL-001, CMP-002/003/009
WAL-002 (internal transfers, limits and risk controls) ← WAL-001, WAL-004, SAF-003
WAL-003 (external funding/payouts, disputes and reconciliation) ← PAY-001, PAY-002, CMP-003, CMP-005
WAL-005 (deposits, withdrawals, transfers, bills, limits and fees) ← WAL-002, WAL-003, PAY-001/002, CMP-005
WAL-006 (payment status, reversals, fraud, disputes and support) ← WAL-003, WAL-005, PAY-002, SAF-001/003
PAY-001 (provider abstraction) ← CMP-005
PAY-002 (refunds/chargebacks/reconciliation) ← PAY-001
```

**Rule D8:** WAL-001 through WAL-006 are GATED. No Wallet screen, balance, ledger, receipt,
statement or money-movement action may be presented as live until the specific legal, provider,
ledger-integrity and Project Owner go-live gates are satisfied. Marketplace order receipts are
separate commerce records and never create Wallet ledger entries.

**Rule D9:** CMP-005 precedes PAY-001, not the reverse. Compliance evidence is the gate condition;
the provider integration is downstream of it.

---

## 8. Search, notification and discovery chain

```
SRCH-001 (universal search) ← MKT-010, SOC-001, BIZ-001
   └──→ SRCH-002 (permission-aware entity search) ← SAF-001 (block state)
           └──→ SRCH-003 (suggestions/filters/ranking/empty states)
                   └──→ MKT-002 (marketplace filters)
                   └──→ SOC-004 (discovery ranking)

NTF-003 (typed notifications + dedup) ← SAF-003, MSG-001, MKT-006
   └──→ NTF-001 (preferences/device routing) ← ID-003
           └──→ NTF-002 (in-app centre/unread/deep links) ← P1-003 route registry
```

**Rule D10:** `NTF-002` cannot be completed before the P1-003 route registry exists,
because every notification is a deep link and every deep link needs a defined fallback.

---

## 9. AI chain

```
CMP-006 (AI governance) ← CMP-001, CMP-007
   └──→ AI-001 (assistant/conversations/attachments) ← CRT-004
           ├──→ AI-002 (contextual writing/captions) ← CRT-001, MKT-003
           └──→ AI-005 (history/privacy/usage/safety — CORE portion)

LATER (R2): AI-003 (shopping/seller assistant), AI-004 (voice/AI search/recs),
            AI-005 Studio authoring portion
```

**Rule D11:** `CMP-006` precedes `AI-001`. No AI feature ships before its provider terms,
data-use consent and model registry exist — the governance is not a follow-up task.

---

## 10. Trust, safety and administration chain

```
SAF-001 (report/block) — ships with first user-to-user surface
   └──→ SAF-002 (cases/queues/appeals) ← CMP-003, CRT-004
           └──→ ADM-002 (moderation/verification queues)
SAF-003 (rate limits/risk/security alerts) ← ID-003, NTF-003
ADM-001 (console/roles/audit) → ADM-002 → ADM-003 (reports/approvals) → ADM-004 (private Owner console) → ADM-005 (owner authority, delegated RBAC, step-up, immutable access history)

**Rule D13:** `ADM-004` depends on `ADM-005` for its authority model. The private Owner
console must never be built on a shared staff account, and `ADM-005` must land with the
first privileged surface — an owner console without step-up confirmation and immutable
access history is a higher risk than no console at all.
CMP-003 (UGC policy/taxonomy) → SAF-001, SAF-002 (mechanism)
CMP-004 (restricted products/verification/takedowns) → MKT-004, ADM-002
```

**Rule D12:** `SAF-002` (case handling) and `ADM-002` (queues) are CORE because
`MKT-004` seller verification is meaningless without a decision queue, and a report
button without a queue teaches users their reports are ignored.

---

## 11. Compliance chain

```
CMP-001 (policy register)
   ├──→ CMP-002 (privacy ops) — ships with ID-001
   ├──→ CMP-003 (UGC policy) → SAF
   ├──→ CMP-004 (marketplace compliance) → MKT-004
   ├──→ CMP-005 (payments compliance) → GATE for PAY/MKT-007+
   ├──→ CMP-006 (AI governance) → AI-001
   ├──→ CMP-007 (vendor/SDK inventory) → every third-party dependency
   ├──→ CMP-008 (incident/breach) ← OBS-002
   ├──→ CMP-009 (accessibility) → design system (P1-004)
   └──→ CMP-010 (IP/licensing) ← CRT-004
```

**Rule D13:** `CMP-007` (vendor inventory) is maintained from the **first** third-party
SDK, not compiled at launch. A retroactive inventory is always incomplete.

---

## 12. Release 1 build sequence (dependency-correct)

Ordered so that each stage's dependencies already exist. Stages are milestones for
Phase 2 planning, not calendar estimates.

| Stage | Content | Exit condition |
|---|---|---|
| **S1 — Substrate** | GLO-001, ID-001..003, ADM-001, OBS-001, CMP-001, CMP-002 | Account creation, consent versioning, deletion request, audit and traces working |
| **S2 — Media** | CRT-004 | Upload, processing, deletion and resume proven |
| **S3 — Social core** | SOC-001, SOC-002, SOC-007, SAF-001, SAF-003 | Post/feed/follow/save with block and rate limits enforced |
| **S4 — Creation** | CRT-001, CRT-002, SOC-003 | Draft→publish and video playback on weak network |
| **S5 — Messaging** | MSG-001, MSG-002, MSG-004, MSG-006, NTF-001..003 | Reliable reconnect, no duplicates, correct deep links |
| **S6 — Discovery** | SRCH-001..003, SOC-004 | Permission-aware universal search |
| **S7 — Marketplace read** | MKT-010, MKT-001, MKT-002, MKT-003, MKT-005 | Canonical product consistent across all surfaces |
| **S8 — Seller operations** | BIZ-001, MKT-004, BIZ-002, MKT-009, MKT-015, ADM-002 | Verification queue, listing mgmt, stock concurrency proven |
| **S9 — Trade without money** | MKT-006, MKT-014 | Product-context chat + handover evidence end to end |
| **S10 — Wallet gate-ready (not opened)** | WAL-001..006 | Design and disabled state only; no active wallet UI or ledger |
| **S11 — AI** | CMP-006, AI-001, AI-002, AI-005 (core) | Governed AI with consent, registry and history deletion |
| **S12 — Trust operations** | SAF-002, CMP-003, CMP-004, ADM-003, CMP-008 | Cases, appeals, takedowns, approvals |
| **S13 — Hardening** | REL-001, OBS-002, CMP-007, CMP-009, CMP-010, GLO-002 | Resilience, a11y, vendor inventory, licensing, localization |
| **S14 — Gate-ready (not opened)** | Design-only: MKT-007/008/012/013/016, PAY-001/002, CMP-005 | Specs and models complete; flags disabled; disabled state tested |

**Rule D14:** S14 is a **specification** milestone. It produces designs, schemas and
disabled-state tests. It does not enable anything.

---

## 13. Cross-cutting constraints (apply to every stage)

- **A1–A6** persona/authorization rules (see `-PERSONA-AND-ROLE-MATRIX.md`).
- **D1–D14** build-order rules (this document).
- Every mutating action has an idempotency strategy (REL-001).
- Every list/detail surface has loading, empty, error, offline and success states (P1-002).
- Every deep link has a defined fallback for deleted/private/unauthorized targets (P1-003).
- Every third-party dependency is recorded in CMP-007 before adoption.

---

## 14. Dependency risks

| Risk | Impact | Mitigation |
|---|---|---|
| CRT-004 slips | Blocks social, marketplace evidence, AI attachments, reviews — 5 domains | Design in P1-005 first; it is the highest-leverage component |
| GLO-001 treated as late polish | Currency/timezone retrofit touches every money and timestamp surface | S1, first |
| SAF-001 deferred | Block semantics must be retrofitted into messaging + search | Ships with S3 |
| MKT-010 not canonical | Price/stock divergence across surfaces (the classic marketplace defect) | Single read authority, proven in S7 |
| REL-001 deferred | Every queued write must be revisited | Substrate design, enforced per stage |
| Gate assumed open | Teams build checkout UI that cannot ship | Flags default off; disabled state is a tested requirement |

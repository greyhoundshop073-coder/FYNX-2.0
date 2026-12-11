# FYNX 2.0 — P1-006-B Retention, AI Governance, Providers, Platform Obligations and Gated Capabilities

**Task:** FYNX-P1-006 · **Phase:** 1 — Product Blueprint and Architecture Lock
**Status:** DONE
**Accountable for acceptance:** Project Lead
**Companion:** `P1-006-A-THREAT-MODEL-AND-DATA.md` (assets, trust boundaries, threats, classification, authz)
**Data classes used below:** C1–C5 as defined in P1-006-A §6

---

## 1. The rule this document is built on

**A gated capability must fail closed, say why, and name who can open it.** Every gated feature in this
blueprint has four things: a disabled default, an explanatory state the user can read, a named approval trigger,
and an owner who can supply the evidence. None of those approvals exists today, and this document does not
pretend otherwise.

---

## 2. Retention, deletion and export

### 2.1 Retention schedule

| Data | Class | Retention | Then | Reason |
| --- | --- | --- | --- | --- |
| Account profile | C1/C3 | Life of account | Deleted | Core service |
| Email / phone | C3 | Life of account + 30 days | Deleted | Recovery window |
| Password hash | C4 | Life of account | Deleted immediately on change | Credential |
| Refresh tokens | C4 | Until rotation/expiry, max 30 days | Deleted | Session security |
| Session metadata (device, IP) | C3 | 30 days rolling | Deleted or truncated to C2 | Abuse defence |
| Posts, comments, listings | C1 | Life of account, or until deleted by owner | Soft-delete 30 days, then purge | User control |
| Messages | C4 | Life of account | Deleted with account; per-conversation delete for owner | Confidentiality |
| Media objects | C1/C3 | Life of the referencing record + 30 days orphan sweep | Deleted from store | Storage hygiene |
| Verification documents | C4 | **Duration of seller relationship + 90 days** | Deleted | Highest-harm PII; shortest viable life |
| Payment references | C4 | 7 years | Archived, restricted access | Financial record obligation (confirm with counsel) |
| Ledger entries | C4 | 7 years | Archived, append-only | Financial integrity |
| Moderation decisions | C4 | 24 months | Archived | Appeal and defence |
| Reports and appeals | C4 | 24 months | Archived | Safety history |
| Audit log | C4 | 24 months | Archived | Accountability |
| Application logs | C2/C3 | **See OD-48** | Deleted | Canonical rules conflict: 30 days vs 24 months |
| Analytics events | C5 | 14 months | Aggregated then deleted | Trend analysis |
| AI conversation content | C4 | 90 days, or user-deleted immediately | Deleted | Minimisation |
| Account deletion tombstone | C2 | Indefinite | Retained | Prevent re-registration abuse and preserve referential integrity |

### 2.2 Account deletion — the design that matters

Deletion is not "set a flag". The sequence is fixed:

1. **Immediate deactivation** — the account stops appearing in feeds, search, shops and messaging. Sessions
   revoked everywhere. This is synchronous and user-visible.
2. **30-day recovery window** — the user may restore. Nothing is purged.
3. **Purge job** — personal data deleted per §2.1; content the user owned is either deleted or anonymised
   depending on whether it is referenced by another party's records (a message the recipient still holds is
   retained for the recipient, attributed to "Deleted account").
4. **Tombstone** — the user ID is retained with a marker that prevents reuse of the handle and blocks
   re-registration on the same verified email for 90 days, without retaining the email in readable form (a keyed
   hash is stored).
5. **Audit** — the purge writes an audit row with counts, not content.

**Never reuse a deleted user ID.** Referential integrity plus a tombstone prevents a new account inheriting an
old account's messages, orders or followers.

### 2.3 Data subject requests

| Request | Mechanism | Target | Status |
| --- | --- | --- | --- |
| Access / export | In-app "Download your data" → async job → expiring download link | 30 days, aim 72 hours | `SPECIFIED` |
| Correction | In-app profile edit; support path for verification data | Immediate | `SPECIFIED` |
| Deletion | §2.2 | Immediate deactivation | `SPECIFIED` |
| Objection to processing | In-app consent settings | Immediate for optional processing | `SPECIFIED` |
| Complaint | Support path, logged and audited | Acknowledge 5 days | `SPECIFIED` |

The export contains the user's own content and metadata, **not** other users' data, and not moderation notes
about them (those are disclosed only through an appeal outcome).

---

## 3. AI governance

### 3.1 Data boundary

| Rule | Enforcement | Status |
| --- | --- | --- |
| Only the minimum context is sent: the current prompt plus explicitly referenced content | Assembler allowlist | `SPECIFIED` |
| Private messages are **never** sent unless the user opts in per conversation | Server-side check before assembly | `SPECIFIED` |
| C4 data (credentials, payment references, verification documents) is never assembled into a prompt | Field allowlist by class | `SPECIFIED` |
| User content is not used to train models by FYNX | Contractual term with the provider (OD-50) | `OWNER-DECISION` |
| Provider retention must be zero or bounded, with a documented period | Contract term | `OWNER-DECISION` |
| Every AI response is labelled as AI-generated in the UI | Design system `ai-*` components | `SPECIFIED` |

### 3.2 Output safety

- **Fail closed.** If the output screening step errors or times out, the response is withheld and the user sees a
  retry state. An unscreened response is never shown.
- **No autonomous action.** AI cannot post, message, list, purchase, transfer, or change settings. It drafts;
  the user acts. Every generated artefact requires an explicit user confirmation step.
- **Grounding discipline.** Product and policy answers cite the record they came from. When the assistant does not
  know, it says so rather than inventing a price, stock level, policy or legal claim.
- **Prompt-injection containment.** Retrieved content (a listing description, a post) is treated as data, not
  instruction; the system prompt declares that retrieved text cannot grant capabilities.
- **Abuse controls.** Per-user quotas, per-conversation turn caps, and a report path for harmful output.

### 3.3 Provider governance register

| Question | Required answer before `AI-001` ships | Owner |
| --- | --- | --- |
| Who is the provider, under which legal entity? | Named in an approved record | Project Owner |
| Where is data processed and stored? | Jurisdiction documented | Legal |
| What is the retention period for prompts and completions? | Zero or bounded, in writing | Legal |
| Is data used for training? | Contractually excluded | Legal |
| Sub-processors? | Listed | Legal |
| Incident notification terms? | Defined | Legal |
| Content-moderation obligations passed through? | Confirmed | Legal |
| Cost model and quota ceiling? | Documented | Project Owner |

**None of these answers is established.** `AI-001` and `AI-002` are therefore `CORE` in the release matrix but
**blocked on OD-50**; they cannot enter Phase 2 implementation until the register is completed.

---

## 4. Provider and SDK due diligence

Every external dependency that touches user data is registered. "It's just analytics" is not a classification.

| Provider class | Purpose | Data exposed | Class | Approval needed | Status |
| --- | --- | --- | --- | --- | --- |
| AI model provider | Assistant, drafting | Prompt text, referenced content | C3/C4 | OD-50 | `OWNER-DECISION` |
| Push notification (FCM/APNs) | Delivery | Device token, generic copy, IDs | C3 | OD-24 | `OWNER-DECISION` |
| Email delivery | Verification, recovery | Email address, template | C3 | Provider selection | `SPECIFIED` |
| SMS delivery | Phone verification | Phone number | C3 | Provider + cost | `OWNER-DECISION` |
| Object storage / CDN | Media | Uploaded media | C1/C3 | Default stack | `SPECIFIED` |
| Payment provider | Gated payments | Identity, amounts, references | C4 | Provider + legal | `DEFERRED` |
| Analytics | Product metrics | Pseudonymous events | C5 | OD-26 | `OWNER-DECISION` |
| Error tracking | Crash diagnostics | Stack traces, user IDs | C3 | OD-52 | `OWNER-DECISION` |
| Breached-password check | Registration safety | Password hash fragment | C4 | OD-51 | `OWNER-DECISION` |
| Maps / location | Delivery address (gated) | Address | C3 | Deferred | `DEFERRED` |

**Rules that apply to every row:** no provider receives C4 without a documented purpose and a contract term; no
provider SDK is initialised before consent where consent is required; every SDK is pinned and reviewed for
transitive permissions; an SDK that cannot be configured to minimise data is rejected rather than tolerated.

---

## 5. Platform store obligations

Apple App Store and Google Play each impose requirements that shape the product, not just the listing. These are
**engineering obligations to design for**, not claims of approval.

| Obligation | Design consequence | Status |
| --- | --- | --- |
| Account deletion available in-app | §2.2 is a shipped feature, not a support email | `SPECIFIED` |
| Privacy "nutrition label" accuracy | Data inventory (P1-006-A §6) must match declared categories | `SPECIFIED` |
| Tracking transparency / consent | Analytics off until consent (OD-26) | `OWNER-DECISION` |
| User-generated content moderation | Report, block, moderation queue, response commitment (`SAF-001..003`) | `SPECIFIED` |
| Minimum functionality | Not a wrapper; real native capability required | `SPECIFIED` |
| Payment policy | Digital goods vs physical goods differ; physical-goods commerce may use external payment, digital content may not | `OWNER-DECISION` (OD-53) |
| Age rating accuracy | Depends on OD-49 | `OWNER-DECISION` |
| Permission purpose strings | Camera, photos, notifications, microphone each need a real justification | `SPECIFIED` |
| Data safety declaration | Must reflect actual SDK behaviour | `SPECIFIED` |
| Reviewer access | A demo account with seeded content is required for review | `SPECIFIED` |

**No submission has been made. No approval is claimed.** Store review outcomes are unknown until submitted.

---

## 6. Nigeria and market questions — framed, not answered

These are questions for qualified Nigerian counsel. This document records them so they are asked early, and
records that they are **unanswered**. It does not interpret law.

| ID | Question | Why it matters | Owner | Status |
| --- | --- | --- | --- | --- |
| LQ-01 | Does FYNX's data processing require registration as a data controller, and with which authority? | Determines filing obligations and possibly a local representative | Legal | Unanswered |
| LQ-02 | Is a Data Protection Officer mandatory at FYNX's scale and data types? | Staffing and governance | Legal | Unanswered |
| LQ-03 | What is the required breach-notification timeline and to whom? | Incident runbook | Legal | Unanswered |
| LQ-04 | Are cross-border transfers of C3/C4 data permitted, and on what basis? | Hosting and AI provider location | Legal | Unanswered |
| LQ-05 | Does holding seller funds, escrow, or buyer payments require a licence, and which? | **Blocks all of WAL-002/003/005/006, PAY-001/002** | Legal | Unanswered |
| LQ-06 | What consumer-protection duties apply to marketplace disputes and refunds? | `MKT-012/013` design | Legal | Unanswered |
| LQ-07 | What identity-verification standard applies to sellers of regulated goods? | `MKT-004` criteria | Legal | Unanswered |
| LQ-08 | Are there content categories that must be restricted or reported? | Prohibited-goods taxonomy | Legal | Unanswered |
| LQ-09 | What tax obligations arise on marketplace fees and seller payouts? | Invoicing, ledger design | Legal + finance | Unanswered |
| LQ-10 | What are the requirements for processing minors' data? | Depends on OD-49 | Legal | Unanswered |

**Until LQ-05 is answered in writing, no money-holding capability may be built.** This is the single hardest gate
in the product.

---

## 7. Gated capability register

Twelve Feature Register IDs are `GATED`. Each row states what must be true before implementation starts. A row
with an empty approval column is **not approved**.

| ID | Capability | Gate | Approval required from | Evidence required | Status |
| --- | --- | --- | --- | --- | --- |
| MKT-007 | Cart and checkout | Commerce enabled | Project Owner | Working payment path + legal review | `GATED` |
| MKT-008 | Orders and fulfilment | Commerce enabled | Project Owner | Fulfilment model + dispute process | `GATED` |
| MKT-012 | Disputes and returns | Commerce enabled | Project Owner + legal | Consumer-protection review (LQ-06) | `GATED` |
| MKT-013 | Refunds | Money movement | Project Owner + legal | Provider refund capability + LQ-05 | `GATED` |
| MKT-016 | Seller payouts | Money movement | Project Owner + legal | LQ-05 + LQ-09 | `GATED` |
| WAL-002 | Wallet funding | Custody | Legal + provider | LQ-05 written determination | `GATED` |
| WAL-003 | Wallet withdrawal | Custody | Legal + provider | LQ-05 written determination | `GATED` |
| WAL-005 | Escrow / protected funds | Custody | Legal | LQ-05 written determination | `GATED` |
| WAL-006 | Transfers and payouts | Custody | Legal | LQ-05 written determination | `GATED` |
| PAY-001 | Payment provider integration | Commerce enabled | Project Owner + provider | Signed provider agreement | `GATED` |
| PAY-002 | Webhooks and reconciliation | Commerce enabled | Project Owner | Provider sandbox evidence + T-10/T-11 tests | `GATED` |
| CMP-005 | Regulated financial disclosures | Legal content | Legal | Approved disclosure text | `GATED` |

**What exists today for these twelve:** schema, API shapes, event topics, screen states and gate notices — all
disabled by server flag. **What does not exist:** any approval, any provider agreement, any legal determination.

### 7.1 The four-part test a gated feature must pass to be switched on

1. **Server flag flipped by an authorized operator**, with two-person approval and an audit row.
2. **Legal determination in writing** where the gate names one.
3. **Provider agreement executed** where a provider is involved.
4. **Tests green** for the specific threat it introduces (e.g. T-10/T-11 for webhooks, T-12 for inventory).

Absent any one of the four, the feature stays off. A partial approval is not an approval.

---

## 8. Safety, moderation and appeals controls

| Control | Rule | Status |
| --- | --- | --- |
| Blocking | Server-enforced on every read path — feed, search, comments, messages, shop, notifications. A blocked user's content never appears, and the block is not disclosed to them | `SPECIFIED` |
| Reporting | Available on every content surface and every profile; category + optional note; acknowledgement to the reporter | `SPECIFIED` |
| Moderation queue | Priority by severity (child safety first, then threats, then fraud, then spam); SLA per tier | `SPECIFIED` |
| Decision record | Every decision stores actor, action, reason code, timestamp, and evidence reference — append-only | `SPECIFIED` |
| Appeal | One appeal per decision; reviewer must differ from the original decider (DB constraint) | `SPECIFIED` |
| Child-safety escalation | Dedicated path that bypasses normal queue ordering; must exist before launch | `SPECIFIED` |
| Transparency | Aggregate counts of reports actioned, published periodically | `SPECIFIED` |

**Not claimed:** a moderation team, 24/7 coverage, or any response-time commitment that staffing cannot support.
SLA values in `SAF-002` are targets pending staffing decisions (OD-54).

---

## 9. Open decisions raised by this document

| ID | Question | Owner | Blocks |
| --- | --- | --- | --- |
| OD-48 | Log retention: 30 days or 24 months? | Project Owner | §2.1, cost, DSAR completeness |
| OD-49 | Age policy: 13+ restricted mode or 18+? | Project Owner | T-15, `SAF-003`, store age rating |
| OD-50 | AI provider, and are its terms acceptable for C3 content? | Project Owner + legal | `AI-001`, `AI-002`, `AI-005` |
| OD-51 | Breached-password check provider? | Project Owner | T-01 |
| OD-52 | May an error-tracking SDK receive stack traces containing user IDs? | Project Owner | `OBS-001` |
| OD-53 | Store payment policy for physical vs digital goods | Project Owner + legal | `MKT-007`, store review |
| OD-54 | Moderation staffing and therefore SLA commitments | Project Owner | `SAF-002`, store UGC requirement |
| OD-55 | Seller verification standard (what document, what check) | Project Owner + legal | `MKT-004`, LQ-07 |

---

## 10. Acceptance for P1-006-B

1. Every retained data class has a retention period and a deletion mechanism, and the one unresolved period is
   recorded as OD-48 rather than invented. ✅
2. Account deletion is specified as a five-step sequence with a tombstone and no ID reuse. ✅
3. AI governance includes fail-closed output screening, no autonomous action, and a provider register with every
   question currently unanswered. ✅
4. Every provider class has a data exposure, a class and an approval. ✅
5. Store obligations are stated as design consequences, with no approval claimed. ✅
6. Nigerian legal questions are recorded as questions with owners, not answered. ✅ (LQ-01..LQ-10)
7. All twelve `GATED` IDs have a named approval, owner, evidence requirement and the four-part switch-on test. ✅
8. Safety controls specify server-enforced blocking, append-only decisions and reviewer separation. ✅
9. No legal, regulatory, DPO, provider or store approval is claimed anywhere in this document. ✅

---

## Appendix A — Financial capability activation matrix

Canonical plan P1-006 deliverable: financial capability activation matrix. Every row is **disabled**
in the product until the named evidence exists in writing.

| Capability | State | Activation evidence required | Accountable owner | Disabled behaviour |
|---|---|---|---|---|
| Wallet balance display (no money movement) | DISPLAY ONLY | Ledger integrity test evidence | Backend lead | Shows zero/empty state; no funding control |
| Transaction history and receipts | DISPLAY ONLY | Ledger read contract + retention rule | Backend lead | Empty state, no export of financial data |
| Wallet funding | GATED | Written payment-provider approval + licensing opinion (`LQ-05`) | Project Owner | Control absent, not merely disabled |
| Withdrawal / payout | GATED | Same as funding, plus settlement and reconciliation evidence | Project Owner | Absent |
| Custody / protected funds / escrow | GATED | Custody licensing opinion + provider contract | Project Owner + counsel | Absent |
| Peer transfers | GATED | Licensing opinion + fraud controls evidence | Project Owner | Absent |
| Card/checkout payment capture | GATED | Provider approval + store digital-goods policy (`OD-53`) | Project Owner | Purchase control disabled with reason |
| Refunds / reversals | GATED | Provider capability + dispute rules (`DEC-033`) | Project Owner | Absent |

Rule: a gated control is **not rendered** rather than rendered-and-failing, except where the plan
requires a disabled control with an explanation (checkout). No gated row may be marked ACTIVE by an
engineer; activation is an owner decision recorded in the decision log.

## Appendix B — Region, age and market policy

Launch market, currency and age eligibility remain **open owner decisions** (`OD-27`, `OD-49`); this
document does not select them. Engineering requirements that hold regardless of choice: age gate must
be server-enforced and auditable; region determines currency display, tax handling and prohibited
category lists; restricted categories must be configurable per region rather than hardcoded.

## Appendix C — Vendor exit strategy and transfer position

For each vendor in the P1-006-A register: data must be exportable in a documented format, deletion
must be confirmable in writing, and no vendor may hold the only copy of any user data. Cross-border
transfer position is **not asserted** here — it depends on the launch market decision and requires
qualified advice, not an engineering assumption.

## Appendix D — NDPC and Nigerian regulatory position

**No NDPC registration, filing, DPO appointment or compliance certification exists.** This document
records the engineering controls that a filing would expect (data inventory, purpose limitation,
retention, DSR handling, breach process, processor terms) and routes the legal determination to
`LQ-01`…`LQ-10` for qualified Nigerian counsel. Claiming regulatory approval without written evidence
is prohibited by the plan and by this document.

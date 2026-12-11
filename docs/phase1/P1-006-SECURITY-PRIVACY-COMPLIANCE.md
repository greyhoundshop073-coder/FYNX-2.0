# FYNX 2.0 — P1-006 Security, Privacy, Safety and Compliance Baseline (Index)

**Task:** FYNX-P1-006 · **Phase:** 1 — Product Blueprint and Architecture Lock
**Status:** DONE
**Accountable for acceptance:** Project Lead · **Final authority:** Project Owner
**Legal determinations:** a qualified Nigerian legal adviser and, where required, a Data Protection Officer —
**neither has been engaged. Nothing in P1-006 is legal advice.**

This task is delivered in two documents. This file is the index; the substance lives in the two parts.

| Part | File | Contains |
| --- | --- | --- |
| **P1-006-A** | `P1-006-A-THREAT-MODEL-AND-DATA.md` | Ranked assets (A1–A9); six trust boundaries with required controls; 16 STRIDE-classified threats (T-01..T-16) each with scenario, control, residual risk and the named test that would prove it; authentication rules; three-layer authorization model; staff role matrix and two-person approval; data classification C1–C5; consent and user control matrix |
| **P1-006-B** | `P1-006-B-COMPLIANCE-AND-GATES.md` | Retention schedule per data class; five-step account deletion with tombstone; DSAR design; AI governance (data boundary, fail-closed screening, no autonomous action, provider register); provider and SDK due-diligence register; App Store and Google Play obligations as design consequences; ten Nigerian legal questions (LQ-01..LQ-10) recorded as unanswered; the twelve-ID gated capability register with the four-part switch-on test; safety, moderation and appeal controls |

---

## The three statements that govern this baseline

1. **Nothing is `VERIFIED`.** No control in P1-006 exists in code. Every control carries `SPECIFIED`,
   `DEFERRED`, or `OWNER-DECISION`. Phase 1 produces designs and enforcement points, not working security.
2. **No approval is claimed.** Not NDPC registration, not a DPO, not a payment or escrow licence, not Apple or
   Google review, not a provider agreement. Where an approval would be required, the document names the
   approval, its owner and the evidence required — and states that it does not exist.
3. **Conflicts are recorded, not resolved.** Two genuine contradictions in the canonical rules were found and
   raised as owner decisions rather than silently decided by the executor:
   - **OD-48** — log retention is stated as 30 days in one canonical document and 24 months in another.
   - **OD-49** — the age policy is stated as 13+ with restricted mode in one place and 18+ in another.

---

## The control that carries the most weight

**Every read and write is authorized at the resource, in the owning module, using the server's view of the
caller.** Client-supplied identifiers are treated as *requests to look*, never as *proof of permission*. A
private resource returns `404` rather than `403` so that existence is not disclosed, which is the same rule that
makes the gated-commerce states in P1-003 §7 and P1-004-B §5 safe.

---

## Decisions required from the Project Owner before Phase 2

| ID | Question | Blocks |
| --- | --- | --- |
| OD-48 | Log retention: 30 days or 24 months? | Retention schedule, cost model, DSAR completeness |
| OD-49 | Age policy: 13+ restricted mode, or 18+? | Threat T-15, `SAF-003`, store age rating |
| OD-50 | Which AI provider, and are its data-retention terms acceptable for personal content? | `AI-001`, `AI-002`, `AI-005` |
| OD-51 | Breached-password check provider? | Credential-stuffing defence strength |
| OD-52 | May an error-tracking SDK receive stack traces containing user IDs? | `OBS-001` |
| OD-53 | Store payment policy for physical vs digital goods | `MKT-007`, store review |
| OD-54 | Moderation staffing, and therefore SLA commitments | `SAF-002`, store UGC requirement |
| OD-55 | Seller verification standard — which documents, which checks | `MKT-004`, LQ-07 |

The full register, including decisions raised by P1-001 through P1-005, is maintained in
`P1-001-OPEN-DECISION-REGISTER.md`.

---

## The hardest gate in the product

**LQ-05: does holding seller funds, escrow, or buyer payments require a licence, and which?** Until this is
answered in writing by qualified counsel, no money-holding capability may be built. That single unanswered
question keeps `WAL-002`, `WAL-003`, `WAL-005`, `WAL-006`, `MKT-013`, `MKT-016`, `PAY-001` and `PAY-002` closed,
regardless of engineering readiness.

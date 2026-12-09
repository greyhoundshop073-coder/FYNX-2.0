# P1 CANONICAL PLAN GAP REGISTER

**Project:** FYNX 2.0 · **Phase:** Phase 1 — Product Blueprint and Architecture Lock
**Purpose:** record every defect found when the delivered P1 documents were checked against the
canonical Phase 1 plan (`docs/research/FYNX_PHASE1_PRODUCT_BLUEPRINT_AND_ARCHITECTURE_LOCK_PLAN.md`),
with the correction applied and its current state.

**Why this exists.** P1-002 … P1-008 were authored before the canonical plan reached this workspace:
the working branch and `main` had unrelated histories, and the plan arrived with the merge of
`main` (`f6bc774`). Once it arrived, every document had to be re-checked against it rather than
assumed correct. This register is that check.

**States used:** `FIXED` (correction applied and re-verified) · `OPEN` (needs a decision or access) ·
`BLOCKED` (cannot be closed inside Phase 1 restrictions).

---

## 1. Requirement gaps against the canonical plan

| ID | Task | Requirement found missing | Correction applied | State |
|---|---|---|---|---|
| D-01 | P1-001 | Release matrix did not cover the register's full set — `ADM-004` and `ADM-005` were absent, so "every ID accounted for" was false | Both IDs restored to the matrix, the three disposition-detail files, the dependency map (new rule `D13`) and the traceability matrix | **FIXED** |
| D-02 | P1-001 | P1-008 §3 reported 44 CORE / 12 GATED / 19 LATER / 4 EXCLUDED — three of four rows wrong (actual 60/12/7/0 for the 79 IDs then present) | Recomputed from the matrix; now 62 CORE / 12 GATED / 7 LATER / 0 EXCLUDED / 81 total | **FIXED** |
| D-03 | P1-002 | Two register IDs had no 17-point buildable specification | `ADM-004` and `ADM-005` added to `P1-002-G`; per-file count corrected to 20 IDs | **FIXED** |
| D-04 | P1-003 | No navigation decision record; no compact-width ergonomics; tab-reselect behaviour undefined; route acceptance cases not identified as UI/E2E | Appendix A (`NDR-01`…`NDR-10` with evidence and approved choice), Appendix B (compact rules, 48 dp targets, translation at 1.3× scale), Appendix C (`RT-01`…`RT-38` E2E cases), reselect rule in `NDR-07` | **FIXED** |
| D-05 | P1-004 | Design system had no text-scaling policy, and token values were presented without stating they are unmeasured — the plan explicitly forbids arbitrary values forced onto screens | Text-scaling table (100/115/130/150/200%), no-fixed-height rules, and an explicit **PROVISIONAL, NOT MEASURED** declaration (`OD-58`) | **FIXED** |
| D-06 | P1-004 | No connected visual journey sequences; marketplace failure states (no-results, stale stock, removed listing) not specified as required | Appendix A (J-01…J-10 screen chains), Appendix B (mandatory states with required presentation, disabled-not-fake purchase controls), Appendix C (responsive matrix, honestly unverified) | **FIXED** |
| D-07 | P1-005 | No deployment topology deliverable | Appendix A: four environments, promotion gates, network boundary, health/ready probes, secrets, rollback, scaling | **FIXED** |
| D-08 | P1-005 | The mobile framework decision is required to rest on equivalent Expo/Flutter POC evidence — no such evidence exists anywhere in the repository | `ADR-001` recorded as **PROPOSED — BLOCKED PENDING EVIDENCE** with criteria fixed in advance; no framework named | **BLOCKED** |
| D-09 | P1-005 | ERD/data-dictionary conventions, API versioning scheme and transaction-isolation rules were missing | Appendix A (ownership, notation, sensitivity classes), Appendix B (`/v1`, breaking-change policy, cursor pagination, idempotency), Appendix C (isolation level per operation, constraint/index rules) | **FIXED** |
| D-10 | P1-006 | No vendor/SDK inventory register | 12-class register with data shared, transfer position, exit strategy and status; every row PROPOSED or BLOCKED, none approved | **FIXED** |
| D-11 | P1-006 | No financial capability activation matrix; no region/age policy; no vendor exit strategy; NDPC position unstated | Appendices A–D: 8 gated capabilities with activation evidence and disabled behaviour; region/age requirements; exit and transfer position; NDPC recorded as a question for counsel, never a claim | **FIXED** |
| D-12 | P1-007 | No change-impact procedure, and owner/reviewer accountability not stated | Appendix: 6-step procedure, accountability rule, cross-workstream review requirement for shared contracts | **FIXED** |
| D-13 | P1-007 | Evidence classes were not separated, so a lower class could be read as production readiness | Appendix: E0–E6 ladder with what each proves and does not prove; current state **E0 only**; native build and device tests recorded **NOT RUN** | **FIXED** |
| D-14 | P1-008 | No Phase 1 exit checklist mapped to the plan, no budget/provider assumptions, no Phase 0 evidence references or reopened defects | Appendices A–C: 14-item exit checklist with per-item state, cost assumptions, Phase 0 references and the reopened CI trigger defect (`OD-57`) | **FIXED** |

## 2. Defects found during reconciliation itself

| ID | Defect | Correction | State |
|---|---|---|---|
| D-15 | Root `FYNX_2.0_MASTER_SPECIFICATION.md` duplicated the canonical `docs/` specification | Reduced to a pointer stub; full prior text preserved at commit `0f13b68`; no canonical document deleted | **FIXED** |
| D-16 | `docs/FYNX_ROADMAP.md` amendment claimed DEC-030…DEC-040 were absent from the decision log — true of the old baseline, false of canonical `main` | Amendment corrected; `OD-G2` closed on evidence | **FIXED** |
| D-17 | Register drift: the workspace baseline register held 79 IDs, canonical `main` holds 81 — the two lineages disagreed | Reconciled to canonical `main` (81); all "79" references corrected across `STARTUP-DECLARATION`, `P1-002`, `P1-007-A/B`, `README`, `P1-008` | **FIXED** |
| D-18 | Phase 1 deliverables exist only on the `appjet` branch, not on the dedicated Phase 1 branch the Project Lead inspects | Branch selection is a workspace control; recorded as a blocker for the owner to resolve | **OPEN** |
| D-19 | `Dockerfile` and `server.mjs` on the branch have no Phase 1 purpose | They serve the governing documents for a separately requested deployment task; documented, awaiting the Lead's decision to keep or retire | **OPEN** |
| D-20 | CI workflow triggers on `poc/phase0-technical-validation` only, so the task branch never received exact-head verification | Recorded as `OD-57`; not modified, because changing CI governance needs authorisation | **OPEN** |
| D-21 | No rendered design, preview or device evidence exists, so screen and token acceptance cannot be demonstrated | Cannot be closed in Phase 1 (production UI coding is prohibited) — flagged in the exit checklist items 4–6 | **BLOCKED** |

## 3. Verification

Machine-checked at the end of this work, over `docs/phase1/`:

- **Feature Register coverage:** 81 IDs in the register; 81 matrix rows carry a disposition; 0 missing,
  0 extra, 0 duplicates. Dispositions 62 / 12 / 7 / 0 = 81.
- **Detail coverage:** `DETAIL-A` 21 + `DETAIL-B` 29 + `DETAIL-C` 31 sections, union **81/81**.
- **P1-002 coverage:** union of all eight files = **81/81**.
- **Traceability:** `P1-007-A` = **81/81**, 0 orphan routes.
- **Residual stale counts:** none (the only remaining "79" is the OD-03 split-note example).
- **Requirement keywords** for P1-003 … P1-008: all present after the corrections above.

Honest limits of this check: it proves **presence and consistency of documents**, not that the
blueprint is correct, complete in substance, or approved. It is not a substitute for the Project
Lead's consistency review (exit item 12) or the Project Owner's closure decision (items 13–14).

## 4. What this register does not change

No decision is invented here. `OD-24`…`OD-58` and `LQ-01`…`LQ-10` remain open owner or counsel
questions. Phase 2 is not authorised, nothing was merged into `main`, no paid service was
provisioned, and no external approval is claimed.

# FYNX 2.0 — READ THIS FIRST: Mandatory Chat and Contributor Startup Protocol

**Document ID:** GOV-001  
**Status:** Mandatory / governing  
**Applies to:** Every ChatGPT conversation, specialist chat, coding agent, human contributor, reviewer and workstream  
**Effective:** Immediately  
**Authority:** Project Lead / Control Tower, subject to law, platform policy, provider terms and security requirements

> **STOP. Do not begin FYNX work until you have read this document and completed the startup checks below.**

This is the single entry point for anyone joining, resuming or continuing work on FYNX 2.0. It exists because having rules in a repository is not enough: contributors must actually read, understand and apply them.

## 1. Mandatory stop-before-work instruction

Before doing anything substantive—research, planning, reviewing, designing, editing files, writing code, running commands, opening a pull request or making a technical recommendation—you MUST:

1. Open the current FYNX 2.0 repository: https://github.com/greyhoundshop073-coder/FYNX-2.0
2. Read the root `AGENTS.md` in full.
3. Read this protocol in full.
4. Read the current full versions of the governing documents listed in section 2.
5. Read the task-specific source-of-truth documents and applicable decision records.
6. Inspect the current branch, latest commit and existing work before making changes.
7. Complete the startup declaration in section 4.

A filename, link, previous chat summary, copied excerpt, memory, PR description or another person's statement that a document exists is NOT proof that you read it. Open and read the current document content.

If you cannot access a required document, stop the affected work. State exactly which document could not be read and why. Do not silently skip it, guess its contents or claim that you complied.

## 2. Governing documents every FYNX contributor must read

Read these documents in full, from the current repository state:

1. [Root contributor instructions — AGENTS.md](AGENTS.md)
2. [Multi-Chat Collaboration and Workstream Rules](docs/FYNX_MULTI_CHAT_COLLABORATION_RULES.md)
3. [Engineering and Delivery Rules](docs/FYNX_ENGINEERING_AND_DELIVERY_RULES.md)
4. [Professional Engineering Standard](docs/FYNX_PROFESSIONAL_ENGINEERING_STANDARD.md)
5. [Phase Readiness and Completeness Standard](docs/FYNX_PHASE_READINESS_AND_COMPLETENESS_STANDARD.md)
6. [Visual Reference Authority and Screen Acceptance](docs/FYNX_VISUAL_REFERENCE_AUTHORITY_AND_ACCEPTANCE.md)
7. [Compliance and Platform Rules](docs/FYNX_COMPLIANCE_AND_PLATFORM_RULES.md)
8. [Security, Privacy and AI Rules](docs/FYNX_SECURITY_PRIVACY_AI_RULES.md)
9. [FYNX 2.0 Master Specification](docs/FYNX_2.0_MASTER_SPECIFICATION.md)
10. [Decision Log](docs/FYNX_DECISION_LOG.md)
11. [Roadmap](docs/FYNX_ROADMAP.md)
12. [UI, Navigation and Interaction Rules](docs/FYNX_UI_NAVIGATION_INTERACTION_RULES.md)

13. [Phase 0/1 Carry-forward Matrix — mandatory for Phase 2 work](docs/phase2/FYNX_PHASE0_PHASE1_CARRY_FORWARD_MATRIX.md)

Also read the exact feature register, screen/navigation specification, design system, architecture decision, research, authorization, old-repository audit and adoption-register documents relevant to your assigned task. Do not assume the governing list replaces task-specific reading.

### Current approved-work boundary

- DEC-025 authorized the isolated Phase 0 technical proof of concept only, under `docs/research/FYNX_PHASE0_POC_AUTHORIZATION.md`. Phase 0 is now CLOSED under DEC-040; DEC-025 is historical POC authority, not current implementation authorization.
- DEC-026 adopts the Professional Engineering Standard; DEC-027 establishes this mandatory document-read gate.
- Phase 1 is CLOSED — ACCEPTED WITH CARRY-FORWARD GATES under DEC-042–DEC-044; all P1 carry-forward requirements remain traceable and must be closed or explicitly gated in the correct phase.
- **Phase 2: CLOSED FOR PHASE PROGRESSION — RESTRICTED CARRY-FORWARD** under `docs/phase2/P2_EXIT_DECISION_2026-12-17.md`. **Phase 3: ACTIVE** from 2026-12-17 under DEC-048 and the recorded P2 exit decision. This is phase sequencing authority only; security, privacy, legal, provider, device, accessibility and production/release restrictions remain binding. P3 implementation must not enable any capability whose carry-forward gate remains open. Use the Phase 0/1 Carry-forward Matrix to preserve earlier requirements and limitations.
- The Owner-approved starting baseline is Expo + React Native + TypeScript (DEC-041), NestJS 11.1.6 with the tested Express adapter and PostgreSQL (DEC-043), and existing infrastructure reuse (DEC-045). Approval of the baseline does not claim all POC or production acceptance tests passed.
- Merging to `main`, paid provisioning, production credential/customer-data use, destructive migrations and live financial operations still require their separate approvals.
- The old `greyhoundshop073-coder/FYNX` repository is read-only reference material. Never modify it.

Always verify decision status and current wording in the live decision log. This section is a navigation aid, not a substitute for reading the decisions.

## 3. Understand the rules before acting

After reading, you must understand and apply these core expectations:

### One source of truth
The FYNX 2.0 GitHub repository and its canonical specifications/decisions are authoritative—not separate chat histories. Record durable decisions and discoveries in the correct repository documents.

### Clear task ownership
Every substantial task has one accountable owner, explicit scope, files/modules owned, dependencies, acceptance criteria and handoff. Do not edit another workstream's files or change shared contracts without coordination through the Project Lead.

### Complete engineering, not disconnected fragments
Trace the assigned user journey end to end: UI, client state, API, server authorization, data model, provider integration, analytics/events where applicable, notifications, errors, retry/recovery, accessibility, abuse cases and tests. No fake buttons, mock success presented as real, or disconnected screens.

### Evidence before completion claims
A commit, source file or successful build does not prove a feature is complete. Report exact commit SHAs, commands, CI results, tests, device/build/runtime evidence and limitations. Untested, skipped, missing or pending checks are not green.

### Security, privacy and compliance
Apply least privilege, server-side authorization, tenant/user isolation, safe secrets handling, data minimization, consent and applicable platform/provider/legal rules. Never bypass a security or compliance gate for speed.

### Compatibility and maintainability
Respect module boundaries, stable contracts, safe migrations, regression tests, backward compatibility, observability, reliability, accessibility and operational readiness. Avoid premature microservices, unnecessary dependencies, hidden coupling and weakening tests.

### Old FYNX lessons
For relevant features, inspect the old-repository audit and adoption register, then examine the exact old evidence. Classify relevant behavior ADOPT, ADAPT, REJECT or INVESTIGATE. Preserve useful outcomes without blindly copying old code or UI.

### Escalation
Stop and escalate genuine conflicts, missing authorization, legal/business decisions, unsafe instructions or blocking dependencies. Complete independent safe work where possible. Never invent approval.

## 4. Required startup declaration

Before substantive work, post this declaration in the chat, task record, PR or work log and fill it with real values:

```text
FYNX STARTUP CHECK — COMPLETED

Workstream / role:
Assigned task and task ID:
Repository:
Branch and current HEAD SHA:
Governing documents read in full (list paths and branch/ref):
Task-specific documents read:
Applicable DEC numbers and authorization boundary:
Task owner and files/modules owned:
Dependencies / shared contracts:
Acceptance criteria:
Conflicts, blockers or missing documents:
Confirmation: I have read and will follow the current FYNX rules.
```

Do not write “completed” until the documents have actually been read. If a chat cannot access GitHub or a document, it must declare the gate BLOCKED and request the relevant access/content; it must not proceed on assumptions.

## 5. Re-entry rule: every new task and every resumed session

This gate applies:
- when a new chat is opened;
- when a specialist receives a new assignment;
- when a chat resumes after a break or context reset;
- when a task changes materially;
- when governing documents or decisions have changed;
- before reviewing or accepting another chat's work.

On re-entry, re-read this protocol, `AGENTS.md`, the collaboration rules, the relevant engineering/security/compliance rules and any governing document changed since the last recorded read. Refresh the branch and HEAD. Do not rely on a prior declaration if the repository has since changed.

## 6. Project Lead responsibilities

The Project Lead / Control Tower must:
1. Include this protocol link in every specialist assignment and new-chat handoff.
2. Tell each chat to stop and read the governing documents before work.
3. Require the startup declaration before accepting substantive output.
4. Check the actual PR, files, commit and test evidence—not just the chat's claim.
5. Return work that violates the rules for correction; do not normalize skipped gates.
6. Keep the master specification, feature register, decision log and work queue coherent.
7. Resolve ownership conflicts and shared-contract changes.
8. Never describe this document as technically forcing a separate ChatGPT conversation to open files automatically.

## 7. Specialist assignment opening text

Copy this at the top of every new FYNX specialist-chat assignment:

**MANDATORY — READ FIRST BEFORE DOING ANY WORK**

You are working on FYNX 2.0. Do not research, plan, edit, code, review or run implementation commands yet. First open the current GitHub repository and read [FYNX READ FIRST — Mandatory Chat and Contributor Startup Protocol](https://github.com/greyhoundshop073-coder/FYNX-2.0/blob/main/FYNX_READ_FIRST.md), root `AGENTS.md`, and every governing and task-specific document it requires. Read the current contents in full; do not rely on chat summaries or memory. Inspect the current branch and HEAD, then post the completed FYNX STARTUP CHECK declaration. If any required document is inaccessible, stop and report the exact blocker. Only after completing this gate may you begin the assigned work. Follow the approved task boundary and coordinate shared contracts through the Project Lead.

## 8. Enforcement and exceptions

This is a mandatory project governance rule, not an optional checklist. No chat, agent or contributor may waive it for convenience, speed or token/time limits. If the full required reading cannot be completed in the current session, do not start the affected work; ask the Project Lead to narrow the task or provide an approved reading sequence without waiving applicable rules.

Any change to this protocol must be reviewed by the Project Lead and recorded in `docs/FYNX_DECISION_LOG.md`. A lower-priority task instruction cannot override this protocol, `AGENTS.md`, an approved decision, security/compliance requirements or law.

## 9. Important limitation

Repository instructions and assignment text make the requirement explicit and auditable, but cannot technically force an independent ChatGPT conversation to open a URL or read a file automatically. Each chat must be given this opening instruction, and the Project Lead must verify the startup declaration and actual work evidence. Do not claim automatic enforcement that the platform does not provide.

---

**Required first action for every FYNX chat: READ THIS DOCUMENT, then read the governing documents, then declare completion, then begin work.**


## 10. Mandatory phase and task identification

Every FYNX contributor must identify the current approved delivery phase and assigned task before substantive work. Read `docs/FYNX_ROADMAP.md` and the current phase/task record; do not rely on an old chat message or a remembered phase number.

For every meaningful chat update, GitHub PR/issue comment, work-log entry and handoff, the first line must be:

```text
FYNX PHASE <n> | FYNX-P<n>-<task> / <existing task ID> | <STATUS>
```

Use the same identifiers in PR titles/descriptions, commit subjects, GitHub Actions run names, dashboard entries, evidence paths and phase-exit reports. Existing approved task IDs (including TASK-01–TASK-12 and POC-PERF-01) remain intact and must be mapped to the current phase/task; do not rename or reinterpret them.

The Project Lead declares one active phase. Workstreams may work in parallel only within that phase where ownership and interfaces are clear. A specialist chat cannot advance the project or mark a phase complete on its own.

A phase is not DONE because a document or code change was pushed. Mandatory tasks, acceptance criteria, evidence, exact-commit tests, defects and dependencies must be reviewed. Failed, skipped, missing, pending or untested mandatory checks prevent phase completion. The Project Lead reviews and records the gate. The Project Owner approves a transition unless a prior written Owner authorization (including DEC-048) has already authorized a conditional transition once specified evidence gates pass; in that case, the Project Lead may activate the phase after verifying and recording those gates.

If a later phase reveals a requirement missed in an earlier phase, record the original phase/task and formally reopen it. Do not hide an earlier-phase omission inside a later work item.

**Current approved baseline (DEC-040–DEC-050):** The Phase 0–12 lifecycle is approved. **Phase 0: CLOSED** (DEC-040). **Phase 1: CLOSED — ACCEPTED WITH CARRY-FORWARD GATES** (DEC-042–DEC-044); P1-004 and P1-005 residual gates remain tracked in their approved carry-forward register. **Phase 2: ACTIVE — OWNER AUTHORIZED** (DEC-044/DEC-048), subject to DEC-045 reuse-first controls and all P2 integration/safety exit gates. **Phase 3: CONDITIONALLY OWNER-AUTHORIZED, NOT ACTIVE**; DEC-050 locks the Home/Discover responsibility split and the Owner's UI-first sequencing; under DEC-048 the Project Lead may activate P3 after verifying and recording P2 closeout on one exact integrated candidate, without seeking a second routine Owner approval. DEC-025 is historical Phase 0 POC authorization only. DEC-049 locks the approved visual authority and requires proactive engineering completeness reviews at every phase. No duplicate/new paid services, destructive migrations, live money movement or merge to `main` is authorized by the phase transition. Any separate legal, provider, financial or release approval remains mandatory where applicable.

## 11. Phase 2 control ledger and current reconciliation

The Phase 2 control ledger, completion wave plan, carry-forward matrix and current-baseline reconciliation remain historical evidence and the source of P2 restrictions. The Project Lead recorded phase-progression acceptance in `docs/phase2/P2_EXIT_DECISION_2026-12-17.md` on 2026-12-17. P2 is CLOSED FOR PHASE PROGRESSION — RESTRICTED CARRY-FORWARD; P3 is ACTIVE. Do not interpret phase progression as closure of individual security, provider, device, legal or release gates.

## 12. Owner's UI-first and external-provider boundary

The current execution priority is the visible application foundation. Preserve backend code and local/synthetic tests, but do not connect or activate external services merely because they exist. Do not create or modify Railway/Neon environments, secrets, Cloudflare settings or the Owner's existing email-receiving setup. Keep payment, email-sending, push and media providers dormant until their actual phase and approvals. Record deferred integrations with owner, dependency, target phase and release gate.


## 13. Current phase status amendment — 2026-12-17

The Project Owner explicitly instructed the Project Lead to close P2 and proceed. The Project Lead has recorded `docs/phase2/P2_EXIT_DECISION_2026-12-17.md` on the coordinated P2 branch. **P2 is CLOSED FOR PHASE PROGRESSION WITH RESTRICTED CARRY-FORWARD; P3 — Identity, Social and Content Creation — is ACTIVE.** This supersedes the historical P2 ACTIVE/HOLD and P3 NOT ACTIVE statements in earlier sections of this document. P3 implementation must observe every carry-forward restriction in the decision record and the P3 readiness assessment. This transition does not grant production deployment, provider activation, live financial activity or release readiness.

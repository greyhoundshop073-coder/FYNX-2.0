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
5. [Compliance and Platform Rules](docs/FYNX_COMPLIANCE_AND_PLATFORM_RULES.md)
6. [Security, Privacy and AI Rules](docs/FYNX_SECURITY_PRIVACY_AI_RULES.md)
7. [FYNX 2.0 Master Specification](docs/FYNX_2.0_MASTER_SPECIFICATION.md)
8. [Decision Log](docs/FYNX_DECISION_LOG.md)
9. [Roadmap](docs/FYNX_ROADMAP.md)
10. [UI, Navigation and Interaction Rules](docs/FYNX_UI_NAVIGATION_INTERACTION_RULES.md)

Also read the exact feature register, screen/navigation specification, design system, architecture decision, research, authorization, old-repository audit and adoption-register documents relevant to your assigned task. Do not assume the ten documents above replace task-specific reading.

### Current approved-work boundary

- DEC-025 authorized an isolated Phase 0 technical proof of concept only, under the exact limits in `docs/research/FYNX_PHASE0_POC_AUTHORIZATION.md`; it remains historical and does not itself authorize implementation.
- DEC-040 closed Phase 0 with a bounded GO. DEC-042 approved the Phase 1 product/visual blueprint with recorded carry-forward gaps. DEC-043 approved the Phase 1 architecture baseline with explicit residual engineering gates.
- DEC-044 records the Project Owner's explicit authorization on 2026-12-10 for **Phase 2 — Core Platform Foundation**. Phase 1 is CLOSED — ACCEPTED WITH CARRY-FORWARD GATES; Phase 2 is ACTIVE — OWNER AUTHORIZED.
- Phase 2 work is limited to the work packages and acceptance criteria in `docs/phase2/FYNX_PHASE2_CORE_PLATFORM_FOUNDATION_EXECUTION_PLAN.md`, on the `appjet` integration branch and explicitly owned feature branches. This authorization does not permit merging to `main`.
- DEC-044 does not authorize production deployment, paid/cloud provisioning outside an approved budget, production credentials, real customer data, live payments, wallet funding/withdrawal/transfer, custody/escrow, seller payouts, or any legal/provider/store exception. DEC-020 and the current compliance register remain controlling.
- Do not treat an experimental POC or the selected architecture baseline as proof that Phase 2 acceptance gates have passed.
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

You are working on FYNX 2.0. Do not research, plan, edit, code, review or run implementation commands yet. First open the current GitHub repository and read [FYNX READ FIRST — Mandatory Chat and Contributor Startup Protocol](https://github.com/greyhoundshop073-coder/FYNX-2.0/blob/appjet/FYNX_READ_FIRST.md), root `AGENTS.md`, and every governing and task-specific document it requires. Read the current contents in full; do not rely on chat summaries or memory. Inspect the current branch and HEAD, then post the completed FYNX STARTUP CHECK declaration. If any required document is inaccessible, stop and report the exact blocker. Only after completing this gate may you begin the assigned work. Follow the approved task boundary and coordinate shared contracts through the Project Lead.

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

A phase is not DONE because a document or code change was pushed. Mandatory tasks, acceptance criteria, evidence, exact-commit tests, defects and dependencies must be reviewed. Failed, skipped, missing, pending or untested mandatory checks prevent phase completion. The Project Lead reviews and recommends a gate; the Project Owner approves the transition.

If a later phase reveals a requirement missed in an earlier phase, record the original phase/task and formally reopen it. Do not hide an earlier-phase omission inside a later work item.

**Current approved baseline (DEC-029 lifecycle rules; phase state per DEC-040):** The Phase 0–12 lifecycle and phase/task reporting rules are approved. **Phase 0: CLOSED** (DEC-040). **Phase 1: ACTIVE** — Product Blueprint and Architecture Lock. **Phase 2: NOT AUTHORIZED.** DEC-025 remains on record as the historical Phase 0 technical POC authorization only; it does not authorize Phase 1 exit, Phase 2 commencement or production implementation. Only the Project Owner may approve a phase transition after the Project Lead's evidence review.

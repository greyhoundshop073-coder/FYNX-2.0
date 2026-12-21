# FYNX 2.0 — Mandatory contributor instructions

This repository is governed by the following documents. These instructions apply to every coding agent, assistant, chat, human contributor and workstream.

## First and mandatory reading

The first document every FYNX contributor must open and read in full is [`FYNX_READ_FIRST.md`](FYNX_READ_FIRST.md). It defines the stop-before-work gate, the required governing-document reading list, the startup declaration and the Project Lead's enforcement responsibilities. Do not begin any task before completing it.

## Stop-before-work rule

Before investigating, planning, editing, coding, reviewing or running a task, read the current full text of:

1. `FYNX_READ_FIRST.md` (first; read in full)
2. `docs/FYNX_MULTI_CHAT_COLLABORATION_RULES.md`
3. `docs/FYNX_ENGINEERING_AND_DELIVERY_RULES.md`
4. `docs/FYNX_PROFESSIONAL_ENGINEERING_STANDARD.md`
5. `docs/FYNX_PHASE_READINESS_AND_COMPLETENESS_STANDARD.md`
6. `docs/FYNX_VISUAL_REFERENCE_AUTHORITY_AND_ACCEPTANCE.md`
7. `docs/FYNX_COMPLIANCE_AND_PLATFORM_RULES.md`
8. `docs/FYNX_SECURITY_PRIVACY_AI_RULES.md`
9. `docs/FYNX_2.0_MASTER_SPECIFICATION.md`
10. `docs/FYNX_DECISION_LOG.md`
11. The exact feature, UX, navigation, architecture, research and authorization documents relevant to the assigned task.

Read from the current repository branch, not stale chat summaries. If a required document cannot be accessed, stop the affected work and report the exact blocker. Do not claim compliance without reading.

## Required opening record

At the start of each substantial task, state in the work log/PR/handoff:
- governing documents read (with branch/ref);
- current branch and HEAD commit;
- assigned task, owner and file/module boundaries;
- applicable decision IDs and acceptance criteria;
- dependencies, conflicts and blockers.

Re-read relevant governing documents when resuming after a break or when they change. Follow the stricter applicable rule where requirements overlap; escalate genuine conflicts to the Project Lead. Never silently waive a rule.

## Non-negotiable conduct

- The Project Lead / Control Tower owns canonical scope, shared contracts, integration and acceptance.
- No chat edits another workstream's files or changes shared contracts without coordination.
- Work only within current Owner-approved decisions. DEC-025 is historical Phase 0 POC authorization; DEC-044 authorizes Phase 2 Core Platform Foundation within its execution plan, and DEC-045 requires reuse-first infrastructure with no duplicate/new paid resources without explicit Owner approval.
- Old FYNX repository is read-only reference material.
- Trace features end to end; no fake or disconnected controls.
- Apply security, privacy, compliance, accessibility, reliability, compatibility and test requirements from the governing documents.
- Do not weaken tests or checks to manufacture green status.
- Report evidence honestly. A commit or passing build alone is not feature completion.
- Do not merge, provision paid infrastructure, use real customer data or perform live financial operations without the required explicit authorization.

If a task instruction conflicts with these rules, law, platform policy, provider terms or security requirements, stop the affected action and escalate rather than bypassing the gate.


## Phase and task reporting is mandatory

Before work, identify the current Project Lead-declared phase and task from `docs/FYNX_ROADMAP.md` and the coordination ledger. Put `FYNX PHASE <n> | FYNX-P<n>-<task> / <existing task ID> | <STATUS>` at the top of every meaningful progress comment, work-log entry and handoff. Include the same phase/task in PR titles/descriptions, commit subjects, workflow run names and dashboard evidence. Preserve existing task IDs.

Do not advance phases independently. No phase is complete until all mandatory tasks and acceptance evidence are reviewed and required checks pass on exact commits. Apply any prior written Project Owner authorization and its explicit conditions; DEC-048 permits conditional P3 activation by the Project Lead only after exact integrated P2 closeout is evidenced and recorded. Failed, skipped, missing, pending or untested mandatory checks are not passes. If a later phase exposes an earlier omission, formally reopen the original phase/task.

The DEC-029 Phase 0–12 lifecycle and phase/task reporting rules are approved. **Phase 0: CLOSED** (DEC-040). **Phase 1: CLOSED — ACCEPTED WITH CARRY-FORWARD GATES** (DEC-042–DEC-044). **Phase 2: CLOSED FOR PHASE PROGRESSION — RESTRICTED CARRY-FORWARD** under `docs/phase2/P2_EXIT_DECISION_2026-12-17.md`. **Phase 3: ACTIVE** from 2026-12-17 under DEC-048 and the recorded P2 exit decision. This is phase sequencing authority only; security, privacy, legal, provider, device, accessibility and production/release restrictions remain binding. P3 implementation must not enable any capability whose carry-forward gate remains open. Work only within explicit task/file ownership. Reuse existing infrastructure first; no duplicate provider, new paid resource, destructive migration, live money movement or merge to `main` without the separate approval required for that action.

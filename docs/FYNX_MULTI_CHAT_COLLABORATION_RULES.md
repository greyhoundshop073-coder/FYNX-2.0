# FYNX 2.0 — Multi-Chat Collaboration and Workstream Rules

Status: Governing rules for every ChatGPT conversation, agent or contributor working on FYNX 2.0.
Applies to planning, research, design, implementation, testing, release and operations.

## 1. One project, one source of truth
- The GitHub repository `greyhoundshop073-coder/FYNX-2.0` on `main` is the shared project record. The old `greyhoundshop073-coder/FYNX` repository remains reference-only and must not be changed.
- The canonical master specification, feature register, navigation map, architecture decisions, decision log, roadmap, compliance register and these collaboration rules govern all chats.
- Chat history is not the source of truth. A decision, requirement, discovery or completed task that matters must be written into the appropriate repository document or code and committed.
- No chat may silently create a competing plan, duplicate feature, alternative master document or conflicting implementation.
- If a chat discovers a conflict, it must stop the affected work, identify the exact conflicting records and ask the Project Lead chat to reconcile them. Do not guess which instruction wins.

## 2. Old FYNX experience must be carried forward intelligently
Every FYNX 2.0 chat and every substantial feature assignment must consult the old-project evidence before proposing or implementing a replacement. The old app contains lessons, working patterns, user journeys and implementation experience that must not be lost merely because FYNX 2.0 is a fresh start.

Required process for each relevant feature:
1. Read `docs/FYNX_OLD_REPOSITORY_AUDIT.md` and `docs/FYNX_OLD_RULES_ADOPTION_REGISTER.md`, then inspect the exact old source, tests, API, data model or screenshots when the audit points to relevant implementation details.
2. Record what the old app actually did, separating verified source behavior, test/verifier claims, runtime-proven behavior, documented intent and unverified assumptions. Never describe source presence as proof of production readiness.
3. Classify each relevant old capability or lesson as **ADOPT**, **ADAPT**, **REJECT** or **INVESTIGATE** for FYNX 2.0, with reasons and evidence. ADOPT means retain a proven requirement/pattern; ADAPT means preserve the valuable experience while redesigning its implementation for FYNX 2.0; REJECT means explain why it conflicts with current scope, safety, usability or architecture; INVESTIGATE means evidence is insufficient.
4. Preserve valuable user outcomes, edge cases, business rules, security controls, workflows and operational lessons. Do not blindly copy old UI, styling, architecture, providers, dependencies, code or incomplete components.
5. Compare old and proposed journeys so users do not lose useful capabilities or familiar task outcomes accidentally. Identify intentional changes and any capability that is deferred or excluded, with rationale and release target.
6. Update the feature register/master specification or relevant design/architecture/security document when the finding changes FYNX 2.0 scope or requirements. Add significant durable discoveries to the decision log/research notes. Do not create a parallel old-feature catalogue.
7. If old behavior cannot be inspected or its correctness is uncertain, preserve it as an open investigation rather than inventing details or silently dropping it.

This review is mandatory across sessions and specialist chats, not a one-time migration step. The old repository remains read-only reference material; do not modify it.

## 3. Every chat must use focused, high-effort working practice

### Planning and foundation phase — use 3 chats
1. **Chat 1: Project Lead / Control Tower (this primary project chat).** Owns the master plan, priorities, decisions, task assignments, cross-chat dependencies, integration, user updates and final acceptance. It alone coordinates shared scope and decides when work is ready to split or merge.
2. **Chat 2: Product, UX and Design.** Owns research and proposals for user journeys, feature completeness, navigation, screen maps, interaction patterns, design system, accessibility and visual acceptance criteria. It does not independently change canonical scope or overwrite the master specification.
3. **Chat 3: Architecture, Security and Compliance.** Owns technical comparisons/POCs, backend and data contracts, security/privacy threat analysis, provider/platform/legal applicability research, architecture options and technical risk findings. It does not select a legally consequential market/payment model on the user's behalf.

Only the Project Lead closes Phase 0 and approves the baseline. Product and architecture findings are proposals until reconciled and recorded.

### Implementation and release phase — use 6 chats total
Keep Chat 1 as Project Lead / Control Tower and activate five specialist chats only when their dependencies and interfaces are stable:
4. **Mobile App and Design System:** mobile shell, navigation, reusable components, responsive screens, accessibility and client-side journeys.
5. **Backend, Data and Infrastructure:** APIs, authorization, database, storage, jobs, realtime, observability and deployment infrastructure.
6. **Social, Messaging and Marketplace:** social graph/content, chat, media journeys, product catalogue, seller/buyer journeys and connected commerce capabilities.
7. **AI and Integrations:** assistant, AI Studio, tool registry, model/provider integrations, voice, permissions, metering and safety.
8. **QA, Security, Compliance and Release:** independent test strategy, regression, device/build verification, threat/privacy review, store/provider gates, release evidence and operational readiness.

The six-chat execution structure is a maximum, not a requirement to keep every chat active. Do not open all specialist chats prematurely. A specialist may cover more than one related domain if work volume is small. The Project Lead may split a specialist only when parallel work can proceed without overlapping ownership.

- At the start of a substantial task, use ChatGPT Think mode when it is available to the user. If it is not available, still work carefully and systematically; do not pretend the mode was enabled.
- Read this collaboration rule and the relevant current repository documents before doing work. Do not rely on a copied old chat summary if the current repository has changed.
- Treat the assigned task as work to finish, not merely discuss. Investigate, make routine technical decisions, execute the agreed scope, verify it and provide evidence.
- Do not stop at a plan, mockup, button shell, partial screen, isolated API or untested code when the assignment requires a complete feature.
- Do not silently narrow the task, skip difficult connected paths, or leave unfinished work scattered across unrelated commits.
- If blocked by a real dependency, permission, unavailable tool or user decision, finish all independent work that can safely be completed, document the blocker precisely and hand over a clean, usable state.
- Do not claim work, tests, builds, screenshots, deployments or approvals that have not actually happened.

ChatGPT mode is selected by the user in the product interface; these project rules cannot force a particular model mode. The required working standard applies regardless of mode.

## 4. Assignment contract — no work starts without a clear boundary
Every task sent to a specialist chat must state:
1. Task ID and title.
2. Desired user outcome and reason.
3. Exact scope and explicit out-of-scope items.
4. Canonical specification/feature IDs and decisions to follow.
5. Files, modules, screens, APIs or components the chat owns.
6. Dependencies and interfaces it must not change unilaterally.
7. Required connected journeys and failure/abuse/accessibility cases.
8. Acceptance criteria and required tests/evidence.
9. Branch/commit/PR or documentation handoff expectation.
10. Definition of complete and any release gate.

The Project Lead assigns one owner per task and one owner per file/module during a work batch. Two chats must not edit the same file or implementation surface simultaneously unless the Project Lead explicitly coordinates a shared change.

## 5. Ownership, boundaries and no scattered work
- Each specialist owns its assigned work from investigation through implementation, tests, documentation and handoff.
- Complete a coherent vertical slice wherever possible: UI → client state → API/realtime → server authorization → database/provider → updated UI → failure recovery → tests.
- Do not split a single user journey across chats unless the contracts are explicitly defined and the Project Lead tracks the integration.
- Shared contracts (API schemas, event names, data ownership, navigation routes, design tokens, permissions) must be agreed and recorded before parallel implementation.
- Do not create duplicate components, endpoints, tables, design systems, feature flags or documentation for the same responsibility.
- Keep commits focused on one coherent task. Avoid a stream of tiny commits for fragments that could be delivered as one safe, reviewable batch. Do not combine unrelated risky changes into one giant commit.
- A specialist must not change another specialist's owned files, public contracts or decisions without first coordinating through the Project Lead.
- Never leave half-integrated branches, undocumented local changes or ambiguous ownership. A handoff must say exactly what is complete, what remains and how to verify it.

## 6. Immediate rule-following and escalation
Whenever a chat receives a FYNX task, it must immediately:
1. Identify itself as the assigned workstream and confirm the task boundary.
2. Read the governing project rules and relevant current source-of-truth documents.
3. Check current branch/HEAD and existing implementation before editing.
4. Record newly discovered requirements, conflicts, dependencies and risks.
5. Follow the engineering, security, UI and compliance rules applicable to the task.
6. Begin the actual work without asking the user to repeat information already in the repository.
7. Escalate only genuine product/business/legal decisions, missing permissions or blocking dependencies.

If any instruction conflicts with safety, law, platform policy, provider terms or security rules, stop the affected action, explain the conflict and propose a compliant route. A task deadline never authorizes bypassing a required gate.

## 7. Shared handoff protocol
A specialist chat must provide a handoff in this exact structure:

- **Task ID / workstream**
- **Status:** GREEN / YELLOW / RED / BLOCKED
- **What was delivered:** exact features, files and user journeys
- **Repository evidence:** branch, commit SHA, PR or document link
- **Verification:** exact commands/checks, results, workflow run links, device/build/runtime evidence
- **Known defects or gaps:** explicit list; write “None found in tested scope” only when supported
- **Dependencies/contracts changed:** exact details and compatibility notes
- **Decisions needed:** only genuine user/Project Lead decisions
- **Next safe action:** one concrete next step

A chat must not call work GREEN merely because it pushed a commit or a build passed. Use the project's completion states: GREEN means the complete assigned scope and required evidence pass; YELLOW means partially complete or incompletely verified; RED means broken or incorrect; BLOCKED means a named external dependency prevents safe continuation.

## 8. Integration and merge gate
The Project Lead:
- checks the handoff against the assignment and canonical feature register;
- fetches and reviews the actual diff and exact commit;
- checks ownership boundaries, duplicate work, API/data/navigation/design contract compatibility;
- runs or verifies required CI and regression checks;
- checks relevant compliance and security gates;
- resolves integration defects before accepting the work;
- updates the master specification, feature register, roadmap and decision log where required;
- marks the task status and assigns the next dependency-ready task.

A specialist's report is not proof by itself. The repository, tests, workflow results and runtime evidence are authoritative.

## 9. Work queue and continuity
Maintain a single prioritized work queue in the Project Lead chat and repository. Each task has one status: BACKLOG, READY, IN PROGRESS, BLOCKED, REVIEW, DONE or DEFERRED.
- READY tasks have complete scope, owner, dependencies and acceptance criteria.
- IN PROGRESS tasks have one accountable owner.
- BLOCKED tasks name the exact blocker and independent work that can continue.
- REVIEW tasks have a complete handoff and are awaiting integration/acceptance.
- DONE tasks have accepted evidence and repository updates.
- DEFERRED tasks retain rationale and a revisit trigger; they are not silently forgotten.
At the end of a session, the Project Lead records current HEAD, completed tasks, active owners, blockers and the next dependency-ready tasks in the repository or canonical work queue. New chats must read this record before continuing.

## 10. User communication and sharing work
- The Project Lead tells the user when a task is ready to be shared with another chat, why it is ready, which chat to open, and provides the complete copy-and-paste assignment.
- Do not ask the user to distribute work before interfaces and ownership are ready.
- The user should not need to manually explain project history to each chat. Give each new chat a self-contained assignment with links to the governing repository documents.
- Report meaningful milestones, blockers and decisions; do not flood the user with routine internal chatter.
- Ask the user only for decisions that materially affect product direction, legal/business commitments, money movement, launch markets or other matters that cannot safely be inferred.
- The Project Lead remains accountable for ensuring that all chat outputs become one coherent FYNX product, not disconnected pieces.

## 11. Copy-and-paste opening instruction for every new FYNX chat

You are a specialist working on FYNX 2.0. Your assigned task is the only scope you own; do not create a competing project plan or modify another workstream's files/contracts without coordination. Before work, read:
- https://github.com/greyhoundshop073-coder/FYNX-2.0/blob/main/docs/FYNX_MULTI_CHAT_COLLABORATION_RULES.md
- https://github.com/greyhoundshop073-coder/FYNX-2.0/blob/main/docs/FYNX_ENGINEERING_AND_DELIVERY_RULES.md
- https://github.com/greyhoundshop073-coder/FYNX-2.0/blob/main/docs/FYNX_2.0_MASTER_SPECIFICATION.md
- the relevant feature, design, architecture, security and compliance documents named in your assignment.

Use Think mode when available. Investigate the current repository state; do not rely on stale chat history. Finish the complete assigned scope end to end, including related journeys, backend/data/security behavior, failure states, tests and evidence. Do not leave fake controls, disconnected code, undocumented gaps or scattered partial work. Respect file ownership and shared contracts. Record decisions and discoveries in the proper canonical documents. Do not claim unverified success. If blocked, finish safe independent work and provide a precise handoff using section 7. The Project Lead / Control Tower chat owns cross-workstream coordination and acceptance.

## 12. Change control
These rules may be improved, but changes must be recorded in the decision log and reviewed by the Project Lead. A chat cannot waive the collaboration, security, compliance or evidence requirements for convenience.


## 13. Numbered phase and task discipline

The canonical delivery sequence is `docs/FYNX_ROADMAP.md`. Each workstream must read the current approved phase and its task assignment before work. The Project Lead declares one active project phase; parallel work is permitted only inside that phase when ownership and shared contracts are clear.

Every meaningful chat update, GitHub PR/issue comment, work-log entry and handoff begins with:

```text
FYNX PHASE <n> | FYNX-P<n>-<task> / <existing task ID> | <STATUS>
```

The same phase/task ID must appear in PR titles and descriptions, commit subjects, workflow run names, dashboard entries, evidence paths and phase-exit reports. Existing task IDs (including TASK-01–TASK-12, POC-PERF-01, PUX-P0-04 and ARCH-001) remain unchanged and are mapped to the phase/task register.

Required task status values: `NOT_STARTED`, `IN_PROGRESS`, `BLOCKED`, `IN_REVIEW`, `DONE`. A task owner may report their task DONE only with exact commit and acceptance evidence; that does not close the phase.

A phase cannot be marked DONE while any mandatory task is blocked, failed, skipped, missing or untested. A green workflow alone does not prove phase completion. The Project Lead reviews the evidence and recommends GO/HOLD/NO-GO; the Project Owner approves the transition. No specialist chat may advance the project independently.

If a later phase reveals a missed requirement belonging to an earlier phase, create a traceable defect/change record and formally reopen the original phase/task. Update the original acceptance criteria and rerun affected tests; do not silently absorb the omission into a later phase.

The cross-phase foundation workflow must be labelled `FYNX GOVERNANCE — ALL PHASES`. Phase-specific GitHub Actions workflows must include their phase number in the visible run name. Dashboard records must include phase, task IDs, exact branch/commit, evidence and status. The Dashboard owner controls the shared manifest; other workstreams send verified updates rather than overwriting other entries.

DEC-029 and the Phase 0–12 roadmap remain part of the project decision history. The current phase authority is:

- **Phase 0 — CLOSED** under DEC-040, with the bounded limitations recorded in the exit register.
- **Phase 1 — CLOSED / ACCEPTED WITH CARRY-FORWARD GATES** under DEC-042–DEC-044.
- **Phase 2 — CLOSED FOR PHASE PROGRESSION WITH RESTRICTED CARRY-FORWARD** under `docs/phase2/P2_EXIT_DECISION_2026-12-17.md`.
- **Phase 3 — ACTIVE** under the Project Lead activation recorded in the same P2 exit decision; all carry-forward gates remain binding.

DEC-025 remains the authority for the historical isolated Phase 0 POC; it does not restrict or replace the later DEC-044 authorization. Every P3 contributor must read `docs/phase3/FYNX_PHASE3_READINESS_ASSESSMENT.md`, the independent completeness review and the assigned P3 task contract, as well as the P2 carry-forward matrix. Phase progression does not authorize a merge to `main`, production customer-data use, unapproved paid provisioning, destructive infrastructure changes, live financial operations or release.

## 14. Branch protection, development branches and pull-request workflow

Status: agreed workflow for the GitHub ruleset **FYNX Protected Integration Branches** (currently created in `disabled` state by the Project Owner; the ruleset targets `main` and `appjet`). This workflow applies immediately as team practice even while the ruleset is disabled.

### 14.1 Protected integration branches

- `main` and `appjet` are protected integration branches. No chat, agent, workstream or contributor may make direct pushes, force-pushes, history rewrites, branch deletions or direct merges to them.
- Every implementation or documentation change must be made on a dedicated development branch created from the latest appropriate integration branch (`appjet` for Phase 2 work unless the Project Lead explicitly assigns another base). Branch names must be descriptive and workstream-scoped, for example `governance/<task>-<summary>`, `backend/<task>-<summary>` or `project-lead/<task>-<summary>`.
- Changes are delivered in coherent, grouped commits through a **draft pull request targeting `appjet`** (or `main` only when the Project Lead assigns `main` as the base). The draft PR title and description must include the phase, task ID(s), exact branch/commit, changed files, verification results and remaining gaps.
- The Project Lead owns integration review and merging. A specialist may not merge, close, overwrite or take over another workstream's PR or branch without explicit coordination. Do not push to another contributor's branch without that owner's agreement.
- Keep one coherent purpose per PR. Do not mix unrelated risky changes, and do not create tiny fragment PRs when a safe grouped change can be reviewed together.

### 14.2 AppJet and ChatGPT operating rules

- **AppJet:** The auto-save mechanism commits to the branch selected in AppJet. Before editing, select the dedicated development branch (never `appjet` or `main` for direct implementation) so automatic GitHub saving does not bypass the protected-branch workflow. Do not use `sync_repository` or local pushes to write to `main` or `appjet`. If a task must change an integration branch, deliver it through a development branch and draft PR for Project Lead review.
- **ChatGPT and other contributors:** Must be able to create a branch, commit, push and open a draft PR targeting the assigned integration branch without relying on AppJet. Repository write permission and an authenticated GitHub connection are required. If branch creation, push or PR creation is denied, stop and report the exact permission or authentication error; do not work around it by pushing to a protected branch.
- GitHub Actions must run on pull requests targeting `appjet` (and `main`). The current `.github/workflows/fynx-foundation.yml` runs on `pull_request` for both integration branches and uses read-only repository permissions at workflow level, with no PR secrets requirement. Do not introduce `pull_request_target` with write permissions or untrusted PR code execution against protected branches.
- Required CI checks must pass on the exact PR head before a draft PR is marked ready or reviewed for merge. Pushing new commits while a long-running job is active may cancel the in-flight workflow through the workflow concurrency group; wait or re-run after the final push.
- The ruleset itself is owned by the Project Owner/Project Lead. Chats must not enable, disable or edit ruleset rules, required checks, reviewers or bypass actors without explicit authorization.

### 14.3 Pre-activation and ongoing hygiene

- Verify the target branch of every PR before creation; do not open a PR against a workstream branch when `appjet` is required unless explicitly assigned.
- Inspect open PRs for duplicate or conflicting work before starting a branch. Do not modify another workstream's files, PR or branch without coordination.
- Report the exact development branch, PR number, commit SHA, workflow run result and any permission/workflow blocker in the handoff. See `docs/FYNX_BRANCH_PROTECTION_PREPARATION_REPORT.md` for the 2026-12-16 readiness baseline and known blockers.


### 14.4 Recovery when a contributor accidentally saves to an integration branch

- If an editor or agent auto-saves to `appjet` or `main` by mistake, stop further edits immediately and record the exact commit SHA, affected files and reason in the branch-protection preparation report.
- Do not force-push, reset, revert or otherwise rewrite the integration branch as an automatic cleanup. The Project Lead must assess whether a corrective follow-up commit or a separate reviewed PR is safest; preserve unrelated work and history.
- Create a fresh dedicated development branch from the **current** `appjet` HEAD (not from an old workstream branch or an earlier SHA), apply any required corrective documentation/code there, and open a draft PR targeting `appjet`.
- Verify that the new branch is based on the latest integration HEAD and that the PR contains only the intended corrective diff. An empty or stale branch is not evidence that the workflow update was delivered correctly.
- Before resuming AppJet editing, explicitly select the new development branch in its branch selector and verify the selected branch before the next save. ChatGPT must likewise verify its branch and target before every write.

## 15. Current closeout branch discipline — 2026-12-17

The current P2 closeout is consolidated in PR #81 against `appjet`; do not create parallel implementation branches for already integrated work. PR #78's governance changes are copied into the current candidate after review, not merged from its stale/divergent base. PR #75's divergent implementation branch is not merged wholesale; only individually verified unique content may be carried forward. Any final grouped commit must receive a fresh exact-head workflow before review. The Project Lead recorded P2 phase-progression acceptance with restricted carry-forward in `docs/phase2/P2_EXIT_DECISION_2026-12-17.md`; P3 is ACTIVE. P2 carry-forward restrictions remain binding and must be tracked in P3 task acceptance. The Project Owner alone controls ruleset activation and other repository-admin changes.

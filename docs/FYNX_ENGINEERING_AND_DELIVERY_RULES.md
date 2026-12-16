# FYNX 2.0 — Engineering, Delivery and Continuity Rules
Status: Governing project rules. Adapted from the old FYNX repository's AGENTS.md, Reference-to-Implementation Standard, and Reality Audit instructions. The old app's rebuild restriction is intentionally not carried forward: FYNX 2.0 is a fresh-start project, and old code is reference-only until individually approved.

## 1. Professional engineering standard
- `docs/FYNX_PROFESSIONAL_ENGINEERING_STANDARD.md` is the governing technical quality and maintainability baseline for architecture, module boundaries, APIs, data integrity, mobile engineering, tests, CI/CD, reliability, observability, recovery, performance, supply-chain security and release readiness.
- Every task and feature must apply its relevant requirements. The standard's proposed numerical thresholds must be set from evidence, not guessed. Document and approve risk-based exceptions; never bypass legal, privacy, financial-integrity or critical security requirements.

## 2. Product and scope integrity
- Maintain one canonical master specification, feature register, navigation map, decision log and release backlog.
- New discussions add to the existing plan; they never silently replace or erase earlier decisions.
- Record each decision with status (proposed, agreed, rejected, superseded), rationale, affected features and date.
- No implementation begins for a feature until its user purpose, entry point, screen placement, complete journey, dependencies, permissions, data ownership, API/backend behavior, states, acceptance criteria and release target are documented.
- A new feature must be evaluated for overlap with existing features before adding a new screen, service, table, provider or navigation destination.
- Money Planner, budget calendars and personal task management are excluded from initial FYNX 2.0 scope. Wallet is a separate planned financial system and remains in scope.
- Conventional voice/video calls are currently proposed for a later release; AI voice is a separate capability and remains in the AI plan.

## 3. Preserve old FYNX experience without blind copying
For every feature with a predecessor or related behavior in the old FYNX app, consult `docs/FYNX_OLD_REPOSITORY_AUDIT.md` and `docs/FYNX_OLD_RULES_ADOPTION_REGISTER.md` before designing or coding. Inspect relevant old source, tests, contracts and runtime evidence where available. Explicitly classify useful prior behavior as ADOPT, ADAPT, REJECT or INVESTIGATE and record evidence/reasons. Preserve proven user outcomes, workflows, edge cases and security/business rules; do not blindly copy old UI, styling, architecture, providers or unverified code. Compare old and new journeys to prevent accidental loss of valuable capabilities. Mark uncertain behavior for investigation rather than guessing. This is required in every session/workstream where prior FYNX experience is relevant; the old repository remains read-only.

## 4. Mandatory session opening gate — read before any FYNX work
Every chat, agent or contributor must complete the opening gate in `docs/FYNX_MULTI_CHAT_COLLABORATION_RULES.md` section 6 before investigation, planning, editing or implementation. Read the current versions on `main` (or the explicitly assigned branch when working from a branch) of the collaboration rules, this document, the professional engineering standard, compliance register, security/privacy/AI rules, master specification, decision log and the task-relevant feature/design/architecture documents. Read the full relevant documents, not just filenames, summaries or pasted excerpts. Record in the task handoff: documents read, current branch and HEAD, task ownership, applicable decisions, conflicts and any rule that blocks the task. Re-check governing documents when a task spans sessions or a canonical document changes. If access fails, stop affected work and report the exact inaccessible document; do not pretend it was read.

## 5. Investigate before coding
Before each implementation batch:
1. Confirm repository, branch, current HEAD, scope and files owned by the workstream.
2. Read the relevant FYNX 2.0 specifications and decision log.
3. Inspect existing FYNX 2.0 code and approved reusable assets/components before adding replacements.
4. For old FYNX code, inspect implementation, callers, tests, backend and security; source existence is not proof of working behavior.
5. Trace the complete journey and identify root causes/dependencies.
6. Define visual, functional, security and regression acceptance criteria.
7. Group related work into coherent batches; do not bundle unrelated risky changes to make a larger push.

## 6. End-to-end feature completion
Every feature is traced:
USER INTENT → ENTRY POINT → VISIBLE CONTROL → CLIENT STATE → AUTHENTICATED API/REALTIME → SERVER AUTHORIZATION → DATABASE/STORAGE/PROVIDER → RESPONSE → UPDATED UI → COMPLETION → BACK/RETURN STATE.

A feature is not complete if any link is missing, fake, unreachable, stale, local-only when server state is required, or incorrect. Every visible control must do what its label promises. Never fabricate users, posts, messages, products, transactions, uploads, statistics, delivery, or success states.


## 7. Feature-complete implementation rule — no isolated controls
A visible control is the entry point to a capability, not the capability itself. Never ship a button, icon, menu item, badge, counter, tab, filter or screen as a disconnected visual shell. Before implementation, investigate and specify the complete capability and the related functions a user reasonably expects to work with it.

For every feature/control, complete this checklist:
1. **User outcome:** What is the user trying to accomplish? What makes the action understandable, discoverable and easy?
2. **Research and learning:** Inspect authoritative platform guidance and mature products that solve the same user problem. Compare interaction patterns, accessibility, edge cases and failure handling. Record sources, observations and what FYNX will adopt, adapt or reject. Do not copy branding or assume a competitor's implementation is correct.
3. **Capability family:** Identify the directly related functions that make the feature useful, including creation/activation, state changes, undo/reversal where appropriate, counts/status, detail/history, notifications, privacy, permissions, moderation, reporting, settings, empty/loading/error/offline states and accessibility. Include only functions relevant to that capability; do not add unrelated scope.
4. **Placement and interaction:** Decide where it belongs, how users discover it, hierarchy/priority, labels/icons, touch target, confirmation, feedback, disabled/loading states, keyboard/screen-reader behavior and how it behaves on compact and expanded screens.
5. **End-to-end contract:** Define client state, API/realtime events, server validation and authorization, database ownership/constraints, idempotency/concurrency, notifications/analytics and external provider/storage dependencies.
6. **Lifecycle and edge cases:** Cover first use, repeat use, rapid taps, duplicate requests, undo, deleted/blocked/private accounts, changed permissions, stale data, network loss/reconnect, concurrent changes, abuse, rate limits and service failure as applicable.
7. **Verification:** Add unit, integration, API/DB, UI and end-to-end regression tests appropriate to risk. Verify accessibility and visual placement. Test the real user journey on representative devices. Capture runtime evidence from the exact commit.
8. **Completion gate:** Do not mark GREEN or move on while a directly related required path is missing, broken, misleading or unverified. Record any consciously deferred adjacent capability with its reason, dependency and release target.

### Example: Like/reaction capability (illustrative checklist, not a request to implement only a like button)
A like control is not complete merely because it changes color. Investigate and design: toggle/undo behavior; authenticated ownership; server persistence; duplicate-tap/idempotency and concurrency; accurate count and state on feed/detail/profile; optimistic UI rollback on failure; pagination/cache/reconnect consistency; private/deleted/blocked content rules; notification preferences and deduplication; abuse/rate limits; accessibility label/state; touch target; and tests for all relevant paths. Determine whether FYNX needs a reaction set beyond Like through product research and a recorded decision. Do not assume every social app needs the same behavior.

### Research quality and responsibility
- Research the specific problem before choosing an interaction pattern; use platform documentation for platform behavior and credible product UX research for usability patterns, plus hands-on comparison of relevant mature apps where available.
- Distinguish observed behavior, published guidance, inference and FYNX decisions. Cite and date material research in the project research notes.
- Research informs the decision; it does not override FYNX's agreed product scope, security rules or user needs.
- The project lead/implementer is responsible for proactively discovering dependencies, making routine engineering decisions, maintaining the plan and reporting concise evidence. Ask the user only for genuine product/business choices or approvals that cannot responsibly be inferred; do not transfer engineering investigation to the user.
- Before pushing, run the relevant checks locally/CI and inspect likely failure causes. A push is not a test strategy. If a defect is found, report it honestly, stop dependent work, diagnose and correct it; never conceal or dismiss it.

## 8. Before and after every push
Before push: inspect current branch/HEAD, implementation and callers, UI entry/destination, client/backend/data path, workflows/tests/verifiers, root cause, scope and diff.
After push: inspect exact commit/diff; confirm only intended files changed; re-trace the journey; inspect Android/iOS/backend CI relevant to the change; run regressions; install and test the exact build where possible; test real devices for camera, media, push and realtime behavior.
If any relevant check is RED, stop the sequence, investigate the actual failure and fix it before moving on. A successful push or green compile is not a GREEN feature.

## 9. Completion states and evidence
- GREEN: implementation, correct placement, full journey, required backend/storage integration, relevant tests/builds and applicable real-device evidence pass.
- YELLOW: exists but incomplete or not fully verified.
- RED: visible but broken, disconnected, misleading or functionally incorrect.
- MISSING: capability does not exist.
Report code review, build, automated tests, runtime behavior, visual match, regressions and remaining issues separately. Never claim all works if only a build ran. Never mark a verifier green by weakening/deleting a meaningful test or adding marker-only code.

## 10. Visual/reference implementation
When a screenshot/reference is supplied:
- inspect the full-resolution reference and current screen/parent/navigation/components;
- measure viewport, safe areas, region bounds, margins, gaps, alignment, typography, radii, icon sizes and fixed/scrollable behavior;
- label estimates as estimates;
- map the whole parent-child layout before coding;
- define visual and functional acceptance criteria first;
- implement the complete composition, not isolated padding guesses;
- capture a fresh runtime screenshot from the exact commit and compare it with the reference;
- test controls, states, adjacent journeys and regressions.
A generated mockup or old screenshot is not proof of runtime implementation.

## 11. Navigation and interaction
For every route verify ENTRY → DESTINATION → USE → BACK/SYSTEM BACK/GESTURE BACK → EXACT PREVIOUS DESTINATION with state preserved. No unexpected Home jumps, loops, dead ends, duplicate routes, lost drafts or unexplained reloads. Navigation is part of the feature, not polish.

## 12. Compliance and external-platform gate
- `docs/FYNX_COMPLIANCE_AND_PLATFORM_RULES.md` is a governing project document. Every feature specification and implementation batch must identify applicable laws, storefront rules, provider contracts, API/SDK terms, data obligations and required evidence.
- Do not add a provider, SDK, API scope, monetization path, content category or country without the required due diligence and policy review.
- Classify every monetized SKU and transaction by platform, storefront and physical/digital nature before implementing payment routing.
- Account deletion, privacy rights, consent, age/region eligibility, UGC moderation, IP complaints, user support and incident response must be implemented as real end-to-end capabilities.
- Regulated financial activity, live custody/escrow, wallet funding/withdrawals and seller payouts remain disabled until applicable legal review and written provider approval are recorded.
- A feature cannot be marked GREEN if a relevant legal, store, provider, privacy, safety or operational gate is unknown, failed or unowned. Record any permitted launch limitation explicitly.
- Re-check living policies before store submissions and material provider/model/SDK/country changes; update the register and decision log with evidence.

## 13. Multi-chat collaboration and ownership
- `docs/FYNX_MULTI_CHAT_COLLABORATION_RULES.md` governs every ChatGPT chat/workstream working on FYNX 2.0.
- Use one Project Lead / Control Tower chat as the sole coordinator and canonical decision integrator. Use three chats during Phase 0 (Project Lead, Product/UX, Architecture/Security/Compliance); expand to six total during implementation only when interfaces and dependencies are stable.
- Every specialist receives a written task contract, one accountable owner, explicit file/module boundaries, dependencies, acceptance criteria and evidence requirements before starting.
- No parallel editing of the same files or unilateral changes to shared contracts. Record durable discoveries and decisions in the repository, not only in chat history.
- Specialists finish their assigned scope end to end, provide the required handoff, and never leave undocumented partial work. The Project Lead reviews diffs, verifies evidence, integrates changes and updates canonical planning records.
- Use Think mode when available for substantial work; the project rules apply regardless of mode and do not claim to control the ChatGPT mode selector.

## 14. Security and collaboration
- Backend is authoritative for identity, ownership, privacy, permissions, money and other consequential state.
- No API/provider secrets in mobile binaries or client code.
- Never bypass authorization, webhook verification, payment protection, ownership or privacy for testing convenience.
- Preserve approved decisions and known-good behavior; change them only with evidence and a recorded decision.
- Do not merge protected branches or make destructive infrastructure changes without explicit authorization.
- Keep commit history focused and reports evidence-based.

## 15. Branch protection and pull-request delivery workflow

`docs/FYNX_MULTI_CHAT_COLLABORATION_RULES.md` section 14 is the governing branch workflow for the GitHub ruleset **FYNX Protected Integration Branches** (currently disabled, targeting `main` and `appjet`).

- `main` and `appjet` are integration branches only. Never direct-push, force-push, delete or directly merge to them.
- Start every change on a dedicated development branch from the latest approved base branch (`appjet` for Phase 2 unless the Project Lead assigns otherwise). Use a workstream-prefixed branch name and keep commits grouped by coherent task.
- Deliver changes through draft pull requests targeting `appjet` (or `main` only when assigned). PR descriptions must state phase/task ID, exact branch/commit, changed files, checks run and remaining limitations.
- Do not edit, overwrite, merge or close another workstream's PR or branch without coordination. The Project Lead reviews and merges PRs.
- Before pushing, confirm the current branch and run relevant checks locally/CI. After pushing, inspect the exact-head PR workflow result (`.github/workflows/fynx-foundation.yml` triggers on `pull_request` to `main` and `appjet`). Do not call work verified if required checks are pending, cancelled or failed.
- AppJet auto-saves to the branch selected in its branch selector. Select a dedicated development branch before editing; never select `main` or `appjet` for direct implementation or use repository sync to bypass PR review.
- ChatGPT and other contributors need repository write access plus GitHub authentication to create branches, push and open draft PRs independently. Missing authentication, repository write permission, SSO approval or pull-request permission is a blocker to report, not a reason to push directly to a protected branch.
- Do not enable, disable or alter the ruleset or its required checks without explicit Project Owner/Project Lead authorization. No deploy or production change is part of branch-protection preparation.

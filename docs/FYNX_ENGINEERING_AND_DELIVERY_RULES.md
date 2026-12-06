# FYNX 2.0 — Engineering, Delivery and Continuity Rules
Status: Governing project rules. Adapted from the old FYNX repository's AGENTS.md, Reference-to-Implementation Standard, and Reality Audit instructions. The old app's rebuild restriction is intentionally not carried forward: FYNX 2.0 is a fresh-start project, and old code is reference-only until individually approved.

## 1. Product and scope integrity
- Maintain one canonical master specification, feature register, navigation map, decision log and release backlog.
- New discussions add to the existing plan; they never silently replace or erase earlier decisions.
- Record each decision with status (proposed, agreed, rejected, superseded), rationale, affected features and date.
- No implementation begins for a feature until its user purpose, entry point, screen placement, complete journey, dependencies, permissions, data ownership, API/backend behavior, states, acceptance criteria and release target are documented.
- A new feature must be evaluated for overlap with existing features before adding a new screen, service, table, provider or navigation destination.
- Money Planner, budget calendars and personal task management are excluded from initial FYNX 2.0 scope. Wallet is a separate planned financial system and remains in scope.
- Conventional voice/video calls are currently proposed for a later release; AI voice is a separate capability and remains in the AI plan.

## 2. Investigate before coding
Before each implementation batch:
1. Confirm repository, branch, current HEAD, scope and files owned by the workstream.
2. Read the relevant FYNX 2.0 specifications and decision log.
3. Inspect existing FYNX 2.0 code and approved reusable assets/components before adding replacements.
4. For old FYNX code, inspect implementation, callers, tests, backend and security; source existence is not proof of working behavior.
5. Trace the complete journey and identify root causes/dependencies.
6. Define visual, functional, security and regression acceptance criteria.
7. Group related work into coherent batches; do not bundle unrelated risky changes to make a larger push.

## 3. End-to-end feature completion
Every feature is traced:
USER INTENT → ENTRY POINT → VISIBLE CONTROL → CLIENT STATE → AUTHENTICATED API/REALTIME → SERVER AUTHORIZATION → DATABASE/STORAGE/PROVIDER → RESPONSE → UPDATED UI → COMPLETION → BACK/RETURN STATE.

A feature is not complete if any link is missing, fake, unreachable, stale, local-only when server state is required, or incorrect. Every visible control must do what its label promises. Never fabricate users, posts, messages, products, transactions, uploads, statistics, delivery, or success states.

## 4. Before and after every push
Before push: inspect current branch/HEAD, implementation and callers, UI entry/destination, client/backend/data path, workflows/tests/verifiers, root cause, scope and diff.
After push: inspect exact commit/diff; confirm only intended files changed; re-trace the journey; inspect Android/iOS/backend CI relevant to the change; run regressions; install and test the exact build where possible; test real devices for camera, media, push and realtime behavior.
If any relevant check is RED, stop the sequence, investigate the actual failure and fix it before moving on. A successful push or green compile is not a GREEN feature.

## 5. Completion states and evidence
- GREEN: implementation, correct placement, full journey, required backend/storage integration, relevant tests/builds and applicable real-device evidence pass.
- YELLOW: exists but incomplete or not fully verified.
- RED: visible but broken, disconnected, misleading or functionally incorrect.
- MISSING: capability does not exist.
Report code review, build, automated tests, runtime behavior, visual match, regressions and remaining issues separately. Never claim all works if only a build ran. Never mark a verifier green by weakening/deleting a meaningful test or adding marker-only code.

## 6. Visual/reference implementation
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

## 7. Navigation and interaction
For every route verify ENTRY → DESTINATION → USE → BACK/SYSTEM BACK/GESTURE BACK → EXACT PREVIOUS DESTINATION with state preserved. No unexpected Home jumps, loops, dead ends, duplicate routes, lost drafts or unexplained reloads. Navigation is part of the feature, not polish.

## 8. Security and collaboration
- Backend is authoritative for identity, ownership, privacy, permissions, money and other consequential state.
- No API/provider secrets in mobile binaries or client code.
- Never bypass authorization, webhook verification, payment protection, ownership or privacy for testing convenience.
- Preserve approved decisions and known-good behavior; change them only with evidence and a recorded decision.
- Do not merge protected branches or make destructive infrastructure changes without explicit authorization.
- Keep commit history focused and reports evidence-based.

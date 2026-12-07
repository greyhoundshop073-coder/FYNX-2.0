# FYNX 2.0 — Multi-Chat Engineering Coordination Rules

**Status:** Active coordination protocol for all FYNX 2.0 engineering chats and contributors.

## Mandatory first step before work

Every chat/contributor must read this document and inspect the latest repository state before proposing or editing implementation.

1. Read all four active workstream PRs and their latest comments/status:
   - Product/UX: PR #1
   - Architecture, Security and Compliance: PR #2
   - Cross-workstream reconciliation: PR #3
   - Technical POC: PR #4
2. Inspect the latest commit on the intended branch and any commits pushed since the previous session.
3. Inspect changed files and open PRs for overlapping work. Search the repository for an existing implementation, test, decision or document before creating another.
4. Check this coordination ledger and current claims before taking a task.

## One shared task ledger

Use this document as the shared work register. Before starting a non-trivial task, add a **CLAIMED** entry under the ledger with:
- unique task ID;
- exact scope and files/feature area;
- owning workstream/chat;
- branch and starting commit SHA;
- acceptance criteria;
- date/time claimed.

A task is not available if another active claim overlaps its scope or files. Coordinate with that owner instead of duplicating it. If the task is already implemented, tested, or documented, extend or fix the existing work rather than creating a second version.

After work:
- mark the claim **DONE** only after commit SHA and verification evidence are recorded;
- mark **BLOCKED** with the reason and next action if unable to finish;
- mark **RELEASED** if work is abandoned or handed over;
- never erase history; append a status update.

## Safe collaboration and concurrent edits

- Never assume a chat is the only contributor.
- Re-fetch the latest branch/file immediately before each edit. Use the latest blob SHA for updates.
- If a branch head or file SHA changes during work, stop, fetch the new version, reconcile, and reapply only the intended change.
- Do not overwrite, revert, or force-push another contributor's work.
- Prefer separate, clearly scoped branches/PRs for independent work. Do not have two chats editing the same file or feature simultaneously without explicit coordination.
- Keep commits small and descriptive. Include the task ID in commit messages when available.
- Before pushing, compare the proposed diff with current branch changes and active PR diffs to detect duplicate files, duplicate tests, or competing implementations.

## Duplicate prevention for product behaviour

Every state-changing operation must define its idempotency boundary:
- stable idempotency key and its scope;
- payload/operation fingerprint or equivalent conflict check;
- same key + same operation returns the original result safely;
- same key + different operation/data is rejected;
- database uniqueness/transaction guarantees protect concurrent requests;
- regression tests cover concurrent duplicates, retries, conflicting reuse, and restart/recovery where relevant.

Do not claim “exactly once” unless the full side-effect boundary is proven. Prefer accurately documented at-least-once delivery plus idempotent effects.

## Verification and reporting

- Run the narrow regression test, then the relevant full CI checks.
- Do not report a task as green while checks are queued, running, cancelled, skipped, or missing.
- Distinguish code changes, local tests, CI results, merged code, and production deployment.
- Do not merge or deploy production under DEC-025 restrictions.
- Report exact task ID, branch, commit SHA, files changed, test/CI evidence, and remaining limitations.

## Shared task ledger

| Task ID | Scope / files | Owner | Branch / starting SHA | Status | Completion evidence |
|---|---|---|---|---|---|
| POC-TASK08-AUTHZ-01 | TASK-08 server-authoritative acting identity and shop-role authorization API; synthetic membership persistence, owner-only settings denial, role revocation/cache-version evidence | Architecture / Security / Compliance POC owner | poc/phase0-technical-validation @ `279e9837494918cd3b97f02cbe8829bf8059539c` | DONE (backend slice) | Completion commit `fbc9bdcf0c72c8545364b044b1891826092f61f9`; POC workflow run #165 / `47761249907`: backend typecheck, security tests, contracts, fixture parity and PostgreSQL TASK-08 integration step passed. Mobile client wiring/cache invalidation and full TASK-08 device journey remain outside this backend slice and UNTESTED. |
| POC-TASK09-MARKETPLACE-01 | TASK-09 backend marketplace catalogue, canonical PRODUCT-A/variants/stock, filtered listing API and seller-chat product-reference validation | Architecture / Security / Compliance POC owner | poc/phase0-technical-validation @ `ec9a9889eb3db99a4f357d978c418b4adc025443` | CLAIMED | Acceptance: canonical product detail and variant availability from PostgreSQL; search/category/sort/offset query support; product-context chat stores only canonical product ID; active seller membership must be present in conversation; unlisted/missing product and non-seller conversation rejected; no price/stock/order authority in chat; synthetic-only; no checkout/payment. Claimed 2026-12-07. |
| COORD-001 | Establish and maintain multi-chat coordination protocol | Cross-workstream | phase0/cross-workstream-poc-readiness | DONE | Commit `320a9c170ec2f706bdedf02bbf2fd6f1f966fef2`; PR #3; coordination notice posted to PRs #1–#4 |
| POC-PERF-01 | Equivalent standalone 300-entry Feed Performance Lab; Expo FlatList + Flutter ListView.builder; lazy-list regression tests; no native device claims without traces | Project Lead / POC coordination (single owner for this batch) | poc/phase0-technical-validation @ `e6589962d58c32f7afbfc77c8e42ab284c89ade4` | CLAIMED | Acceptance: same deterministic fixture/order/dimensions and card density; stable keys; lazy construction verified in tests; 200% text layout test where supported; no third-party list dependency; physical-device native profiling reported separately as BLOCKED/UNTESTED until executed. Claimed 2026-12-07T03:16Z. |

## Rules for every handoff

Every chat handoff must state:
1. what was completed and exact commit SHA;
2. what is currently claimed/in progress;
3. files/features being edited;
4. tests and CI status;
5. known blockers and next unclaimed task;
6. explicit instruction to read this document and check latest repository state before editing.

**This register is a coordination aid, not a distributed lock.** GitHub file SHA checks and branch-head checks are still required to catch simultaneous writes. If two chats race to claim a task, the one that observes the other's claim must stop and coordinate; do not assume a claim was exclusive merely because it was committed first locally.


### POC-TASK08-AUTHZ-01 completion record — 2026-12-07

- Backend slice completed at `fbc9bdcf0c72c8545364b044b1891826092f61f9` on `poc/phase0-technical-validation`.
- Changed files: `experiments/poc/backend/src/acting-identity.controller.ts`, `experiments/poc/backend/src/acting-identity.service.ts`, `experiments/poc/backend/src/app.module.ts`, `experiments/poc/backend/src/session.service.ts`, `experiments/poc/backend/test/acting-identity.api.integration.spec.ts`, `experiments/poc/backend/package.json`, `.github/workflows/fynx-poc-validation.yml`, `experiments/poc/evidence/POC_RUN_LOG.md`.
- Verification: POC run #165 (`47761249907`) passed backend typecheck, security tests, dependency-free contracts, fixture parity and the PostgreSQL server-side acting identity/shop-role authorization step. The same run's Expo job passed; Flutter analysis failed on the existing seven `ValueKey` import errors in the POC-PERF-01-owned widget test, so Flutter widget tests were skipped and the full POC workflow is not green.
- Legacy behavior disposition: the old-repository audit/adoption register supports role-based seller permissions as a requirement, but the exact identity-switching runtime behavior was not independently verified from old source in this task; classify it INVESTIGATE. The implementation follows approved TASK-08 and does not copy old UI/code.
- Remaining end-to-end work: connect both mobile task labs to the API, visibly display active identity, invalidate role-scoped cached data on identity/version changes, reopen cached routes after switching, and run the full device/back-stack/privacy checks. No mobile completion claim is made.


### POC-TASK09-MARKETPLACE-01 claim — 2026-12-07

- Starting technical branch head: `ec9a9889eb3db99a4f357d978c418b4adc025443`.
- Scope is backend-only under `experiments/poc/`: canonical synthetic listing and variants, filtered catalogue/detail API, product-linked seller chat validation and PostgreSQL integration tests.
- Will reuse the approved TASK-09 PRODUCT-A / SHOP-A / CONVO-A fixtures. Chat stores a product ID reference only; price, stock, order and payment state remain authoritative elsewhere.
- Will not modify Product/UX or Project Lead-owned documents, nor the active POC-PERF-01 mobile files.
- Existing TASK-10 inventory contention harness remains the source for reservation invariants; no second inventory engine or checkout/payment flow will be introduced.

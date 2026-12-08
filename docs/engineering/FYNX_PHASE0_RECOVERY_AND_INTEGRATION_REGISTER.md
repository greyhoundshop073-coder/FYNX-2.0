# FYNX 2.0 — Phase 0 Recovery and Integration Register

**Status:** Active recovery register; not a production approval  
**Branch:** integration/phase0-recovery  
**Baseline:** main at time of branch creation  
**Purpose:** Preserve every useful Phase 0/AppJet contribution, distinguish historical CI failures from current defects, and define a controlled integration route.

## 1. Governing constraints

- Follow `FYNX_READ_FIRST.md`, `AGENTS.md`, `docs/FYNX_MULTI_CHAT_COLLABORATION_RULES.md`, `docs/FYNX_ENGINEERING_AND_DELIVERY_RULES.md`, and the Professional Engineering Standard.
- DEC-025 limits the current technical work to isolated Phase 0 POC experiments. Do not merge experimental code into `main`, begin production implementation, provision paid infrastructure, use production credentials/customer data, or perform live financial operations without explicit authorization.
- The old `FYNX` repository remains read-only reference material.
- Preserve original branches and commits. Recovery means fix, retest, and integrate deliberately—not erase failed run history or force-merge branches.

## 2. Current verified CI recovery snapshot

The following run records were inspected directly, including their job conclusions:

| Workstream | Latest verified evidence | Result |
|---|---|---|
| Main Phase 0 technical POC | Run 47873707062; backend, postgres-redis, Expo and Flutter jobs succeeded; native Android/iOS jobs were skipped by design | PASS for executed POC jobs |
| Backend TASK-05 | Run 47994157305; backend and postgres-redis jobs succeeded | PASS |
| Governance reconciliation | Run 47872261273; governance job succeeded | PASS |
| Hosted runner diagnostic | Run 47995782774; plain Ubuntu runner smoke test succeeded | PASS |
| Visual Preview | Run 47995398388; job failed before runner allocation (runner ID 0, no steps) | OPEN |

Historical failures remain in GitHub Actions history. They are not separate unresolved defects when a newer equivalent run has passed. Do not delete useful historical evidence or count old attempts as current defects.

## 3. AppJet branch preservation and assessment

Branch: `appjet`  
Observed head: `53b51dd59a592617065816caf420210a37c56cc4`  
Compared with main: four commits ahead at time of inspection. No AppJet Actions runs were returned for this branch.

Files confirmed on AppJet:
- `server.mjs`
- `Dockerfile`
- `FYNX_2.0_MASTER_SPECIFICATION.md`

### Useful contributions to preserve
- A lightweight Node HTTP server capable of serving repository documentation and a document index.
- A container definition that runs as the non-root `node` user and exposes the configured port.
- A separately authored product specification containing useful product intent: connected social/communication/discovery/commerce journeys, trust, accessibility, AI, marketplace and staged financial capabilities.

### Defects and integration risks found in source inspection
1. Markdown inline rendering inserts captured code and link text into HTML after an initial escape pass. The generated HTML fragments are therefore not consistently escaped; code spans and link labels can inject markup.
2. Markdown links accept arbitrary schemes. Restrict links to safe relative paths and approved http/https/mailto schemes; reject javascript:, data: and other active schemes.
3. The `.md` MIME type is declared as `text/html`. This is intentional only if every Markdown response is safely rendered as HTML; otherwise it is an incorrect content type and creates content-sniffing risk.
4. The server hard-codes `HOST = '0.0.0.0'`; make binding configurable and document deployment exposure.
5. The Dockerfile uses floating `node:26-alpine` and performs an unpinned OS package upgrade at build time. Pin a supported Node LTS image/digest and use reproducible build inputs.
6. The AppJet master specification is version 0.1 and explicitly says approval is required. It is not automatically canonical and must not overwrite the repository's governing specifications.
7. The AppJet branch is not the mobile app and has no APK build workflow or evidence. Treat it as a documentation portal/tool, not as an Android application deliverable.

### Required hardening before any public deployment
- Escape all source text before formatting; never reinsert untrusted Markdown/code without escaping.
- Parse/validate URL schemes and resolve relative links under an allowlisted repository path; prevent traversal.
- Add tests for XSS payloads in headings, paragraphs, inline code, fenced code, table cells, link labels and destinations.
- Add route/path traversal tests, MIME/content-type tests, request size limits, safe error handling and security headers.
- Pin container base image and dependencies; add build and runtime smoke tests.
- Do not expose repository secrets or private documents through the portal. Public repository content is already public, but a future private repository or mixed-access source requires an allowlist.

No AppJet source has been merged into main by this recovery register.

## 4. Existing pull-request inventory and disposition

- PR #1 Product/UX: preserve as product research and proposals; reconcile its user journeys/screens with current canonical master specification and feature register.
- PR #2 Architecture/Security/Compliance: preserve findings; reconcile accepted decisions and open risks into current decision/security/compliance records.
- PR #3 Cross-workstream reconciliation: preserve as coordination/evidence; reconcile current ownership and dependencies.
- PR #4 Technical POC: preserve the isolated experiment and its evidence. Do not merge into main under DEC-025.
- PR #8 phased-delivery audit: inspect and reconcile with current roadmap/read-first rules.
- PR #9 TASK-03 Profile API: code and tests exist on its branch, but PR description states typecheck and PostgreSQL integration suite were not executed. Do not label verified until run. Its feature scope must be reconciled into the POC task matrix and full test workflow.
- PR #10 Visual Preview: preserve the prototype and diagnostic workflow; deployment is not yet verified.

This register does not reassign or erase contributors' historical work. The Project Lead can consolidate and coordinate integration, while each artifact retains provenance and test status.

## 5. Recovery and integration order

1. Freeze a snapshot of every open PR head SHA and every POC/AppJet branch head. Never force-push or delete source branches during recovery.
2. Build a file-level overlap map against main and between PRs. Resolve conflicts by applying reviewed changes onto a dedicated integration branch, not by blind merges.
3. Reconcile PR #1–#3 research into the canonical specification, feature register, navigation map, decision log and compliance/security records. Mark each item ADOPT, ADAPT, REJECT or INVESTIGATE with evidence.
4. Review PR #4's POC code and run the complete workflow. Preserve the successful Phase 0 run as baseline evidence.
5. Run PR #9's profile API typecheck and PostgreSQL-backed tests; fix migration, authorization, validation, concurrency and failure-path issues before accepting its evidence.
6. Harden AppJet as a documentation portal on a dedicated branch. Add tests and CI. Keep its product-spec draft as source material; reconcile its useful requirements into the canonical master spec instead of maintaining two competing masters.
7. Fix Pages deployment separately from the POC. The plain hosted-runner diagnostic passed; therefore test Pages configuration, deployment environment, token permissions and repository Pages API state. Do not treat runner allocation as the remaining general blocker.
8. Re-run a consolidated Phase 0 acceptance matrix: Product/UX task coverage, architecture decisions, backend, Postgres/Redis, Expo, Flutter, profile API, security, accessibility, parity, artifacts and evidence.
9. Close Phase 0 only when every required task has a pass or an explicitly accepted, documented deferral and all decisions are recorded. Keep production implementation blocked until separate authorization.

## 6. Acceptance evidence required for every recovered item

Record: branch, exact commit SHA, changed paths, root cause, fix, test command, CI run URL, job/step conclusion, device/runtime evidence where applicable, remaining limitations, and disposition (accepted, deferred, rejected, or still open).

A green workflow is evidence only for the jobs that actually ran. Skipped jobs are not passes. A successful build does not prove runtime behavior or product completeness.

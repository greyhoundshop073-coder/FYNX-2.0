# FYNX 2.0 — P2 Parallel Delivery and CI Orchestration

**Phase:** P2 — Core Platform Foundation  
**Task:** FYNX-P2-001 — CI reliability and coordinated delivery  
**Status:** PROPOSED OPERATING STANDARD — validate on this draft branch before adoption  
**Owner:** Project Lead  
**Source plan:** `docs/phase2/FYNX_P2_COMPLETION_WAVE_PLAN.md`

## 1. Objective

Deliver P2 as one controlled phase with multiple independently owned work packages, parallel execution where dependencies permit, isolated failure handling, and one exact-candidate acceptance gate. The phase is not complete merely because individual PRs or jobs are green.

The delivery controller must distinguish:
- **PASS:** required work and evidence are complete for the exact recorded SHA.
- **FAIL:** an executed check or acceptance criterion failed.
- **BLOCKED:** a prerequisite, provider, owner/admin action or external approval is unavailable.
- **SKIPPED:** a documented dependency/path rule says the check is not applicable to this change.
- **CANCELLED:** GitHub stopped a run/job before completion. This is never a pass.
- **PENDING:** required work has not completed.

## 2. P2 work packages and wave sequence

Use the canonical P2 task IDs P2-000 through P2-008 as the durable work-package identifiers. Do not invent or silently rename work packages to fit a workflow matrix.

The current approved completion-wave plan defines:

| Wave | Scope | Execution rule |
|---|---|---|
| W0 — Baseline and branch control | Re-read governance; exact PR/branch/SHA map; reconcile PR bases; confirm CI ownership; inventory P2 and P1 carry-forwards. | Establish ownership and dependency graph before integration. |
| W1 — Core integrated candidate | P2-001 CI baseline + P2-002 native shell/routes/design tokens + P2-003 API/PostgreSQL/outbox integration. | Parallel specialist implementation is allowed on disjoint ownership boundaries; integrate against shared contracts. |
| W2 — Identity and shared security | P2-004 identity/session + P2-008 authorization/rate-limit/privacy/security. | Parallel only after W1 interfaces and database contracts are stable. |
| W3 — Media and provider boundary | P2-005 media lifecycle plus P2-000 existing-provider verification. | Code and read-only provider verification may proceed in parallel; real provider tests stay BLOCKED until owner approval, verified credentials and an isolated target exist. |
| W4 — Notifications and shared platform | P2-007 event/notification APIs, native shell states, deep links and consent/preferences. | Integrate after identity, authorization and event contracts are available. |
| W5 — Operations and recovery | P2-006 telemetry, alerts, backup/restore, incident drill; P2-003 migration/worker recovery. | Parallel runbook/telemetry work is allowed; restore tests require an approved isolated target. |
| W6 — Full regression and acceptance | Integrate accepted waves; route-by-route UI audit; exact integrated Android/iOS candidate; security, accessibility, resilience, performance and regression. | Run against one frozen candidate SHA; no ordinary push may cancel this acceptance run. |
| W7 — Formal P2 closeout | Reconcile every P2 task and P1 carry-forward; update canonical specifications, registers, decision log and evidence matrix. | Project Lead records GO/HOLD/NO-GO; Project Owner alone approves phase transition. |

This table preserves the source plan's actual wave definitions. W0–W7 are delivery waves, not eight interchangeable CI jobs. Some work inside a wave can run concurrently; wave dependencies still govern integration order.

## 3. How to run several work packages together

1. **One batch manifest:** Before a batch starts, record each task ID, accountable owner, branch, base SHA, files/modules owned, dependencies, acceptance criteria and expected evidence.
2. **One branch per independent ownership boundary:** Contributors work in separate branches/PRs. Never have multiple contributors edit the same shared contract or file without explicit coordination.
3. **Batch related changes:** Each owner groups a complete, coherent vertical slice and pushes it once it is reviewable. Avoid both tiny cosmetic pushes and a single unreviewable mega-PR.
   - **Project Owner batch authorization:** When the Project Owner approves a coordinated P2 delivery batch, that approval covers the planned W0–W7 work packages; contributors do not need to request separate permission for each independent task or push. Work should be prepared and pushed in parallel where dependencies and ownership permit, using one coherent PR per independent ownership boundary and one shared batch/evidence manifest. Do not serialize unrelated work merely to make one push at a time. Dependency-bound tasks still wait for their required contracts, and the final integrated candidate is tested together. This authorization does not waive review, tests, security controls, draft-PR status or phase acceptance.
4. **Parallelize independent tasks:** Start tasks together only when their declared prerequisites are satisfied. A dependent task waits on its prerequisite, not on unrelated work.
5. **Integrate in dependency order:** Restack/rebase only after inspecting the actual base/head graph and changed-file overlap. Preserve draft PRs until review and acceptance.
6. **One evidence row per task:** Record source SHA, tested SHA, PR, run URL, job results, artifacts, failures, blockers, owner and next action.
7. **Failure isolation:** If one task fails, open its logs, identify the failing step, fix the root cause on that task's branch, and rerun the affected validation. Do not mark unrelated tasks failed. Hold only tasks that depend on the failed output.
8. **Exact-candidate acceptance:** After integration, freeze one candidate SHA and run the complete required suite. Any subsequent code change creates a new candidate and invalidates affected evidence.

## 4. GitHub Actions concurrency policy

The foundation workflow uses job-level concurrency groups rather than one workflow-level cancellation group.

- A new commit on a PR can replace the same named validation job for that PR.
- Jobs with different IDs use different groups; a mobile change cannot cancel an unrelated backend job merely because both belong to the foundation workflow.
- Pull-request validation is the canonical check for feature branches. Do not add every feature branch to the workflow's push trigger as well; that duplicates the same suite on both push and pull_request events.
- Integration branch pushes (for example appjet) may still run the foundation workflow.
- Manual `workflow_dispatch` runs use a unique run ID in their concurrency key and are not cancelled by ordinary pushes. Use these for frozen full acceptance.
- Cancelled jobs remain CANCELLED in the evidence register; they are not silently counted as passed.

GitHub Actions concurrency permits only one running job/workflow per group. By default, a new pending item replaces an older pending item; do not assume FIFO queuing unless an explicitly supported queue policy is configured. Avoid global concurrency groups shared across different workflows.

### Selective validation by changed area

The foundation workflow always starts a lightweight change-detector job; it does not use top-level path filters that can skip the entire workflow and leave required PR checks pending. The detector classifies the exact base-to-head changed-file set. Mobile and backend foundation tests are separate jobs, so a backend-only change does not cancel the mobile foundation job and a mobile-only change does not cancel the backend foundation job. It starts only the validation jobs whose declared inputs are affected:
- Governance documents, scripts and workflow definitions trigger governance validation.
- Mobile app changes trigger preview, Expo, Android, iOS and the mobile foundation/round-trip checks; they do not trigger backend foundation tests.
- Backend changes trigger the backend foundation and live round-trip checks; they do not trigger mobile-native builds.
- Workflow-definition changes deliberately trigger the complete suite because they can alter every check's behavior.
- Manual workflow dispatch deliberately runs the complete suite as the frozen acceptance path.

This classifier is a conservative first map, not a substitute for dependency ownership. When a shared package, API contract, migration, navigation contract, design token or build configuration changes, update the map so every dependent validation is selected. A false positive costs time; a false negative can hide a regression and is unacceptable.

A final `validation-summary` job runs even when individual jobs fail, are cancelled or are skipped. It checks the change detector and confirms that every expected job succeeded. A job skipped by the classifier is acceptable only when its expected flag is false. A required job that is cancelled, failed or unexpectedly skipped makes the summary fail.

## 5. Required summary and acceptance behaviour

The integration owner must publish a compact batch report with:
- all task IDs and owners;
- PASS / FAIL / BLOCKED / SKIPPED / CANCELLED / PENDING state;
- exact source and tested SHAs;
- PR and run links;
- failed job/step and root cause;
- dependencies held by a failure;
- artifact/screenshot links and checksums where relevant;
- explicit owner/admin/provider/device gates.

A batch is not complete while a mandatory task is BLOCKED, FAILED, CANCELLED, PENDING, or lacks evidence. A green summary must not conceal a skipped or cancelled required check. The final acceptance workflow must fail if a mandatory check fails or is cancelled; skips are allowed only when the manifest explicitly says the check is not applicable and records why.

P2 cannot advance to P3 until W6 and W7 are complete, all P2-000 through P2-008 and accepted P1 carry-forwards have an explicit disposition, the Project Lead records GO, and the Project Owner approves the transition.

## 6. Repository governance and controls discovered during audit

- The repository branch listing reported `protected: false` for `main` and `appjet`. The connected GitHub integration could not read the branch-protection endpoint (403), so the exact admin settings are **NOT VERIFIED**. The repository's rulesets endpoint returned an empty list. The repository owner must configure and verify protection for `main` and `appjet`.
- Require pull requests, required unique status checks, review/conversation resolution and block force-push/deletion on integration branches. Select required checks only after their stable names are confirmed.
- The canonical `.github/CODEOWNERS` file was absent on `appjet` at audit time. Add owners for shared contracts, workflows, security, mobile and backend boundaries, then verify the file is active. A CODEOWNERS file alone does not replace branch protection or an actual reviewer.
- Do not make branch protection claims from a 403 response. Record admin verification as pending until an authorized owner confirms the settings in GitHub.
- The current P2 combined PR #69 contains a large 166-commit / 194-file integration candidate. Review its dependency graph and file ownership carefully; do not use commit count or one green workflow as proof that the combined delivery is complete.

### CI false-positive removed during audit

The combined P2 candidate's Android APK and earlier iOS simulator checks were asserting that the embedded JavaScript bundle contained the product tagline `Connect. Discover. Trade.`. Repository inspection showed that this phrase is a product identity/decision-log statement, not a literal string rendered by the Home screen. The real Home implementation renders interface content including `Your feed starts here`. The bundle check now uses that actual Home-screen string instead. This prevents a valid build from being marked failed for a non-rendered marketing phrase.

The path classifier lives in `scripts/ci/classify_changed_paths.py` and its regression tests live in `scripts/ci/test_classify_changed_paths.py`. The detector job runs these tests before applying the path rules. Unknown repository paths conservatively select the full suite, so a new root-level configuration file cannot silently bypass validation. Shared `platform/packages/**` and shared platform configuration conservatively trigger both mobile and backend validation; changes to the workflow or classifier trigger the full suite.

## 7. Validation plan for this CI change

Before adoption, verify all of the following on a draft PR:
1. Push two commits quickly to one test PR: only matching job IDs should be cancelled/replaced; unrelated job IDs should continue.
2. Confirm a feature-branch PR produces one canonical PR validation, not a duplicate push validation.
3. Start a manual workflow-dispatch acceptance run, then push a new PR commit: the manual run must continue.
4. Force one job to fail in a controlled test branch: other independent jobs must complete and the summary must report the failure.
5. Verify skipped jobs are explained and cannot accidentally make the required summary green.
6. Confirm exact SHA and artifact identity in the final report.

No workflow change is considered adopted until these behaviours are demonstrated by GitHub Actions evidence. Do not merge this draft PR or declare P2 complete as part of this task.

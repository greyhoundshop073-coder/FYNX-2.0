# FYNX 2.0 — Phase 2 Repository and CI Foundation Audit

**Phase:** 2 — Core Platform Foundation  
**Task:** FYNX-P2-001 — Repository, CI/CD and supply-chain foundation  
**Status:** PARTIAL — documentation/governance CI is functioning; application CI and branch-protection evidence remain open  
**Inspection date:** 2026-12-10  
**Inspected integration branch:** `appjet` (base commit `82db4e60884f5443433c85964a8fa5759f920b20`)  
**Working PR branch:** `project-lead/reuse-first-infrastructure-correction`

## 1. Repository contents and application readiness

The current `appjet` root contains repository governance/specification documents, scripts, a Dockerfile and `server.mjs`. It does not contain a root `package.json`, dependency lockfile, Expo/mobile app directory, backend application directory or application test package.

The root `server.mjs` is a small Node HTTP server that renders Markdown and serves the planning/preview documents. It is not the FYNX production API or mobile application. The Dockerfile packages this documentation server; it is not proof of a deployable FYNX application backend.

**Conclusion:** FYNX 2.0 is still a documentation/preview repository at this baseline. The real mobile app and backend foundations must be created in the approved Phase 2 tasks; do not mistake the existing documentation server for an application service or provision it as a duplicate backend.

## 2. Existing CI workflow

Current workflow: `.github/workflows/fynx-foundation.yml`.

It currently provides:
- Required planning/governance document presence and phase/task traceability checks.
- The Phase 1 blueprint validator, including feature/route/screen/ADR and acceptance traceability.
- Browser rendering/smoke checks for the 59-screen Phase 1 preview, with screenshot artifact upload.

It does **not yet** provide:
- Expo/React Native TypeScript lint/type/unit tests or Android/iOS development builds.
- Backend formatting/lint/type/unit/integration/contract tests.
- Database migration verification or worker/job integration tests.
- Dependency vulnerability, secret, license or SBOM checks for mobile/backend dependency manifests.
- Reproducible application build artifacts/provenance.

Those jobs cannot be meaningfully added until the actual app/backend manifests and directory layout exist. Add them with P2-002/P2-003 skeletons; do not create empty placeholder checks that report false success.

### Supply-chain correction

The existing workflow referenced major-version action tags. The exact action revisions resolved by the successful 2026-12-10 PR validation run were pinned in this PR:
- `actions/checkout`: `11d5960a326750d5838078e36cf38b85af677262`
- `actions/setup-node`: `49933ea5288caeca8642d1e84afbd3f7d6820020`
- `actions/upload-artifact`: `ea165f8d65b6e75b540449e92b4886f43607fa02`

Revalidate these pinned revisions when deliberately upgrading the actions. Do not replace immutable pins with floating tags.

## 3. Ownership and branch protection

- `.github/CODEOWNERS` was not found on `appjet`.
- GitHub repository rulesets API returned an empty list.
- The connected GitHub integration was denied access (HTTP 403) to the classic `appjet` branch-protection endpoint. Therefore classic branch protection cannot be confirmed or ruled out from this session.
- Do not claim `main` or `appjet` is protected based only on the absence of rulesets.
- No branch-protection setting was changed. No review requirement was added or removed.

**Open requirement:** the repository owner must verify classic branch protection for `main` and `appjet` in GitHub Settings, including required status checks, review requirements, force-push/deletion restrictions and administrator bypass policy. Assign CODEOWNERS only after the actual GitHub usernames/team owners are confirmed.

## 4. Governance validator correction and exact CI evidence

The existing `scripts/phase1_validate.py` contained a hard-coded phase-state assertion requiring Phase 0 CLOSED / Phase 1 ACTIVE / Phase 2 NOT AUTHORIZED. That assertion contradicted the Owner's DEC-042–DEC-044 phase approval and the DEC-045 reuse-first amendment.

This PR updated the validator to assert the current approved state: Phase 0 CLOSED / Phase 1 CLOSED / Phase 2 ACTIVE. It did not weaken or remove feature, route, screen, ADR, security-gate or traceability assertions.

Successful exact PR validation:
- Workflow run: `48512640079`
- PR merge-test SHA: `46e365afcf39a391a4a960cecb0053e296cece14`
- Governance validator job: SUCCESS.
- 59-screen browser preview/rendering job: SUCCESS.
- The prior failing run `48512362101` failed only the obsolete phase-state assertion (80 checks passed, 1 failed); after updating the assertion, the subsequent exact PR merge-test run passed both jobs.

The workflow run name has also been corrected to the required cross-phase label `FYNX GOVERNANCE — ALL PHASES`.

## 5. No changes to protected application/infrastructure state

- No main/appjet branch protection or ruleset was modified.
- No Railway, Neon or Cloudflare resource was created, deleted or modified.
- No application runtime, database, schema, secret or deployment was changed.
- No old FYNX repository file was modified.
- No application CI is claimed green because no application codebase/manifests exist yet.

## 6. Remaining P2-001 acceptance items

1. Owner confirms classic branch protection and required status checks for `main` and `appjet`.
2. Confirm CODEOWNERS usernames/team ownership and add the file if appropriate.
3. Create mobile/backend CI jobs when P2-002/P2-003 establish their manifests and project structure.
4. Add dependency/security/license/SBOM checks against the actual dependency manifests.
5. Capture reproducible mobile/backend build artifacts and exact SHA provenance.
6. Keep the documentation/59-screen checks as existing governance checks; do not remove them when application CI is added.

**P2-001 remains PARTIAL** until the applicable repository settings and application CI requirements have verifiable evidence.

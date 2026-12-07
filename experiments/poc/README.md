# Phase 0 Technical POC

**Authorization:** DEC-025 (2026-12-06)  
**Branch:** `poc/phase0-technical-validation`  
**Status:** IN PROGRESS — isolated experiments only

## Boundaries
- All code in this directory is disposable experimental code.
- Synthetic fixtures only; mock payment adapter only.
- No paid/cloud services, production credentials, live payment providers, production data, or merge to `main`.
- Product/UX owns shared task scripts and expected route/back behavior. Architecture owns technical instrumentation and comparative evidence.

## Experiment layout
- `mobile/expo`: React Native + Expo candidate.
- `mobile/flutter`: Flutter candidate.
- `backend`: NestJS API/worker and security/data-integrity tests.
- `queue`: PostgreSQL-backed job vs Redis/BullMQ benchmark harness and results.
- `evidence`: pinned toolchains, commands, environment, raw results, defects and recommendation.

## Execution order
1. Freeze shared task scripts with Product/UX; do not invent UX acceptance behavior.
2. Build equivalent mobile task slices against the same mock API and synthetic fixtures.
3. Implement backend security and data-integrity contracts with automated adversarial tests.
4. Run queue candidates under the same workload; retain raw measurements and limitations.
5. Run supported clean builds and repeated reliability tests; record unavailable platforms as UNVERIFIED.
6. Publish recommendation only after all hard gates have evidence.

## CI validation toolchain — checked 2026-12-07

The current GitHub Actions workflow pins these versions; the exact runtime versions are captured in each job log:

- Node.js: 22.18.0 (backend and Expo jobs)
- Expo: 54.0.0; React Native: 0.81.4; React: 19.1.0; expo-status-bar: 3.0.8; TypeScript: 5.9.2
- Flutter: 3.38.1; Dart: 3.10.0
- PostgreSQL service: 17.6; Redis service: 8.2.1

The older local-environment snapshot from the initial setup is not a current CI toolchain record. It must not be used as evidence for current builds. CI is the authoritative execution environment for the present POC. The current pins are exact direct versions but are behind the latest stable candidates; see `evidence/TOOLCHAIN_COMPATIBILITY_ASSESSMENT_2026-12-07.md`.

**Dependency reproducibility:** committed lockfiles now pin the resolved dependency graphs for both npm projects and Flutter:
- `backend/package-lock.json`
- `mobile/expo/package-lock.json`
- `mobile/flutter/pubspec.lock`

The Phase 0 workflow uses `npm ci` for the backend, Expo and PostgreSQL/Redis jobs, plus `flutter pub get --enforce-lockfile` for Flutter. The lockfiles were generated from the actual pinned CI toolchains. Regenerate and review them whenever direct dependencies or toolchains change.

**Hosted-runner cost control:** native Android and native iOS build jobs are manual milestone checks, not automatic on every backend or mobile code push. Use `workflow_dispatch` and explicitly enable `run_native_android` and/or `run_native_ios` when a native build is required. The iOS job consumes macOS hosted compute. All third-party workflow actions are pinned to full commit SHAs.

## Evidence rule
A source file or successful commit is not a passing test. Every result must include exact command, environment, commit SHA, output/exit status, and tested behavior. Failed, skipped, and unverified checks remain explicit.

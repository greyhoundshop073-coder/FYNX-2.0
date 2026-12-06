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

## Current execution environment
- Node.js: v22.16.0
- npm: 10.9.0
- Git: 2.47.3
- Flutter SDK: NOT INSTALLED
- Dart SDK: NOT INSTALLED
- Docker: NOT INSTALLED

Flutter/Dart and Docker are currently unavailable in this execution environment. Flutter builds and containerized PostgreSQL/Redis parity are therefore blocked/unverified until a permitted runner/toolchain is available. No pass will be inferred.

## Evidence rule
A source file or successful commit is not a passing test. Every result must include exact command, environment, commit SHA, output/exit status, and tested behavior. Failed, skipped, and unverified checks remain explicit.

# Phase 0 native build validation

This file records the bounded native-build milestone for the isolated FYNX 2.0 Phase 0 integration candidate.

## Required checks
- Expo Android release APK build.
- Flutter Android release APK build.
- Expo iOS Simulator build without code signing.
- Flutter iOS Simulator Debug build without code signing.

## Safety boundary
- Synthetic Phase 0 POC only; no production credentials, real customer data, live payments, paid services or deployment.
- Build artifacts are CI evidence only and must not be distributed as production releases.
- This milestone validates the current integration candidate source, not physical-device installation or OS-level accessibility.

## Acceptance evidence to append
Record the exact commit SHA, workflow run URL, each native job result, toolchain versions, artifact IDs, and any build failure/root-cause/fix. A skipped or missing job is not a pass.

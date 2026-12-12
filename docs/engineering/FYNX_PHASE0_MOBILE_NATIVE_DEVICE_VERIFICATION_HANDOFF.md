# FYNX 2.0 — Phase 0 Native Mobile Build and Device Verification Handoff

**Phase:** 0 — Product Discovery & Technical Validation  
**Workstream:** Mobile external verification (Expo + Flutter)  
**Status:** OPEN — external build/device evidence required  
**Scope:** DEC-025 isolated synthetic POC only  
**Prepared:** 2026-12-08  
**Coordinator:** Project Lead; Project Owner retains approval authority.

## 1. Mission

Complete mobile verification that cannot be honestly established by a documentation-only or backend-only workspace. Build the existing Expo and Flutter POC candidates with native toolchains, verify Android and (where an authorized macOS environment is available) iOS simulator, and capture real evidence. Do not redesign or implement production features. Preserve all existing work and coordinate with the mobile workstream.

## 2. Mandatory startup reading

Read the current repository's `FYNX_READ_FIRST.md`, `AGENTS.md`, collaboration and engineering rules, professional engineering standard, master specification, feature register, navigation/screen map, architecture decisions, decision log, security/privacy/AI rules, Phase 0 POC authorization, approved TASK-01–TASK-12 script, AppJet Phase 0 finalisation handoff, mobile POC READMEs and CI workflow. Confirm repository, branch, exact commit, ownership and coordination ledger before editing. Do not use the old repository as implementation authority.

## 3. Source references and workflow

Repository: `greyhoundshop073-coder/FYNX-2.0`.

Re-fetch current heads before work:
- `poc/phase0-technical-validation` (previously recorded head `8f1a9edb5f7c8d31edaa85100086687ce20ef611`).
- `poc/task05-backend-security-reliability` (previously recorded head `3740598ea077ed21b82b9baead5de17351b2411d`).

Current workflow: `.github/workflows/fynx-poc-validation.yml`.
- `mobile-native-android`: Ubuntu hosted runner; generates native projects and builds Expo and Flutter Android release APKs. It runs only when manually dispatched with `run_native_android=true`.
- `mobile-native-ios`: macOS hosted runner; builds Expo and Flutter iOS simulator outputs without signing. It runs only when manually dispatched with `run_native_ios=true`.
- Normal Expo JS export and Flutter analysis/widget tests are not equivalent to native builds or device verification.

A workflow push-trigger update was made on `poc/task05-backend-security-reliability`:
- commit `a2c6e9ee0e2bebe8e71ee2006037929d10ccbf8f`
- intended to run POC validation on backend branch pushes, including the TASK-03 PostgreSQL step in that branch's workflow.
- Verify whether a run exists; do not assume it ran or passed.

## 4. Required work

### A. Native Android
1. Re-fetch current branch heads and inspect Expo/Flutter configuration.
2. Record pinned Node, Expo, React Native, Java/JDK, Gradle, Android Gradle Plugin, SDK, Flutter and Dart versions.
3. Trigger the existing Android native job on the exact authorized candidate commit if permissions allow. If workflow dispatch is unavailable, document the precise owner action needed; do not modify default branch to force a run.
4. Capture logs, exact SHA, run ID, APK artifacts and checksums.
5. Install and launch both APKs on a real Android device or supported emulator. Record device model, Android version, screen dimensions/density and build identifiers. Prefer OPPO A5 CPH2727 if physically available, but never claim it was tested without actual evidence.
6. Test approved TASK-01–TASK-12 journeys to the extent implemented. Distinguish backend simulation from real API persistence.

### B. Native iOS simulator
Use the existing macOS hosted CI job if available and authorized. Record Xcode/macOS, CocoaPods, Node, Expo, Flutter and Dart versions. Build both simulator candidates without signing as specified. Capture artifacts/logs and exact run/commit. Simulator output is not physical iPhone testing.

### C. Real-device UX evidence
Capture unedited screenshots or recordings from actual builds for launch/navigation, sign-in/session recovery, Home/Profile return, profile edit success/failure/persistence, media permission/recovery, feed scrolling, messaging/reconnect, Marketplace/product detail/context chat, notification deep links, denied/revoked access, large text, screen reader/focus and compact layout.

For every item record device/emulator, OS, app build, exact commit, task ID, steps, expected/actual result and evidence filename. Static HTML previews, mockups, source code and dashboards are not native-device acceptance evidence.

### D. Performance and accessibility
Use release/profile builds where possible. For the approved 300-item feed fixture capture repeatable scroll measurements, frame/jank metrics, memory, blank content, crashes and ANR evidence. Record method/environment; do not invent thresholds. Verify large text, screen-reader semantics, focus order, keyboard, contrast, safe areas, system back and compact/expanded layouts.

## 5. Constraints

DEC-025 controls: synthetic fixtures only, isolated POC, no production implementation, paid provisioning, production credentials, customer data or live payments. Do not merge POC into `main`, force-push, delete branches, overwrite another workstream's files or change approved task-script wording. Do not claim native build, physical device, iOS, accessibility or performance success without evidence. Group related changes. If workflow dispatch is unavailable, give the Project Owner exact UI steps/inputs rather than inventing a run.

## 6. Deliverables

1. Native-build matrix: Expo Android, Flutter Android, Expo iOS simulator, Flutter iOS simulator; PASS/FAIL/BLOCKED/NOT RUN with exact commit and run.
2. Device/emulator matrix with real model/OS/build identifiers.
3. TASK-01–TASK-12 mobile evidence matrix separating native UI, mock state and real backend/API persistence.
4. Raw screenshots/recordings and performance/accessibility evidence in authorized evidence directory.
5. Defect register with severity, reproduction, owner, fix and regression evidence.
6. Exact commands, versions, run IDs, artifacts and logs.
7. Updated coordination ledger and handoff to Project Lead.
8. Honest GO/HOLD recommendation.

## 7. First action

Inspect current POC branches, task script, mobile manifests and workflow. Confirm whether workflow dispatch is available with the connected GitHub access. Then perform the highest-value authorized native builds and device tests. Exhaust supported CI/device routes before declaring a blocker. Do not wait idle on a dashboard step.

# FYNX Phase 0 — Current Stable Toolchain Compatibility Assessment

**Task:** FYNX-P0-006 / POC-PERF-01  
**Checked:** 2026-12-07  
**Scope:** Research and compatibility recommendation only; no production stack selection.  
**Branch:** `poc/phase0-technical-validation`

## 1. Current POC pins observed

| Layer | Current CI / manifest pin |
|---|---|
| Node.js | 22.18.0 |
| Expo | 54.0.0 |
| React Native | 0.81.4 |
| React | 19.1.0 |
| expo-status-bar | 3.0.8 |
| Flutter | 3.38.1 |
| Dart | 3.10.0 (bundled with Flutter 3.38.1) |
| Expo TypeScript | 5.9.2 |

These versions are exact direct pins. The resolved dependency graphs are now committed in `experiments/poc/backend/package-lock.json`, `experiments/poc/mobile/expo/package-lock.json` and `experiments/poc/mobile/flutter/pubspec.lock`. The workflow enforces the npm lockfiles with `npm ci` and the Flutter lockfile with `flutter pub get --enforce-lockfile`. The lockfiles were generated from the actual pinned CI toolchains; they must be regenerated and reviewed whenever direct dependencies or toolchains change.

## 2. Latest stable candidates checked on 2026-12-07

| Layer | Current stable candidate | Compatibility evidence |
|---|---|---|
| Node.js | 26.14.0 LTS | Official Node download/release listing identifies 26.14.0 as latest LTS; released/updated 2026-11-30. |
| Expo | 58.1.1 | npm latest stable tag is 58.1.1; SDK 58 is the stable release family. |
| React Native | 0.88.1 | Expo SDK 58 targets React Native 0.88; current compatibility matrix lists 0.88.1 with Expo SDK 58. |
| React | 19.3.0 | Expo SDK 58 compatibility table pairs SDK 58 / RN 0.88 with React 19.3.0. |
| expo-status-bar | 58.0.5 | Expo's current StatusBar documentation recommends ~58.0.5 for the current SDK line. |
| Flutter | 3.50.2 stable | Flutter release changelog lists the 3.50.2 stable patch; release history lists Dart 3.14.2, dated 2026-12-04. |
| Dart | 3.14.2 | Bundled with Flutter 3.50.2; Flutter's official changelog records the 3.50.2 patch and Dart 3.14.2 roll. |
| PostgreSQL | 17.12 for the existing major line; 18.7 and 19.0 are also supported releases | The POC pins 17.6. PostgreSQL 17.12 is the current 17.x minor; PostgreSQL's project recommends the current minor for each supported major. |
| Redis | 8.12.0 GA as the newest feature-line candidate; 8.2 remains Extended GA | The POC pins 8.2.1. Redis lists 8.2 as Extended GA through 2030-09-01 and 8.12 as Standard GA. |

## 3. Compatibility and platform caveats

- Expo's SDK compatibility table specifies SDK 58 → React Native 0.88, React 19.3.0 and minimum Node.js 22.13.x. Node 26.14.0 satisfies that stated minimum.
- Expo SDK 58's platform table lists Android 7+, compile SDK 37, target SDK 36, iOS 16.4+ and Xcode 26.4+. This is a material platform baseline change from the existing POC pin and must be checked against the Project Owner's intended minimum-device policy before adopting SDK 58.
- Expo 58 includes iOS 27 scene-lifecycle changes and newer device/layout behavior. A bundle export and TypeScript check alone are insufficient to establish native compatibility.
- Flutter 3.50.2 is a stable hotfix within the 3.50 stable series, not a beta/canary; the official changelog records the 3.50.2 fixes and the Dart 3.14.2 update. The 3.50 release notes include Android build-tool and framework changes; native profile/release builds still need to be run after an upgrade.
- The current Node 22.18.0 pin is on a supported LTS major line, but it is behind the latest 22.x patch (22.23.5). Node 24.23.0 and 26.14.0 are also LTS; 26.14.0 is the latest LTS listed on the official release page. Expo SDK 58 requires Node 22.13.x or newer, so the latest Node 22 patch meets the published minimum. Do not describe the existing Node 22 major as EOL, and do not change the backend CI default to Node 26 until the locked NestJS/tooling dependency set is tested on it.
- The PostgreSQL POC service is pinned to 17.6 while 17.12 is the current 17.x minor. PostgreSQL recommends keeping to the current minor. The 17.12 release is dated 2026-11-12 and addresses security and bug fixes; the project release announcement reports 52 security vulnerabilities and more than 140 bugs fixed across the supported versions. A 17.x minor update does not require dump/restore, but the 17.12 notes include specific index-reindex and incremental-backup cautions. For the disposable POC service, validate 17.12 against all SQL and integration tests before changing the pin; do not conflate this minor update with a major-version migration to 18 or 19.
- Redis 8.2 is not end-of-life: Redis classifies 8.2 as Extended GA with support through 2030-09-01. Redis 8.12 is now Standard GA (released 2026-11-22). Keep the present 8.2.1 comparison baseline reproducible, and add 8.12.0 as a separate comparison candidate before changing the queue benchmark environment. Confirm an up-to-date 8.2 patch separately if that branch remains in the test matrix.

## 4. Recommended candidate matrix for the next controlled upgrade

If the Project Owner confirms the SDK 58 platform baseline is acceptable, validate this exact candidate set in a separate, reviewable upgrade batch:

- Node.js 26.14.0 LTS
- Expo 58.1.1
- React Native 0.88.1
- React 19.3.0
- expo-status-bar 58.0.5
- Flutter 3.50.2 stable / Dart 3.14.2
- PostgreSQL 17.12 as a same-major minor-update candidate
- Redis 8.12.0 as a separate queue-comparison candidate (retain 8.2.1 as the reproducible existing baseline until that comparison completes)

Do not use Expo 59 canary, beta or other prerelease packages for the comparison. Keep PostgreSQL 17.12 and Redis 8.12 as candidate service-image changes until all database, migration, queue retry/restart and cross-backend integration checks pass; do not silently replace the baseline. Use Expo's `npx expo install --fix` / `npx expo install --check` guidance to align SDK packages, then inspect the resulting diff and exact resolved versions. Regenerate all three committed lockfiles using the upgraded toolchains and retain lockfile-enforcing CI (`npm ci` and `flutter pub get --enforce-lockfile`). Run typecheck, Android JS export, Flutter analyze/tests, backend tests and the full POC workflow on the exact upgrade commit. Native Android/iOS builds and physical-device validation remain separate required evidence.

## 5. Decision and remaining work

**Assessment outcome: UPGRADE CANDIDATE IDENTIFIED — NOT YET APPLIED.**

The current POC's pins are internally coherent for their older SDK lines, but they are not the latest stable candidates as of the check date. The three dependency lockfiles are now committed and enforced by CI. An immediate blind major upgrade would still be unsafe because the target minimum OS/device policy is not yet stated in the POC evidence. The next action is to confirm the platform baseline, then execute and verify the candidate SDK upgrade as one controlled change. Until then, report the current POC toolchain as pinned-but-outdated and the latest-stable toolchain comparison as incomplete.

## 6. Sources checked

- Node.js official downloads, release schedule and release archive: https://nodejs.org/en/download/current/, https://nodejs.org/en/about/previous-releases and https://nodejs.org/en/download/archive/v26.14.0
- Expo SDK compatibility reference: https://docs.expo.dev/versions/latest/
- Expo SDK 58 release notes: https://expo.dev/changelog/sdk-58
- Expo StatusBar recommended version: https://docs.expo.dev/versions/latest/sdk/status-bar/
- Expo npm current tags: https://www.npmjs.com/package/expo
- React Native npm current tags: https://www.npmjs.com/package/react-native
- expo-status-bar npm current tags: https://www.npmjs.com/package/expo-status-bar
- Flutter stable release notes/changelog: https://docs.flutter.dev/release/release-notes and https://github.com/flutter/flutter/blob/master/CHANGELOG.md
- Flutter official stable release notes: https://docs.flutter.dev/release/release-notes/release-notes-3.50.0
- Flutter official hotfix changelog (3.50.2 / Dart 3.14.2): https://github.com/flutter/flutter/blob/master/CHANGELOG.md
- PostgreSQL version support policy: https://www.postgresql.org/support/versioning/
- PostgreSQL 17.12 release notes: https://www.postgresql.org/docs/17/release-17-12.html
- PostgreSQL 2026-11-12 security/minor release announcement: https://www.postgresql.org/about/news/postgresql-187-1712-1616-1520-1425-and-19-rc-2-released-3442/
- Redis Open Source version support lifecycle: https://redis.io/docs/latest/operate/oss_and_stack/install/version-mgmt/
- Redis Open Source release notes: https://redis.io/docs/latest/operate/oss_and_stack/stack-with-enterprise/release-notes/redisce/
- Redis 8.12.0 GA release: https://github.com/redis/redis/releases/tag/8.12.0

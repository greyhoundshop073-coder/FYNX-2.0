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
| Dart | 3.14.2 | Bundled with Flutter 3.50.2. |

## 3. Compatibility and platform caveats

- Expo's SDK compatibility table specifies SDK 58 → React Native 0.88, React 19.3.0 and minimum Node.js 22.13.x. Node 26.14.0 satisfies that stated minimum.
- Expo SDK 58's platform table lists Android 7+, compile SDK 37, target SDK 36, iOS 16.4+ and Xcode 26.4+. This is a material platform baseline change from the existing POC pin and must be checked against the Project Owner's intended minimum-device policy before adopting SDK 58.
- Expo 58 includes iOS 27 scene-lifecycle changes and newer device/layout behavior. A bundle export and TypeScript check alone are insufficient to establish native compatibility.
- Flutter 3.50.2 is the current stable release, not a beta/canary. The 3.50 release notes include Android build-tool and framework changes; native profile/release builds still need to be run after an upgrade.
- Node 22.18.0 is behind the current Active LTS line, but the SDK 58 documented minimum does not require Node 26 specifically. Node 26.14.0 is the current LTS candidate; backend dependency compatibility must still be tested on it before changing the whole POC CI matrix.

## 4. Recommended candidate matrix for the next controlled upgrade

If the Project Owner confirms the SDK 58 platform baseline is acceptable, validate this exact candidate set in a separate, reviewable upgrade batch:

- Node.js 26.14.0 LTS
- Expo 58.1.1
- React Native 0.88.1
- React 19.3.0
- expo-status-bar 58.0.5
- Flutter 3.50.2 stable / Dart 3.14.2

Do not use Expo 59 canary, beta or other prerelease packages for the comparison. Use Expo's `npx expo install --fix` / `npx expo install --check` guidance to align SDK packages, then inspect the resulting diff and exact resolved versions. Regenerate all three committed lockfiles using the upgraded toolchains and retain lockfile-enforcing CI (`npm ci` and `flutter pub get --enforce-lockfile`). Run typecheck, Android JS export, Flutter analyze/tests, backend tests and the full POC workflow on the exact upgrade commit. Native Android/iOS builds and physical-device validation remain separate required evidence.

## 5. Decision and remaining work

**Assessment outcome: UPGRADE CANDIDATE IDENTIFIED — NOT YET APPLIED.**

The current POC's pins are internally coherent for their older SDK lines, but they are not the latest stable candidates as of the check date. The three dependency lockfiles are now committed and enforced by CI. An immediate blind major upgrade would still be unsafe because the target minimum OS/device policy is not yet stated in the POC evidence. The next action is to confirm the platform baseline, then execute and verify the candidate SDK upgrade as one controlled change. Until then, report the current POC toolchain as pinned-but-outdated and the latest-stable toolchain comparison as incomplete.

## 6. Sources checked

- Node.js official downloads and release archive: https://nodejs.org/en/download/current/ and https://nodejs.org/en/download/archive/v26.14.0
- Expo SDK compatibility reference: https://docs.expo.dev/versions/latest/
- Expo SDK 58 release notes: https://expo.dev/changelog/sdk-58
- Expo StatusBar recommended version: https://docs.expo.dev/versions/latest/sdk/status-bar/
- Expo npm current tags: https://www.npmjs.com/package/expo
- Flutter stable release notes/changelog: https://docs.flutter.dev/release/release-notes and https://github.com/flutter/flutter/blob/master/CHANGELOG.md
- Flutter stable release history: https://awesomeflutter.com/releases/

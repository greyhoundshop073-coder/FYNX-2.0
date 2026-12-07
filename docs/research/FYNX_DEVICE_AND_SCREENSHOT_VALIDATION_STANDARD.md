# FYNX 2.0 — Device, Platform and Screenshot Validation Standard

**Status:** Governing validation standard
**Updated:** 2026-12-07
**Scope:** Android and iOS product design, POC evidence, visual review and release verification

## 1. Product direction

FYNX 2.0 is a fresh-start, modern mobile product. The old FYNX app is not the visual, sizing, screenshot or technology baseline. Inspect it only when functional history is relevant; classify useful behavior ADOPT, ADAPT, REJECT or INVESTIGATE. Do not reproduce old layouts, old device screenshots, obsolete libraries or deprecated APIs merely for familiarity.

## 2. Supported platform baseline

- Select current stable, officially supported Android and Apple SDK/toolchain releases compatible with the chosen framework and the explicitly supported minimum OS versions.
- Pin exact versions and lockfiles. Record SDK, build tools, framework, native runtime, device OS and simulator/emulator image in every build/evidence report.
- Prefer documented stable APIs and supported framework integrations. Avoid deprecated APIs and dependencies; review deprecation notices and migration paths. Do not put preview/beta APIs on release-critical paths without an approved exception.
- Verify Google Play target API deadlines and Apple App Store SDK/submission requirements at each release. At this update (2026-12-07), Google Play's published requirement is Android 16 / API 36 for new apps and updates from August 2026; verify the live policy again before submission.
- “Latest” means latest stable and supported for the project's target OS range, not blindly using a beta, preview or API unavailable on users' devices. Provide graceful fallbacks for older supported OS versions.
- Do not claim that Apple or Google pre-approves a cross-platform framework or every third-party library. Platform compliance is determined by supported APIs, privacy/security behavior, SDK requirements, store policies and review.

## 3. Platform-native layout behavior

### Android
- Use density-independent dimensions and responsive constraints, not hard-coded physical pixels.
- Support edge-to-edge drawing with correct status/navigation bar insets and contrast; handle display cutouts, rounded corners, gesture and three-button navigation, keyboard/IME, window resizing and configuration changes.
- Use window size classes / available window bounds; do not infer layout solely from device brand or a single model.
- Preserve user state, scroll position and drafts across supported rotation, resize and fold/unfold changes.
- Test compact, medium and expanded windows; include foldable/tablet configurations when in scope.

### Apple platforms
- Respect safe areas, system bars, Dynamic Island and other device/system features.
- Support Dynamic Type and content reflow rather than clipping or shrinking text to fit.
- Use size classes and actual available window dimensions; adapt to orientation, multitasking/resizable windows and external display contexts where supported.
- Keep platform conventions recognizable; do not transplant Android system chrome into iOS or vice versa.

## 4. Emulator and simulator profile policy

A screenshot's dimensions are determined by the selected emulator/simulator device profile and runtime configuration. The profile must be deliberately selected and recorded.

### Android Emulator
For each screenshot/test run, record:
- Android Studio and Emulator version;
- system image / Android API level;
- named hardware/device profile and virtual device model;
- resolution, pixel density (DPI) and display size setting;
- font scale, orientation, display cutout, navigation mode and status/navigation bar configuration;
- app build variant and exact Git commit.

Use current system images and representative profiles covering compact, standard and large phones. Include foldable outer/inner displays and tablet profiles when supported.

### Xcode Simulator
Record:
- Xcode version and simulator runtime;
- named iPhone/iPad device profile;
- logical dimensions and display scale;
- orientation, Dynamic Type setting and safe-area/system feature configuration;
- app build variant and exact Git commit.

Use current simulator runtimes and representative small and large iPhone profiles; include iPad configurations if the product supports iPad.

## 5. Physical-device verification

Emulators/simulators are essential for repeatability and broad layout coverage, but cannot prove every hardware behavior. Before visual sign-off, install the exact tested build on representative physical Android hardware and iPhone hardware for supported platforms; check actual safe areas, touch positioning, keyboard, system bars, text scale, scrolling and media behavior; record device model, OS, build SHA and evidence. Mark unavailable platform/device coverage UNTESTED or BLOCKED, never PASS.

Where a user supplies a target phone model, add a matching emulator profile where available and use that device as a reference check; do not let it replace compact/large coverage.

## 6. Screenshot integrity and visual review

- Capture screenshots directly from the running exact build on the named emulator/simulator or physical device.
- Preserve native screenshot dimensions and aspect ratio. Never stretch, distort, crop away defects, or compare screenshots with different logical viewport sizes as though they were equivalent.
- If a normalized side-by-side image is used for review, preserve source captures and state the normalization method; never use normalized images as layout acceptance evidence.
- Check status/navigation bars, top/bottom insets, notches/camera islands, safe areas, bottom navigation, keyboard, scrolling content and overlay stacking.
- Review small, standard and large viewports; long and short content; 100% and 200% text scaling; localized strings (including Hausa, Igbo and Yorùbá); portrait and supported landscape.
- Capture loading, empty, populated, error, offline, permission-denied and success states where relevant.
- No screen is accepted based only on a mockup or emulator screenshot. Check the real installed build and interactions on representative hardware.

## 7. POC requirements

For Phase 0, both mobile framework candidates must use equivalent named Android emulator/device profiles and comparable configurations for screenshots and task journeys. Record exact OS/API, display resolution/density, font scale and navigation mode. A profile mismatch invalidates direct visual comparison until corrected.

This standard does not authorize production implementation or select React Native/Expo versus Flutter. It governs only the POC and subsequent work within separately approved scope.

## 8. Official references

- Android adaptive app orientation, aspect ratio and resizability: https://developer.android.com/develop/adaptive-apps/guides/app-orientation-aspect-ratio-resizability
- Android adaptive app guidance: https://developer.android.com/develop/adaptive-apps/guides/get-started-with-adaptive-apps
- Google Play adaptive quality standards: https://developer.android.com/blog/posts/google-play-adaptive-quality-standards
- Apple Human Interface Guidelines — Layout: https://developer.apple.com/design/human-interface-guidelines/layout
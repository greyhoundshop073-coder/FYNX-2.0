# FYNX 2.0 — Scroll and Feed Performance Validation Protocol

**Task:** POC-PERF-01  
**Status:** Required Phase 0 benchmark protocol; measurements pending  
**Authority:** DEC-025 representative feed scrolling/media-rendering scope; Project Lead acceptance  
**Owner:** Architecture / Security / Compliance POC workstream  
**Location:** Isolated POC only. No production performance claim or framework decision is implied.

## 1. Purpose

The old FYNX experience has been reported as having uneven scrolling. FYNX 2.0 must not repeat that experience. This protocol makes feed responsiveness measurable across the React Native + Expo and Flutter candidates before any framework recommendation.

The benchmark must distinguish:
- native frame presentation and dropped frames;
- JavaScript/UI-thread stalls;
- list virtualization and blank-content exposure;
- image decode, layout shifts and media-loading stalls;
- memory growth and thermal degradation.

A successful JS bundle export, widget test, debug-mode run or simulator-only demonstration is not evidence of smooth scrolling on a real device.

## 2. Equivalent workload

Both candidates must expose a dedicated, directly reachable **Feed Performance Lab** screen. It must not be nested inside another scrolling list.

Use deterministic, synthetic content with stable IDs and fixed, predeclared dimensions:
- 300 feed entries per run;
- a representative mixture of text-only, image-placeholder and mixed-content cards;
- stable author/avatar placeholders, timestamps and action rows;
- fixed image aspect-ratio reservations so loading cannot change card geometry;
- no network calls, random generation, timers or expensive work in the scroll callback;
- identical fixture order, text lengths, card dimensions and visual density in both candidates.

The first pass may use local placeholders to isolate list/rendering cost. Image decoding and media transfer are a separate measured phase and must not be claimed as tested until real synthetic local image assets are included and profiled.

The feed must use the framework's lazy/virtualized list primitive:
- React Native: FlatList/VirtualizedList, stable item keys, memoized row rendering, stable callbacks/data, and measured list configuration. Use getItemLayout only if row geometry is genuinely fixed.
- Flutter: ListView.builder or equivalent lazy builder, stable keys, fixed item extent only where geometry is genuinely fixed, and no eager Column of all feed children.

Do not add a third-party list dependency merely to improve a benchmark score. If a candidate needs one, document the package, version, license, maintenance status, platform support and comparison against the built-in list.

## 3. Device and build controls

Run both candidates on the same physical device(s), OS version(s), orientation, display refresh setting, power mode and thermal starting condition. At minimum include:
1. the lowest-spec Android device FYNX intends to support (exact model and RAM to be recorded);
2. a representative mid-range Android device;
3. an iPhone device if available for the POC.

Do not assume a device is supported until the product's minimum-device policy is agreed. If a device or platform is unavailable, mark it UNTESTED and state why.

Use native release/profile-equivalent builds:
- React Native: a locally built native release build; do not use Expo Go or a development-mode JS bundle for final timing.
- Flutter: `flutter run --profile` or a profile build installed on the same device; do not use debug-mode frame timings as acceptance evidence.

Record exact app commit, framework/toolchain versions, build type, device model, OS, refresh rate, free storage, power mode, thermal state and test operator.

## 4. Repeatable scroll procedure

For each framework/device pair:
1. Force-stop the app and launch it from a clean state.
2. Open Feed Performance Lab and wait for fixture setup to finish.
3. Capture a 30-second idle baseline.
4. Perform 10 controlled top-to-bottom fast flings, returning to the top between runs.
5. Perform 10 slow continuous scroll passes.
6. Repeat the sequence with 200% text scaling.
7. Repeat after the feed has been open for at least five minutes to expose memory/thermal degradation.
8. If media assets are present, repeat once with a cold image cache and once with a warm cache.
9. Capture profiler traces and memory observations for each run.

Keep test gestures and run order equivalent across candidates. Alternate candidate order between repeated device sessions where practical to reduce thermal/order bias. Do not compare debug builds against release builds.

## 5. Instrumentation and metrics

### React Native
- Capture native frame presentation / jank using Android Studio System Trace or Perfetto on Android and Instruments/Core Animation or equivalent native tooling on iOS.
- Record JS-thread responsiveness separately from native UI frame presentation. A healthy JS FPS reading alone does not prove native frames are smooth.
- Record list blank-area exposure, visible-item fill behavior, memory and image decode behavior when the media phase is enabled.
- If Expo tooling cannot produce a native profile build in the current environment, mark native profiling BLOCKED; do not substitute bundle export as proof.

### Flutter
- Use Flutter DevTools Performance view with a profile build.
- Record UI-thread and raster-thread frame timings, janky frames, frame analysis and timeline events.
- Capture memory/GC observations during the same workload.
- Keep enhanced tracing options consistent between candidate runs; tracing overhead must be noted.

### Required metrics for both
- total frame count and refresh-rate frame budget;
- p50, p95 and maximum frame duration;
- missed-frame/jank count and percentage;
- visible blank-area incidents and duration;
- app memory at start, peak and end, including whether it continues to grow;
- crash, ANR/hang, thermal throttling or dropped-input events;
- scroll completion time and any visible layout jumps;
- cold/warm media-load timing when media phase is enabled.

Store raw profiler traces, measurement notes and summary tables under `experiments/poc/evidence/scroll-performance/` where the toolchain permits. Redact user data; use synthetic fixtures only.

## 6. Provisional acceptance gates

These are POC comparison gates, not a production SLO or a promise for every device:
- On a 60 Hz baseline device, p95 frame duration should not exceed the 16.7 ms frame budget during steady-state scrolling.
- Jank must be quantified, not described only as “smooth”; investigate every repeatable frame over budget and every visible blank-area incident.
- No crash, ANR/hang, unbounded memory growth, lost touch input or scroll-position jump is acceptable in the tested workload.
- 200% text scaling must not cause severe layout churn, overlapping content or unusable feed controls.
- The candidate must sustain repeated long-feed scrolling without progressive slowdown.
- 90/120 Hz results are recorded against the device's actual frame budget (11.1/8.3 ms respectively); failure to sustain those rates must not be hidden by reporting only a 60 FPS average.

A candidate cannot pass a device/platform gate that was not run. Do not average away a critical failure. If both candidates miss a gate, fix the workload/implementation or report both as failing; do not choose the less-bad result as a pass.

## 7. Evidence and report template

For every run, record:
- framework, version, build type and exact commit SHA;
- device model, RAM, OS, refresh rate and thermal/power conditions;
- fixture version and number/type of feed entries;
- exact scroll procedure and run number;
- p50/p95/max frame time, jank count/rate and blank-area observations;
- memory start/peak/end and GC observations;
- crashes, hangs, layout jumps, input lag and defects;
- raw trace/artifact path and reproduction instructions;
- outcome: PASS / FAIL / BLOCKED / UNTESTED.

Report React Native and Flutter side by side on the same device/workload. Include all runs, not only the best run. Preserve raw traces and explain measurement limitations.

## 8. Current status and non-claims

At protocol creation:
- Existing Expo harness uses a single ScrollView for its task lab; it is not a representative feed benchmark.
- Existing Flutter harness uses a single ListView containing task cards; it is not yet an equivalent feed benchmark.
- Existing CI checks validate typecheck/export, static analysis and widget tests; they do not measure native frame presentation on a physical device.
- No native scroll benchmark, physical-device trace, media decode comparison or memory profile has yet been verified.

Therefore, scrolling performance is **NOT YET TESTED**. This protocol defines the required next POC work; it does not claim that either framework is smooth or selected.

## 9. Implementation status update — 2026-12-07

The initial source implementation for POC-PERF-01 is now present on `poc/phase0-technical-validation`:

- Expo has a directly reachable, standalone `FlatList` Feed Performance Lab with stable item keys, memoized rows, a stable fixture, reserved media slots and fixed-row layout metadata.
- Flutter has a directly reachable, standalone `ListView.builder` Feed Performance Lab with stable keys, a fixed item extent and the same card geometry.
- The canonical fixture and both mobile asset copies are byte-identical and contain 300 unique entries across all three content kinds.
- Flutter widget tests cover lazy construction, scrolling to the final entry and the 200% text-scale state. The backend fixture verifier checks cross-client fixture parity and the source-level list contracts.

**Exact implementation head:** `d7280b4d979037539d5bb52339831ef59bda549a`.

**CI status:** the current-head POC workflow run #142 (`47741759473`) is queued. Earlier partial-commit failures are not evidence for this final source state. Do not mark this implementation CI-green until the exact current-head jobs finish successfully.

**Still unverified / not claimed:**
- Native Android release/profile builds for both frameworks.
- Native iOS builds.
- Physical-device runs, including frame-time traces, jank, memory and thermal observations.
- Actual image decode/transfer behavior; the current media surfaces are placeholders.
- Any production scrolling SLO or framework recommendation.

The source implementation and static fixture checks do not complete the benchmark. Follow sections 3–7 on the same physical device and mark unavailable platform/device runs UNTESTED or BLOCKED.

## 10. References

- React Native performance overview: https://reactnative.dev/docs/performance
- React Native VirtualizedList: https://reactnative.dev/docs/virtualizedlist
- React Native FlatList optimization: https://reactnative.dev/docs/optimizing-flatlist-configuration
- Flutter performance best practices: https://docs.flutter.dev/perf/best-practices
- Flutter DevTools Performance view: https://docs.flutter.dev/tools/devtools/performance


## 10. Latest implementation and CI status — 2026-12-07

The Flutter Feed Performance Lab test defects from Run #191 have been corrected. The implementation now:
- loads the canonical 300-entry asset through the app's default rootBundle loader, with a deterministic injectable fixture future for widget tests;
- retains 232dp rows at normal text size and expands to 280dp lazy variable-height rows at 200% text scale;
- verifies the actual checked-in asset contains exactly 300 entries;
- verifies lazy initial construction, scroll reachability of FEED-0300 and no 200% text-layout exception/overflow.

**Exact integrated head:** f1ed05d816e039925c8ae924a294d0d85cff6bbb  
**Exact POC workflow run:** #200 / 47786151553  
**Full workflow:** PASS — backend, Expo, PostgreSQL/Redis and Flutter jobs all completed successfully on the exact head. Flutter analysis passed and all five widget tests passed.

This CI result verifies source contracts, widget behavior and the isolated backend experiments. It does not constitute native scroll-performance measurement.

**Still UNTESTED / BLOCKED:**
- Native Android release/profile builds for both candidates.
- Native iOS builds.
- Physical-device runs and profiler traces, including frame duration, jank, blank-area exposure, memory, GC and thermal observations.
- Real media decode/transfer profiling; current media surfaces remain placeholders.
- Screenshot-based visual comparison on target devices.
- Current-stable SDK upgrade: latest candidates and platform compatibility are documented in TOOLCHAIN_COMPATIBILITY_ASSESSMENT_2026-12-07.md, but upgrade is pending minimum Android/iOS baseline confirmation and committed dependency lockfiles.

No framework recommendation or production performance claim is made. Continue to report native device profiling as BLOCKED/UNTESTED until traces and device details are committed.


## 11. Native-build and 200% text-layout remediation — 2026-12-07

A source audit found two gaps that the earlier Flutter-only widget coverage did not detect:

1. The Expo feed's 200% control increased text to only 18sp, kept the card at a fixed 220dp height and continued supplying fixed-row `getItemLayout` metadata. That did not represent a true 200% text-scale layout and could misrepresent row geometry.
2. The CI workflow only exported the Expo Android JavaScript bundle and ran Flutter analysis/widget tests. It did not generate native projects or compile either candidate for Android/iOS. The Flutter POC checkout also contains no committed `android/` or `ios/` platform folders, so CI must generate those platform projects before native compilation.

Corrections now committed:

- Expo's large-text mode doubles the primary feed text styles, expands cards to a minimum 280dp with content-driven height, and disables fixed-row `getItemLayout` while variable-height text is active. Normal-scale fixed geometry remains unchanged. The lab also reads React Native `useWindowDimensions().fontScale`; an OS font scale of 1.8 or higher automatically activates the expanded layout even when the in-lab toggle is off.
- The shared fixture verifier now enforces the Expo large-text geometry and Flutter's 2x `TextScaler` plus variable-height list behavior, so a future regression fails the backend fixture-contract job.
- Expo app configuration now declares the stable iOS bundle identifier `com.fynx.poc.expo`.
- The POC workflow now has explicit native Android and iOS build jobs for both candidates. Expo native projects are generated with `expo prebuild`; Flutter platform projects are generated in CI because they are intentionally absent from the isolated source tree. Android builds compile release APKs; iOS builds compile unsigned release/simulator outputs. Build outputs are uploaded as short-retention CI artifacts.
- These jobs use the current pinned POC toolchains. This is a native compilation gate, not physical-device profiling and not an SDK upgrade.

Implementation commits:
- Expo dynamic 200% feed geometry: `cc922da72234b98675394d0f77b564b52362ff46`.
- Cross-client 200% source-contract regression checks: `b705d43dec45611ed3d0ae5d5557524fd615f3ae`.
- Explicit Expo iOS bundle identifier: `01c63d67c1267389cf106fb86f5cc3db6311bda4`.
- Native Android/iOS build workflow: `c3c948b09cf4585d8c24c55b82fd2424c5ed96ce`.
- Flutter native project generation before compilation: `7eec311254ca9680aa4e03c42af7bba9b7d44880`.

**Validation status at this update:** workflow run #216 (`47792185166`) on exact head `7eec311254ca9680aa4e03c42af7bba9b7d44880` is QUEUED. Do not claim the new native builds or source-contract checks pass until the exact-head run completes. If a job turns red, inspect its logs, correct the root cause and rerun the full exact-head validation.

**Still not established by native compilation:** installation/launch on physical devices, scroll frame-time/jank traces, memory/GC/thermal profiling, actual media decode/transfer profiling, and visual screenshot comparison. Native build success must not be described as physical-device performance acceptance.

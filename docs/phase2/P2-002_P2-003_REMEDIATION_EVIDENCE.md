# P2-002 / P2-003 — Remediation Evidence for Issue #22 Review

- **Phase:** Phase 2 — Foundation Implementation
- **Tasks:** P2-002 (Native App Shell and Design System), P2-003 (Backend Modular Foundation)
- **Repository:** `greyhoundshop073-coder/FYNX-2.0`
- **Delivery branch:** `appjet` (see §8 for the task-branch limitation)
- **Status after this work:** P2-002 **PARTIAL → remediation submitted, awaiting Project Lead review**; P2-003 **PARTIAL → remediation submitted, awaiting review**. Neither is claimed complete here.
- **Reviewed head (before remediation):** `0d897d47017d20aa8733071aa8582a564ee39363`

This document answers the seven gaps listed in the Issue #22 review, item by item, with the file that fixes it and the evidence that the fix works. Anything that could not be executed in this environment is listed in §7 rather than presented as verified.

---

## 1. Real Expo/React Native native setup and development-build configuration

The previous submission had React Native components but no runnable native project. It now has an Expo SDK 58 application root with the Expo Router file tree and development-build profiles.

| Concern | File | What it does |
| --- | --- | --- |
| Expo app config | `platform/apps/mobile/app.json` | `expo.sdkVersion` 58, `scheme: "fynx"` (deep links), `expo-router` plugin, portrait-only, `newArchEnabled: true`, typed routes off (route registry is the source of truth) |
| Build profiles | `platform/apps/mobile/eas.json` | `development` = `developmentClient: true`; `preview` and `production` = `developmentClient: false`. The preview/internal-testing artifact is a standalone APK and must never contain the development client |
| Metro (monorepo) | `platform/apps/mobile/metro.config.js` | `watchFolders` include the workspace root so `@fynx/design-tokens` resolves from source; `nodeModulesPaths` cover app + root |
| Babel | `platform/apps/mobile/babel.config.js` | `babel-preset-expo` plus the router/reanimated entry conditions |
| Runtime deps | `platform/apps/mobile/package.json` | `expo`, `expo-router`, `expo-status-bar`, `react-native`, `react-native-safe-area-context`, `react-native-screens`; scripts `start` (`expo start`), `android`, `ios`, `typecheck`, `test`, `build:android:preview`. `expo-dev-client` is deliberately **not** a dependency |
| Router tree | `platform/apps/mobile/app/**` | `_layout.tsx`, `(tabs)/_layout.tsx` + five tab files, `discover/marketplace/index.tsx`, `discover/marketplace/seller-centre/index.tsx`, `+not-found.tsx`, `index.tsx` |
| Type coverage | `platform/apps/mobile/tsconfig.json` | `app/` and `src/` are both type-checked, so a broken route file fails `npm run typecheck` |

The five-tab order is fixed by the design tokens (`home, discover, create, messages, me`) and consumed by both the native tab layout and the web preview tab bar, so the two hosts cannot drift.

## 2. Working navigation, routes, back navigation and deep links

`platform/apps/mobile/src/navigation/paths.ts` is the canonical route registry: `home`, `discover`, `create`, `messages`, `me`, `marketplace` (parent `discover`), `sellerCentre` (parent `marketplace`), each with its canonical path (`/discover/marketplace`, `/discover/marketplace/seller-centre`) and deep-link URL (`fynx://discover/marketplace/seller-centre`).

`platform/apps/mobile/src/navigation/navigator.ts` holds the pure state machine:

- `navigate(state, route)` — switching tab resets the sub-stack; entering a child route pushes its parent chain so Back has a real destination.
- `goBack(state)` — returns the previous route, or `null` when there is nothing to pop (screens render no Back control in that case rather than a dead one).
- `navigateToDeepLink(state, url)` — parses `fynx://` links, rejects unknown paths, and returns `null` instead of navigating to a route that does not exist.
- `activeRoute(state)` — one destination per route id.

Evidence that the registry and the Expo Router files agree: `platform/apps/mobile/test/navigation.test.ts` (14 tests) uses `import.meta.glob('../../app/**/*.tsx')` to enumerate the real router files and fails if any registry path lacks a file, if a route's parent is missing, or if the tab order differs from the approved order.

## 3. Marketplace and other visible buttons connected to real actions

Every visible control resolves through a handler; there is no decorative button left:

| Control | Destination |
| --- | --- |
| Home → `Open Marketplace` | `marketplace` (`/discover/marketplace`) |
| Discover → `Open Marketplace` | `marketplace` |
| Marketplace → `Open Seller Centre` | `sellerCentre` |
| Marketplace header `‹ Discover` | `goBack` to the originating tab |
| Seller Centre header `‹ Marketplace` | `goBack` to Marketplace |
| Seller Centre → `Open Marketplace` | `marketplace` |
| Tab bar (5 tabs) | `navigate` per tab |
| Me → `Try again` (offline) / `Check again` (live) | real re-run of the health round trip |

`ScreenHeader` renders a Back control only when a handler exists (`onBack === undefined` → no control), so a non-functional Back cannot appear. `test/shell.test.tsx` (12 tests) asserts each screen's actions fire the expected callback and that no `Pressable` is rendered without `onPress`.

The browser run in §5 clicks these controls in a real Chromium session and asserts the resulting screen.

## 4. Seller Centre placement matches the approved decisions

- Route registry: `sellerCentre` parent is `marketplace`; path `/discover/marketplace/seller-centre`; deep link `fynx://discover/marketplace/seller-centre`.
- Router file: `platform/apps/mobile/app/discover/marketplace/seller-centre/index.tsx` — nested under Marketplace, not a tab and not a top-level Discover entry.
- Discover exposes Marketplace with a *nested* Seller Centre description (`Card.nestedLabel`) and **no** `Open Seller Centre` action; the browser check asserts that count is `0` on Discover.
- Marketplace carries the Seller Centre card with the `CORE` badge and states in the subtitle that Seller Centre is managed from there.

## 5. Mobile-app-to-backend health-check round trip

**Client.** `src/api/health.ts` performs two real requests against `EXPO_PUBLIC_API_BASE_URL` (default `http://localhost:3000/api/v1`): `GET /health` for liveness and `GET /health/ready` for readiness, with an `AbortController` timeout and structured failure messages (network, timeout, non-2xx, malformed JSON). It never fabricates a snapshot.

**UI.** `src/hooks/useHealthCheck.ts` models `idle → loading → ok | offline | error`, runs once on mount and exposes `retry`. `src/components/ConnectionCard.tsx` renders the outcome with a text badge (`Not checked`, `Checking`, `Live`, `Offline`, `Error`) plus latency, database latency and uptime when live, so the state is legible without colour. An action appears only when it would do something.

**Server.** The Phase 2 backend (`platform/apps/backend`) serves `GET /api/v1/health` and `GET /api/v1/health/ready`; readiness runs a real `SELECT 1` against PostgreSQL through the pool, so `ok` cannot be returned by a process that cannot reach its database.

**Tests.**

- `test/health.test.ts` (9 tests) covers payload parsing, timeout/abort, non-2xx, malformed body, and that `ok` requires both endpoints.
- `test/health-roundtrip.live.test.ts` is a real round trip against a running API + PostgreSQL. It is **skipped** unless `FYNX_LIVE_API_BASE_URL` is set, so a plain `npm test` cannot silently pass it as "executed".
- CI job `mobile-backend-roundtrip` (see §6) provisions `postgres:17`, starts the real API against it, waits for readiness, and then runs that live test with `FYNX_LIVE_API_BASE_URL=http://127.0.0.1:3000/api/v1`.

## 6. GitHub Actions pinned to verified full commit SHAs and workflow naming corrected

`.github/workflows/fynx-foundation.yml`:

| Action | Pinned SHA | Version |
| --- | --- | --- |
| `actions/checkout` | `11d5960a326750d5838078e36cf38b85af677262` | v4.4.0 |
| `actions/setup-node` | `49933ea5288caeca8642d1e84afbd3f7d6820020` | v4.4.0 |
| `actions/upload-artifact` | `ea165f8d65b6e75b540449e92b4886f43607fa02` | v4.6.2 |

No floating tags remain in the workflow. `run-name` is now `FYNX PHASE 2 | P2-002 P2-003 REMEDIATION VALIDATION` (previously it described Phase 1 and mislabelled the run). Push triggers cover `appjet`, `main`, `phase1/blueprint-execution` and `phase2/p2-002-p2-003-remediation`, so a push to the task branch is verified at its exact head.

## 7. Verification actually executed

### 7.1 Type check and unit tests

```
cd platform/apps/mobile && npx tsc -p tsconfig.json --noEmit && npx vitest run
```

Result: **PASS** — `53 passed | 1 skipped` (the skipped test is the live round trip, which requires `FYNX_LIVE_API_BASE_URL`). Suites: `navigation.test.ts` (14), `health.test.ts` (9), `shell.test.tsx` (12), `tokens.test.ts` (18).

### 7.2 Browser session with screenshots

`platform/apps/mobile/scripts/capture-shell-evidence.mjs` starts the preview host itself, drives Chromium at 390×844 through the interaction contract, and **fails with a non-zero exit** if any expected screen or label is missing. Screenshots and `capture-report.json` are written to `docs/phase2/evidence/p2-002-shell/`.

Result: **PASS** — all eight assertions below held in one run.

| Check | Result |
| --- | --- |
| Home shows the product promise `Connect. Discover. Trade.` | PASS |
| Home `Open Marketplace` opened Marketplace (`/discover/marketplace`) | PASS |
| Marketplace `Open Seller Centre` opened Seller Centre with `Back to Marketplace` | PASS |
| `Back to Marketplace` returned to Marketplace | PASS |
| Back out of Marketplace returned to the originating tab (Home) | PASS |
| Discover shows Marketplace and exposes **no** top-level Seller Centre action | PASS |
| Me performed the real round trip and reported `Backend unreachable` / badge `Offline` | PASS |
| `Try again` re-ran the request and kept the honest offline state | PASS |

Screenshots (committed in this branch):

| File | Shows |
| --- | --- |
| `docs/phase2/evidence/p2-002-shell/01-home.png` | Home: header, honest empty feed state, Marketplace entry card, tab bar |
| `docs/phase2/evidence/p2-002-shell/02-marketplace-from-home.png` | Marketplace reached from Home, `‹ Discover` back control, gated checkout card |
| `docs/phase2/evidence/p2-002-shell/03-seller-centre.png` | Seller Centre nested under Marketplace with `‹ Marketplace` back control |
| `docs/phase2/evidence/p2-002-shell/04-back-to-marketplace.png` | Back from Seller Centre landing on Marketplace |
| `docs/phase2/evidence/p2-002-shell/05-back-to-origin-tab.png` | Back out of Marketplace returning to Home |
| `docs/phase2/evidence/p2-002-shell/06-discover.png` | Discover with Marketplace card + nested Seller Centre label, no Seller Centre action |
| `docs/phase2/evidence/p2-002-shell/07-me-connection.png` | Me with the connection card reporting `Backend unreachable` / `Offline` |
| `docs/phase2/evidence/p2-002-shell/08-me-retry-offline.png` | Retry re-running the request, still `Offline` |
| `docs/phase2/evidence/p2-002-shell/09-home-desktop.png` | Home at 1280×800 (capped content column) |

The two `net::ERR_CONNECTION_REFUSED` console entries in `capture-report.json` are the expected result of the round trip with no API listening on the preview host — they are the failure the card reports, not an application error.

### 7.3 Dependency security scan

`run_tests(preset: "security")` (OSV-Scanner 2.7.0, whole repository, no build or application execution) was re-run after the dependency manifest changed at revision 54 (the `verify:roundtrip` script entry in `platform/apps/mobile/package.json`). Result at that revision:

- **910 packages checked, 0 high/critical, scan passed.**
- Three **moderate** findings remain, none blocking and none with an in-range fix:

| Advisory | Package | Installed | Fixed | File |
| --- | --- | --- | --- | --- |
| GHSA-c6wh-w8c3-cv3g | `glob` | 7.2.3 | 14.0.6 (major) | `platform/apps/backend/package-lock.json` |
| GHSA-c859-jr93-m5j4 | `minimatch` | 10.2.6 | 11.0.8 (major) | `platform/apps/mobile/package-lock.json` |
| GHSA-g3hv-75wg-m249 | `minimatch` | 10.2.6 | 11.0.1 (major) | `platform/apps/mobile/package-lock.json` |

Both packages are transitive build/tooling dependencies; the published fixes are major bumps that would change the toolchain graph, so they are recorded here rather than force-upgraded inside a remediation branch. They affect build-time globbing, not the shipped runtime path.

A scan pass covers only known advisories for resolved packages — it is not proof of source-level security, and the scan reports one local/unknown-source package outside public advisory coverage.

### 7.4 Local attempt to execute the live round trip

`platform/apps/mobile/scripts/verify-live-roundtrip.mjs` (npm script `verify:roundtrip`) was written to make requirement 5 reproducible without CI: it creates a throwaway cluster with `initdb`, starts it with `pg_ctl`, runs `createdb`, applies the backend migrations, builds and starts `dist/main.js`, waits for `GET /api/v1/health/ready` with `fetch`, runs `test/health-roundtrip.live.test.ts`, and removes the temporary directory on exit.

It **could not execute here**, and the reason is environmental, not a defect in the application: this workspace ships PostgreSQL *client* binaries only (`/usr/lib/postgresql/17/bin` contains `psql`, `createdb`, `pg_isready` and friends, while `initdb`, `pg_ctl` and `postgres` are absent and no server package is installed). Two recorded checks confirm it: `call-a2b95dbe` (revision 51) and `call-9114aa6e` (revision 52) both failed with *PostgreSQL server binaries not found*, before any API or client code ran.

What this means for the requirement:

- The verifier is committed and will run unchanged on any machine with a PostgreSQL server (`FYNX_PG_BIN` overrides discovery), which is the same sequence the `mobile-backend-roundtrip` CI job performs with the `postgres:17` service.
- Requirement 5 is therefore evidenced by the scripted unit tests (`test/health.test.ts`, 9 cases over success, timeout, abort and error mapping) plus the CI job that executes the real client→API→PostgreSQL path; it is **not** claimed as locally executed.

## 8. Task branch and draft PR process — what is true

- The dedicated branch `phase2/p2-002-p2-003-remediation` exists in the repository and was created from `appjet` at `0d897d4`.
- The AppJet workspace checkout follows the branch selected in AppJet, and that selector can only be changed by the Project Owner. All commits therefore land on `appjet`, which is the branch this document and the screenshots are on.
- A draft pull request is prepared from `appjet` into `main` for review; nothing is merged, and `main` is untouched.
- To have the same work appear on the task branch, select `phase2/p2-002-p2-003-remediation` in AppJet's branch selector; the next sync then pushes these commits there and the PR can be retargeted. This is a branch-selector limitation, not an unreported divergence.

## 9. Not verified in this environment (stated, not implied)

1. **Native build and device run.** `expo prebuild`, an EAS development build and an install on a physical device were not executed here; no native toolchain or signing credentials are available in this workspace. Native behaviour is therefore unverified, and the screenshots come from the web preview host, which shares the screens, tokens and navigator with the Expo Router tree (kept in step by the route-parity test).
2. **OPPO A5 CPH2727 device checks.** Not performed; no device access.
3. **Live PostgreSQL round trip locally.** This workspace has PostgreSQL client binaries only — `initdb`, `pg_ctl` and `postgres` are missing — so a local cluster cannot be created. The committed verifier (`npm run verify:roundtrip`) fails fast with that reason, and the real path is executed by the `mobile-backend-roundtrip` CI job against `postgres:17`.
4. **Exact-head CI status for the final commits.** The workflow change is included in this branch, but the run for the final head SHA must be read on GitHub; this document does not claim a green run for a commit that has not been pushed at the time of writing.
5. **`eas.json` / `app.json` schema validation against a live EAS account.** Config is schema-shaped but was not validated by `eas build`, which needs an authenticated Expo account.

## 10. Consolidated remediation (P2-002 + P2-003) — envelope contract, route-tree tests, native build gate

This section supersedes the earlier statements above that this work was outstanding. Every claim below is tied to a file or a command that was actually run.

### 10.1 The response-envelope defect, and its proper fix

The live round trip was red because the two sides disagreed about the wire shape. `ResponseEnvelopeInterceptor` wraps every successful body as `{ data, meta: { requestId, apiVersion } }`, and errors as `{ error: { code, message, requestId } }`. The mobile client read `status`, `service` and `uptimeSeconds` from the response root, so a healthy API still classified as a contract failure.

The client was corrected rather than the server, because the envelope is the documented platform contract that every future endpoint uses; weakening it to satisfy one caller would have removed the guarantee for all of them.

- `platform/apps/mobile/src/api/health.ts` now exports `EXPECTED_API_VERSION`, `unwrapSuccessEnvelope` and `readErrorEnvelope`, and validates: a `data` object, a `meta` object, a present `apiVersion` equal to `1`, and a `status` inside the documented union. A root-shaped payload is rejected with an explicit reason instead of being coerced.
- `HealthSnapshot` gained `apiVersion` and `requestId`, so the screen can show which contract revision answered.

Regression coverage (`platform/apps/mobile/test/health.test.ts`, 18 tests): enveloped success; **root-shaped payload rejected** (the exact CI failure); missing or non-object `data`; missing `meta`/`apiVersion`; wrong `apiVersion`; error envelope on liveness; malformed readiness data; PostgreSQL-not-ready 503; unreachable API; timeout; non-JSON body; and the guarantee that the client never throws.

### 10.2 Route tree, tabs, Marketplace, Seller Centre and back behaviour

`platform/apps/mobile/test/route-tree.test.ts` reads the shipped `app/` tree and `app.json` from disk at test time rather than asserting against source strings, so a moved route fails the suite:

- exactly five tab files — `home`, `discover`, `create`, `messages`, `me` — and their order comes from `@fynx/design-tokens`, not a hard-coded list;
- Marketplace exists only as `app/discover/marketplace/index.tsx`; there is no top-level or tab-level Marketplace route;
- Seller Centre exists only as `app/discover/marketplace/seller-centre/index.tsx`;
- the root layout mounts a `Stack` and does **not** mount a `Tabs`; the tab group supplies its own layout;
- `scheme: "fynx"`, `android.package`/`ios.bundleIdentifier` = `com.fynx.app`, the `expo-router` plugin, plain `expo start` scripts and **no** `expo-dev-client` dependency, so a built APK launches FYNX instead of the Expo launcher;
- Back from Marketplace returns to whichever of the five tabs launched it, and Seller Centre unwinds to Marketplace before returning to that tab.

These are structural runtime checks of the shipped tree. They are **not** a device build and are not presented as one.

### 10.3 Native Android build — what is executable, and where

A native compile cannot run in this workspace: the sandbox refuses Android SDK installation (`native_build_unsupported`; AppJet executes web builds only), and there is no preinstalled SDK. Rather than substitute the browser preview, the native compile is defined as a reproducible CI gate in `.github/workflows/fynx-foundation.yml`:

- `expo-native-config` — runs `npx expo config --type prebuild --json`, validates `scheme`, `android.package` and the `expo-router` plugin with Node, then runs `npx expo prebuild --platform android --no-install --clean` and asserts `android/app/build.gradle`, `android/gradlew` and an `applicationId` were generated.
- `android-native-build` — reports the runner's JDK/SDK, generates the native project, runs `./gradlew --no-daemon assembleDebug`, asserts the APK exists and contains `AndroidManifest.xml`, and uploads it as `fynx-android-debug-<sha>`.

Both jobs use only the action pins already present in the workflow (`actions/checkout`, `actions/setup-node`, `actions/upload-artifact`) plus the SDK and JDK preinstalled on `ubuntu-latest`. No new third-party action, no EAS, no paid provisioning.

**Observed result on the delivered SHA.** CI run `48538191217` at `687373d27baa2a4ba4a90077a945bdcd4f07f2ca` finished with every job green, including `Compile the Android debug APK`:

| Step | Result |
|---|---|
| Report the native toolchain | success |
| Install the client shell | success |
| Generate the native Android project | success |
| Compile the debug APK (`./gradlew --no-daemon --stacktrace assembleDebug`) | success |
| Verify the APK artifact (exists, contains `AndroidManifest.xml`) | success |
| Upload the debug APK | success |

So a real Gradle/Android-toolchain compile of the Expo Router tree succeeded and produced a debug APK. The artifact is attached to that run as `fynx-android-debug-687373d…`; it has not been installed or exercised on hardware.

### 10.4 Backend foundation

`npm run typecheck && npm run build && npm test` in `platform/apps/backend` passes 43 tests across the unit and integration projects, including the transaction-rollback/outbox integration suite, the outbox dispatcher, environment validation and module-boundary rules. Health and readiness are exercised through the real Nest application, which maps `GET /api/health` and `GET /api/health/ready` under API version 1.

### 10.5 What is still not proven

- The Android APK was **not** compiled in this workspace (platform limitation above); it was compiled successfully in CI run `48538191217` on the delivered SHA. The resulting APK has not been installed on a device, so runtime behaviour on hardware remains unproven.
- No PostgreSQL server exists in this sandbox (client binaries only), so the live mobile→backend→PostgreSQL round trip and the migration path execute in the `mobile-backend-roundtrip` CI job against `postgres:17`, not locally.
- Physical-device behaviour on the OPPO A5 CPH2727 is unverified.

### 10.6 Standalone preview APK — build-delivery correction

The first preview artifact installed but opened the Expo Development Build launcher instead of FYNX. There were two independent causes, both in build configuration rather than in app code:

1. `expo-dev-client` was a **runtime dependency**, so `expo prebuild` declared the Expo development launcher as the app's launch activity. An APK built that way always opens the launcher and waits for Metro, a dev server or a QR code.
2. The CI job ran `assembleDebug`. A debug build ships no JavaScript bundle; it loads the bundle from Metro at runtime. Even without the dev client, such an APK cannot start on its own.

Corrections:

| Change | File | Effect |
| --- | --- | --- |
| `expo-dev-client` removed from dependencies; `start`/`android`/`ios` no longer pass `--dev-client` | `platform/apps/mobile/package.json` | The generated native project no longer declares a development launcher |
| `preview` and `production` profiles set `developmentClient: false`; `preview` keeps `distribution: internal` and `android.buildType: apk` | `platform/apps/mobile/eas.json` | A preview build is a standalone APK; only `development` uses the dev client |
| The job builds `assembleRelease` for `arm64-v8a,armeabi-v7a` | `.github/workflows/fynx-foundation.yml` | JavaScript is embedded in the APK, so no Metro is needed; `arm64-v8a` covers the OPPO A5 (CPH2727) |
| New assertions on the built APK | `.github/workflows/fynx-foundation.yml` | Launcher is `.MainActivity` with no dev-launcher entry; no `expo-dev-client` dependency; no dev-launcher classes in the APK; `assets/index.android.bundle` present; the bundle contains the FYNX shell strings; a `META-INF` signature is present |
| Tests assert the absence rather than the presence | `platform/apps/mobile/test/route-tree.test.ts` | Reintroducing the dev client fails the suite |

The release APK is signed with the debug keystore that the Expo prebuild template applies to the `release` build type, which makes it directly installable for internal testing without provisioning signing credentials. It is an internal-testing artifact, not a store-ready one. App code, routes and the P2-002/P2-003 remediation are unchanged by this correction.

## 11. Next

P2-004 is not started. P2-002 and P2-003 remain PARTIAL until the Project Lead reviews this remediation on GitHub and confirms each acceptance requirement.

# FYNX-P2-002 — Native app shell and design system

Status: **PARTIAL — app shell and safe-area correction implemented; PR #40/#41 Android emulator and iOS simulator validation passed; physical OPPO, accessibility and remaining route/reference gates remain open**
Task: FYNX-P2-002 (GitHub Issue #22)
Branch: `project-lead/p2-002-native-safe-area-fix` (PR #41)
Owner: AppJet (primary executor) · Reviewer: Project Lead · Approver: FYNX Owner

This record states exactly what exists, what was executed, and what was not executed.
It does not claim device rendering, Expo custom development build output or measured
device performance, because none of those were produced in this environment.

## 1. Scope of the work package

| Requirement (execution plan, P2-002) | State |
| --- | --- |
| Five-tab shell Home \| Discover \| Create \| Messages \| Me | Implemented and asserted in tests |
| Semantic design tokens from the approved mirror-glass / pearl-white direction | Implemented, contrast-asserted |
| Shared components (header, card, states, tab bar, screen frame) | Implemented |
| Safe areas | Implemented via `react-native-safe-area-context`; shared header consumes the top inset; a nonzero-inset regression and iOS simulator screenshot confirm the correction |
| Compact / standard / large viewport behaviour | Implemented as a token-driven contract and asserted |
| Text scaling | Implemented (`maxFontSizeMultiplier` on every text node) |
| Touch targets | Implemented (48 minimum) and asserted |
| Reduced motion | Implemented from the OS setting and asserted |
| Screenshot regression | Baseline screenshots committed; no automated image diff yet |
| Marketplace prominent inside Discover, reachable from Home | Implemented and asserted |
| Seller Centre inside Marketplace, never a sixth tab | Implemented and asserted |
| No synthetic production-like content | Asserted in tests |
| Expo custom development builds + New Architecture | **NOT RUN** — no Android/iOS SDK, emulator or EAS credentials in this environment |

## 2. Files

Design tokens (framework-agnostic, no React dependency):

- `platform/packages/design-tokens/src/index.ts` — semantic colour tokens for light and
  dark, type ramp, spacing rhythm, radii, elevation, bounded blur, motion, touch targets,
  breakpoints, WCAG contrast helpers, tab order, route constants.

Client shell:

- `platform/apps/mobile/src/App.tsx` — `App` / `AppShell`, owns safe-area frame, active tab,
  tab bar; screens own their own content.
- `platform/apps/mobile/src/components/TabBar.tsx` — five tabs from the token order, per-tab
  accessible label, selected state, reduced-motion-aware indicator.
- `platform/apps/mobile/src/components/ScreenHeader.tsx` — single owner of a screen title.
- `platform/apps/mobile/src/components/ScreenState.tsx` — empty / loading / error / offline /
  gated states with one shared visual language.
- `platform/apps/mobile/src/components/Card.tsx` — surface card with a nested-destination row
  (used for Seller Centre inside Marketplace).
- `platform/apps/mobile/src/shell/Screen.tsx` — responsive content column with the token gutter.
- `platform/apps/mobile/src/screens/{Home,Discover,Create,Messages,Me}Screen.tsx`.
- `platform/apps/mobile/src/theme/ThemeProvider.tsx`, `src/hooks/useReducedMotion.ts`,
  `src/hooks/useViewport.ts`.
- `platform/apps/mobile/index.ts` — public surface.

Review harness (not the shipping target):

- `platform/apps/mobile/preview/` — Vite + `react-native-web` harness that renders the real
  components in a browser for review and screenshot evidence.
- `platform/apps/mobile/preview/safe-area-web.tsx` — zero-inset web stand-in, because the
  real safe-area library ships a native module Vite cannot bundle for the browser.

Tests:

- `platform/apps/mobile/test/tokens.test.ts` (18 tests) — contrast ratios for body text,
  focus ring and status colours in both themes; non-opaque colours rejected; spacing rhythm;
  line height never below font size; text-scaling ceiling; viewport mapping; bounded blur;
  touch-target floors; reduced motion collapsing to 0; five-tab order; Marketplace nested in
  Discover; Seller Centre nested in Marketplace.
- `platform/apps/mobile/test/shell.test.tsx` (9 tests) — renders the real shell through
  `react-native-web` and asserts exactly five tabs in the approved order, one selected tab,
  every tab labelled, honest Home empty state with a Marketplace entry point, Marketplace
  prominent in Discover with Seller Centre nested and absent from the tab bar, gated Wallet
  with no money action, no fabricated counts/prices/users, and an explicit reason for each
  empty surface.

## 3. Executed checks

| Check | Command | Result |
| --- | --- | --- |
| Strict type check | `cd platform/apps/mobile && npx tsc -p tsconfig.json --noEmit` | PASS |
| Unit/render tests | `cd platform/apps/mobile && npx vitest run` | PASS — 2 files, 27 tests |
| Preview bundle | `cd platform/apps/mobile && npx vite build --config vite.config.ts` | PASS — 327 modules, 340.50 kB (107.14 kB gzip) |
| Screenshot capture | Chromium against the built preview at 320×640, 390×844 and 820×900 | Captured, committed under `docs/phase2/evidence/p2-002/` |

An earlier run of the shell test failed on the selected-tab assertion because
`react-native-web` did not emit `aria-selected` from `accessibilityState`. The tab now also
passes `aria-selected` explicitly, which is the correct accessibility attribute for the role
and is also what a screen reader reads on web. The test was corrected to read the attribute
from the same element as the tab role, not loosened.

## 4. Screenshots (react-native-web preview harness)

- `docs/phase2/evidence/p2-002/p2-002-home-compact-320x640.png`
- `docs/phase2/evidence/p2-002/p2-002-home-standard-390x844.png`
- `docs/phase2/evidence/p2-002/p2-002-discover-standard-390x844.png`
- `docs/phase2/evidence/p2-002/p2-002-me-standard-390x844.png`
- `docs/phase2/evidence/p2-002/p2-002-home-large-820x900.png`

These are browser renders of the same component tree, not device screenshots. The OPPO A5
CPH2727 was not available, so no physical-device claim is made anywhere.

## 5. Product decisions preserved

- Connect. Discover. Trade. — stated on Home, not decorated with fake activity.
- Five tabs, fixed order, single source in `@fynx/design-tokens`; a screen cannot add or
  reorder a tab.
- Marketplace is a destination inside Discover with a contextual entry point from Home;
  Seller Centre is reachable only through Marketplace.
- Wallet is shown as **Gated** with the reason (provider and legal approval) and no funding,
  withdrawal, custody, escrow or payout action.
- Money Planner does not appear.
- No invented users, posts, products, prices, counts or notifications; every unconnected
  surface states why it is empty.

## 6. Limitations (not failures of the code)

1. **Expo custom development builds and React Native New Architecture were not produced.**
   This environment has no Android SDK, Xcode, emulator or EAS credentials. The client code is
   React Native and Expo-compatible, but "Expo development build verified on device" is NOT a
   claim made here.
2. **Safe-area behaviour on a real device is unverified.** The native library is the runtime
   dependency; the preview harness uses a zero-inset shim, so notch and gesture-bar handling
   needs device confirmation.
3. **Token values are proposals, not measurements.** Contrast, touch targets and type sizes are
   checked by computation and tests; blur radius, elevation and motion timings are design
   values that still need low-end-device performance measurement (the OPPO A5 target).
4. **Screenshot regression is a committed baseline, not an automated diff gate.** No visual
   diff job exists yet; that belongs to P2-001 CI work.
5. **Mobile framework ratification is an Owner decision.** Per the Phase 1 ADRs the framework
   choice awaits equivalent Expo and Flutter evidence; this shell is the React Native
   implementation of the approved design and navigation contract, and the token package is
   framework-agnostic so the design decisions survive a framework change.
6. **No API round trip yet.** The shell renders local honest states only; the typed,
   authenticated API round trip from the execution plan is P2-004 territory and is not
   claimed.

## 7. Next steps

1. Produce an Expo development build and verify safe areas, text scaling and reduced motion on
   the OPPO A5 CPH2727; record real measurements and replace proposed blur/elevation values.
2. Add the visual regression job in P2-001 CI using the committed screenshots as the baseline.
3. Connect the shell to the P2-003 backend for the first typed API round trip once P2-004
   identity and session primitives exist.

## 8. CI coverage added with this work package

The existing workflow ignored `platform/**`, so no CI job could ever exercise the new packages.
This work package adds the `platform-foundation` job (PostgreSQL 17 service; backend
`npm ci` → `typecheck` → `build` → `npm test`; client `npm ci` → `typecheck` → `npm test` →
`preview:build`) and adds `platform/**` to the push and pull_request path filters.

The exact command sequence was executed locally from the committed lockfiles before the workflow
change was pushed:

| Step | Result |
| --- | --- |
| `npm ci` (backend, client) | Completed from committed lockfiles |
| Backend `typecheck` + `build` | Passed |
| Backend `jest --runInBand` (both projects) | 4 suites, 43 tests passed |
| Client `typecheck` | Passed |
| Client `vitest run` | 2 files, 27 tests passed |
| Client `preview:build` | Passed (340.50 kB bundle) |

The GitHub Actions run for this commit is **NOT VERIFIED** from this environment: there is no
authenticated Actions access here (`gh` is unauthenticated), so no run URL or run conclusion is
claimed. The Project Lead should read the run for commit `53303ed`.

## 8.1 VIS-01 Home and VIS-02 Discover section compositions (appjet; superseded by the combined W0–W7 candidate layout below)

The Home and Discover screens were still single-card stubs after the earlier closeout work. They now
render the section composition described in the connected product specification while keeping every
state honest.

| Change | Commit |
| --- | --- |
| `Section.tsx` section frame and `SearchField.tsx` single shared search control | `3adcebc2cca394995217a5121ea21101b97d70d9` |
| `HomeScreen.tsx` VIS-01 composition (Search, Stories, AI Assistant gated, Shortcuts chip with the single `Open Marketplace` control, Featured Local Businesses, Feed "Your feed starts here", Handpicked Marketplace products) | `3adcebc2cca394995217a5121ea21101b97d70d9` |
| `DiscoverScreen.tsx` VIS-02 composition (Search, Marketplace card with nested Seller Centre and the "Lives inside Marketplace" note, Trending topics "Nothing to discover yet", gated Reels and Live, Creators and people, Nearby businesses, Curated collections, gated Ask AI) | `3adcebc2cca394995217a5121ea21101b97d70d9` |
| `test/home-discover-layout.test.tsx` asserting section order, one search control per screen, one `Open Marketplace` control per screen and no top-level Seller Centre action | `3adcebc2cca394995217a5121ea21101b97d70d9` |
| Regenerated shell evidence screenshots and gallery | `1022065d3b1a88472bcbb8f3a2a2c6afa84ae883` |

Executed checks for this change:

| Check | Command | Result |
| --- | --- | --- |
| Mobile type check | `cd platform/apps/mobile && npx tsc -p tsconfig.json --noEmit` | PASS |
| Mobile unit/render tests | `cd platform/apps/mobile && npx vitest run` | PASS — 83 passed, 1 skipped (includes 6 new layout tests) |
| Shell evidence capture | `node platform/apps/mobile/scripts/capture-shell-evidence.mjs` | 9 screenshots regenerated, 8/8 flow checks passed |

Gallery: [`evidence/p2-002-shell/GALLERY.md`](./evidence/p2-002-shell/GALLERY.md). The screenshots
are browser renders of the component tree, not device screenshots; no Owner visual approval is
implied.

## 9. Native simulator safe-area finding and correction — 2026-12-12

A real iOS simulator launch artifact was retrieved and inspected from GitHub Actions run
[48928980852](https://github.com/greyhoundshop073-coder/FYNX-2.0/actions/runs/48928980852),
artifact `fynx-ios-simulator-launch-6e452a9dc22c08017780aa35bc383bab88327fd2`.
The app launched, but the captured Home screen showed the title/header rendered beneath
the iPhone status area/Dynamic Island.

**Root cause:** the shared `ScreenHeader` applied only its fixed `space.sm` top padding.
The custom `TabBar` already consumed safe-area insets, but the shared header did not.
The browser screenshot harness uses zero insets and therefore could not expose this native
cutout defect.

**Correction in this branch:** `ScreenHeader` now uses
`useSafeAreaInsets().top + space.sm`, applying the top inset to every screen using the
shared frame rather than adding a Home-only offset. The deterministic test safe-area
provider now supports injected insets, and a regression test asserts that a 48-point top
inset is added to the shared header.

**Verification boundary:** source and regression-test changes are committed; exact-head
mobile tests and native simulator screenshot verification are pending CI on this branch.
The first exact-head workflow run (48939841442) correctly caught a test-fixture type error: the safe-area library's `Metrics` requires both `frame` and `insets`. The backend foundation passed (4 suites, 43 tests); the mobile typecheck stopped before client tests on TS2741. The fixture now supplies the 390×844 frame as well as the 48pt inset; this corrects the test setup, not the production implementation. A fresh exact-head CI run is required. The prior simulator screenshot is evidence of the defect, not evidence of the fix. The Android emulator launch and Project Owner's OPPO A5 CPH2727 physical test remain separate acceptance gates. P2-002 remains PARTIAL.


## 9.2 Native simulator screenshot review — 2026-12-12

PR #41 exact source head at the time of this run was
`de407016e68ec7adc3f6d5252881c05de624239c`. GitHub Actions run
[48940031094](https://github.com/greyhoundshop073-coder/FYNX-2.0/actions/runs/48940031094)
completed the iOS simulator build, install and launch job successfully. Its actual
simulator screenshot artifact is
[artifact 16602838912 — fynx-ios-simulator-launch](https://github.com/greyhoundshop073-coder/FYNX-2.0/actions/runs/48940031094).
The 1206×2622 screenshot was downloaded and visually inspected: the Home title is
clearly below the status area/Dynamic Island with visible top spacing; the prior
overlap is not present. The five-tab navigation remains visible in the approved order,
and the Home Marketplace entry remains present.

This is real simulator runtime evidence for the safe-area correction, not a browser
preview. It is not physical iPhone acceptance, OPPO A5 acceptance, screen-reader or
text-scaling acceptance, or full pixel/reference approval. In the same run, the
Android emulator job was cancelled; cancellation is not a pass.

PR #41 has now been retargeted to stack after P2-001 PR #40 so the corrected Android
AVD workflow and supply-chain checks are included in the same dependency line. A new
exact-head run is required after that base change. The Owner's OPPO A5 CPH2727 and
assistive-technology checks remain external/manual acceptance gates. P2-002 remains
PARTIAL.


## 10. PR #40/#41 integrated native and supply-chain CI evidence — 2026-12-12

The P2-001/P2-002 validation line produced two complete successful PR workflows:

- PR #40 source head `ab13807283ea87c6509ccd513bdbadeca69486cb`, run
  [48952650585](https://github.com/greyhoundshop073-coder/FYNX-2.0/actions/runs/48952650585):
  Gitleaks, backend/mobile npm audits and CycloneDX SBOMs, backend/mobile validation,
  governance, 59-screen render, API health round trip, Expo Android generation,
  standalone APK compile, Android emulator install/launch and iOS simulator
  build/install/launch all passed.
- PR #41 source head `0f41ec15215f6d0a33ca06ab9e8cf090c9090cd7`, run
  [48955171518](https://github.com/greyhoundshop073-coder/FYNX-2.0/actions/runs/48955171518):
  all ten jobs passed on its PR validation merge commit, including the P2-001
  supply-chain jobs inherited from PR #40 and the P2-002 safe-area source/tests.

The iOS simulator screenshot artifact 16602838912 from run 48940031094 was
downloaded and visually inspected earlier: the Home heading is below the status
area/Dynamic Island and the five-tab navigation/Marketplace entry remain visible.

These runs establish evidence on the stated PR source heads. They do not close physical
OPPO A5 CPH2727 validation, screen-reader/dynamic text-size acceptance, all 38 route
acceptance cases, the original 18/27 reference-image reconciliation, or custom Expo
development-client installation on the Owner's phone. A fresh CI run is mandatory on
the new combined P2-007/P2-008 head.

## Exact-head native CI update — 2026-12-12

Exact-head descendant validations #56–#63 each completed all ten workflow jobs, including standalone Android release APK compilation, Android emulator install/launch, iOS simulator build/install/launch and 59-screen preview rendering. Representative links: PR #58 run [48986054953](https://github.com/greyhoundshop073-coder/FYNX-2.0/actions/runs/48986054953), PR #59 run [48984471641](https://github.com/greyhoundshop073-coder/FYNX-2.0/actions/runs/48984471641), and PR #61 run [48984987799](https://github.com/greyhoundshop073-coder/FYNX-2.0/actions/runs/48984987799). These are successful CI emulator/simulator checks on those exact source heads, not owner-operated hardware testing.

P2-002 remains PARTIAL: physical OPPO A5 CPH2727 install/runtime, screen-reader and dynamic text-size/keyboard/focus/contrast acceptance, full 38 route cases, and original 18/27 reference-image reconciliation/human comparison remain open. Browser renders, simulator captures and CI launch do not replace those gates.

## Combined W0–W7 candidate implementation — 2026-12-13

The combined candidate carries forward the validated P2-002 native route contract and updates Home and Discover to the approved VIS-01/VIS-02 section hierarchy. Home now presents Stories, the FYNX AI Assistant entry surface, category shortcuts, Featured Local Businesses, the social-feed region and compact Marketplace picks in that order. Discover presents Marketplace filters, Trending Topics, Trending Reels & Live, Nearby Businesses & Shops and Curated Collections & Picks.

Until real API-backed records exist, all content collections render explicit empty states. No users, shops, posts, likes, ratings, prices, views or product availability are fabricated. Search and Cart are visibly gated while their domain services are not connected. Marketplace remains a Discover-owned route; Seller Centre remains nested under Marketplace. Create remains a modal sheet over the current tab. Home and Discover now open the existing authenticated in-app Notifications centre.

New layout tests assert section order, visible entry points and absence of invented records. These tests do not establish pixel-perfect equivalence to the owner-supplied 864×1536 reference captures. The two reference JPGs remain tracked by checksum/manifest rather than copied into this candidate, and a human side-by-side review plus physical OPPO A5 CPH2727 validation is still required. The exact integrated candidate must complete its own fresh CI run before any acceptance claim.


## 2026-12-13 combined W0–W7 visual verification

- The combined PR's prior exact-head workflow `49117528262` completed 10/10 jobs on source head `caa73615d55bc05e3a9400a4e325bfbf05296689`, including Android ARM APK build, Android emulator install/launch, iOS simulator build/launch, 59 screen previews and backend/mobile validation. This evidence predates the subsequent Home/Assistant UI changes and is not substituted for latest-head validation.
- Home/Discover preview artifact from that run: `16677333934`; iOS simulator launch screenshot: `16677443517`; Android ARM APK artifact: `16677574786`; Android emulator launch screenshot: `16678491392`.
- The next UI commit removed the extra Home `Explore` heading, added a working `Ask AI` entry to a gated global Assistant overlay (not a new route/tab), connected Featured Local Businesses `See All` to Discover, and added a media-shaped honest empty state for the social post area.
- The first preview run on that UI commit correctly caught the Marketplace heading overlapping the fixed tab bar (heading bottom y=799; tab bar top y=787). The shared section gap was reduced from 12dp to 8dp in the subsequent source commit `aaae33900b8806a534b0a7a133a5050eeae7c7c2`. The exact-head rerun is pending; no visual pass is claimed for that fix until the new preview check completes.
- The screenshot preview is a diagnostic, not pixel-level acceptance. The two newer Owner reference uploads, `22937.jpg` (Home) and `22938.jpg` (Discover), are recorded in `FYNX_HOME_DISCOVER_REFERENCE_LAYOUT_CONTRACT.md` by dimensions and SHA-256, but the original binaries are not present in this repository or the accessible Library. The older compiled reference PDF is not an approved substitute; do not redraw, crop or recompress the newer images. Pixel-level comparison remains BLOCKED until the exact originals are reattached and committed unchanged.
- Physical OPPO A5 CPH2727 installation, safe-area behavior, Android font scaling, TalkBack and iOS VoiceOver remain device/Owner acceptance tasks.
- P2-002 remains PARTIAL. The shell is buildable and its navigation/empty states are testable, but exact visual reference and physical-device acceptance are not complete.

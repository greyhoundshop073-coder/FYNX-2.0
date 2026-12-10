# @fynx/mobile — FYNX 2.0 client shell

Five-tab React Native shell (Home | Discover | Create | Messages | Me) built on the approved
FYNX design tokens. This package is the client skeleton for Phase 2, not a finished product.

## Commands

```bash
npm install
npm run typecheck     # strict TypeScript, no emit
npm test              # vitest: token contracts + rendered shell assertions
npm run preview       # Vite + react-native-web review harness on :4321
npm run preview:build # build the review harness
```

## What exists

- `src/App.tsx` — `App` / `AppShell`: safe-area frame, active tab, tab bar. Screens own their
  content, so the five-tab decision lives in one place.
- `src/components/` — `TabBar`, `ScreenHeader`, `ScreenState`, `Card`.
- `src/shell/Screen.tsx` — responsive content column with the token gutter.
- `src/screens/` — Home, Discover, Create, Messages, Me.
- `src/hooks/` — `useReducedMotion` (OS setting), `useViewport` (compact/standard/large).
- `src/theme/ThemeProvider.tsx` — semantic tokens from `@fynx/design-tokens`.

Product rules encoded here:

- Marketplace is a destination inside Discover with a contextual entry point from Home.
- Seller Centre is reachable only through Marketplace; it is never a sixth tab.
- Wallet is shown as gated (provider and legal approval required) with no money movement.
- No synthetic users, posts, products, prices, counts or notifications. Unconnected surfaces
  say why they are empty.

## Preview harness

`preview/` renders the same component tree through `react-native-web` so reviewers can inspect
layout in a browser. It is a review tool, not the shipping target:

- `preview/safe-area-web.tsx` reports zero insets because the real safe-area library ships a
  native module Vite cannot bundle for the browser.
- Browser renders are not device renders. Nothing here proves notch handling, gesture-bar
  behaviour or low-end-device performance.

## Not done in this environment

- Expo custom development builds, React Native New Architecture and any device/emulator run
  (no Android SDK, Xcode, emulator or EAS credentials).
- API integration: the shell renders honest local states only.
- Automated visual regression: screenshots are a committed baseline, not a diff gate.

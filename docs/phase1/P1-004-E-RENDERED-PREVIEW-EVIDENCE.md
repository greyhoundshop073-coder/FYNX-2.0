# P1-004-E — Rendered preview evidence

**Task:** FYNX-P1-004 · **Phase:** 1 — Product Blueprint and Architecture Lock  
**Status:** PARTIAL — 59 screen previews and six reference-oriented layouts render; visual fidelity and source asset delivery remain open  
**Evidence branch:** `phase1/visual-preview-evidence`  
**Preview source:** `poc/fynx-visual-preview`  
**Preview commit:** `30870ae90321438db165f0b50f187f9d288c7d65` (viewport-capture correction)  
**Five-tab prototype workflow:** [Run 48389632312](https://github.com/greyhoundshop073-coder/FYNX-2.0/actions/runs/48389632312) (10 exact-viewport screenshots; historical supporting evidence)  
**Latest all-screen workflow before reference-layout update:** [Run 48482402643 — SUCCESS](https://github.com/greyhoundshop073-coder/FYNX-2.0/actions/runs/48482402643)\n**Latest exact-PR-head workflow:** [Run 48497930402 — SUCCESS](https://github.com/greyhoundshop073-coder/FYNX-2.0/actions/runs/48497930402) (59 screenshots; six primary custom compositions; 11 connected journeys; Marketplace structural assertions)  
**Latest artifact:** [59 rendered screenshots + manifest — artifact 16377602087](https://github.com/greyhoundshop073-coder/FYNX-2.0/actions/runs/48497930402/artifacts/16377602087)  
**Verified PR head:** `a62ff1eb166dd0daf3a17ec3c985ebcdb642e5e3`

## What was rendered

A second, specification-driven preview is now committed at [`preview/59-screen-preview.html`](preview/59-screen-preview.html). It indexes all 59 S-01…S-59 screen contracts, provides searchable screen navigation, and renders each screen's ordered content regions in the mirror-glass phone frame. The role, data source, actions, accessibility obligations, Back behaviour, states and acceptance notes are drawn from P1-004-B and its normative P1-004-D addendum. Release/gated/R2 distinctions are retained. This closes the previous gap where only five tab surfaces had a browser preview; it is a wireframe catalogue, not a native implementation or full-fidelity interaction build.

## All-59-screen browser rendering and smoke evidence

**Latest exact-PR-head browser-rendering job:** [Run 48497930402 — SUCCESS](https://github.com/greyhoundshop073-coder/FYNX-2.0/actions/runs/48497930402)  
**Artifact:** [59 screen PNGs + manifest](https://github.com/greyhoundshop073-coder/FYNX-2.0/actions/runs/48497930402/artifacts/16377602087)  
**Artifact ID:** 16371170761 · **Verified PR head:** `95618ed2879cc4afc5dc17edf84a16e6ec18cde0`

The Playwright run opened the committed HTML preview in Chromium and rendered all **59/59** screen contracts in canonical S-01…S-59 order. It captured one phone-frame PNG per screen and wrote a manifest containing each screen ID, title, route and image filename.

All 59 screens now have an explicit normative section order in P1-004-B; the 14 previously missing orders were completed from their existing behaviour, state, field and gated-content requirements. The wireframe renderer maps those sections into chips, product shelves/grids, rows, search/entry fields, trust notices and action components. Six primary screens now have dedicated reference-oriented compositions: Home, Discover, Marketplace, Product Details, Create capture and Create edit/publish. These are geometry/structure approximations with neutral empty placeholders, not a claim of pixel-perfect or native visual fidelity. Markdown emphasis/code markers are removed from displayed labels.

The preview exposes 11 selectable connected-journey paths: Onboarding, Social feed, Discover, Marketplace buyer, Seller listing, Create & publish, Messaging, AI assistance, Profile edit, Safety & account lifecycle, and Trust & settings.

Automated browser assertions passed for:
- all 59 screen entries, titles, route identifiers and non-empty specified section stacks;
- all 59 individual PNG captures;
- exactly four GATED screens and two R2 screens in their release filters;
- Marketplace buyer navigation through search to product detail and back;
- all 11 critical journey entry points open their expected first screen;
- Profile edit round-trip to the profile hub;
- Seller listing journey keeping Seller Orders visibly GATED;
- five gated/read-only financial and commerce screens do not render future R2 purchase/order controls;
- screen search for the AI Assistant route;
- no horizontal page overflow at a 390px viewport;
- zero browser page errors.

This is browser-rendered specification evidence. It does not claim native app execution, connected API behaviour, a completed screen-reader audit, or OPPO A5 physical acceptance.

## Approved reference reconciliation — current status

The Project Owner confirmed the supplied screenshot set as the visual source of truth. A side-by-side audit found that the previous generic wireframe layouts did not match the six primary reference compositions. Dedicated layouts were added for S-08, S-10, S-13, S-16, S-27 and S-28.

The latest browser-render job [48497930402](https://github.com/greyhoundshop073-coder/FYNX-2.0/actions/runs/48497930402) completed successfully:
- governance validator: PASS;
- browser smoke: PASS;
- all 59 screen PNGs captured;
- all 11 connected journey entry points passed;
- Marketplace-specific structural assertions passed, including category chips, curated shelves, trust strip and all-products grid.

The follow-up header, bottom-navigation, custom-screen smoke assertions and Marketplace structure refinements are included in run 48497930402 at PR head `95618ed2879cc4afc5dc17edf84a16e6ec18cde0`.

The source PDF discrepancy is documented separately: the cover claims 27 images, but only 18 embedded screenshot images were extractable from the supplied copy. The image binaries are not yet repository-hosted. See `P1-004-F`, `P1-004-H` and `P1-004-I`.

## Five-tab screenshot evidence

The isolated static browser prototype was aligned to the Phase 1 mirror-glass direction: warm light surfaces, restrained green accent, subtle borders/shadows, visible keyboard focus and reduced-motion handling. Product art remains placeholder content; the prototype is not production UI.

| Primary surface | Phone capture | Desktop capture |
|---|---|---|
| Home | 390×844 | 1440×1000 |
| Discover | 390×844 | 1440×1000 |
| Create | 390×844 | 1440×1000 |
| Messages | 390×844 | 1440×1000 |
| Me | 390×844 | 1440×1000 |

## Automated checks

The Playwright workflow completed successfully on `phase1/visual-preview-evidence` at commit `30870ae90321438db165f0b50f187f9d288c7d65` (run `48389632312`) and:
- rendered and uploaded exactly 10 PNG screenshots;
- captured the actual viewport (`fullPage: false`) and asserted the PNG header dimensions; all five phone images are exactly 390×844 pixels and all five desktop images are exactly 1440×1000 pixels;
- verified the expected active tab for each of the five destinations;
- checked for horizontal overflow at both viewport widths;
- verified the Home feed Like control changes to its Liked state.

## Scope and limitations

This evidence does **not** prove:
- all 59 screens are fully designed at production fidelity or that all feature interactions are implemented;
- a native Android/iOS application exists or has been built;
- the visual output has passed human design review or a full WCAG/axe audit;
- 200% text scaling, screen-reader behaviour, OS safe areas, dark theme or real device rendering;
- the OPPO A5 CPH2727 has been tested.

The prototype branch is separate from `appjet` and was not merged into `main`. The earlier artifact from run `48375551298` used full-page captures and did not consistently match the declared viewport dimensions; it is superseded by this exact-viewport artifact. The earlier five-tab artifact is temporary. The latest all-59-screen artifact is attached to exact-PR-head run [48482402643](https://github.com/greyhoundshop073-coder/FYNX-2.0/actions/runs/48482402643): [artifact 16371170761](https://github.com/greyhoundshop073-coder/FYNX-2.0/actions/runs/48482402643/artifacts/16371170761), containing 59 PNGs and a manifest. Retain it before its GitHub Actions retention period expires if long-term evidence is required.

**P1-004 remains PARTIAL for acceptance evidence, not missing screen coverage.** Latest exact-PR-head rendering passed in run 48482402643 (artifact 16371170761). All 59 screen contracts now have a browser-rendered, searchable wireframe preview, in addition to the five tab-level visual surfaces and 10 exact-viewport screenshots. The remaining gates are native/runtime acceptance, hardware measurement and screen-reader validation; OPPO A5 physical testing remains with the Project Owner. No physical test is claimed.


## Latest reconciliation and acceptance boundary — 2026-12-10

The exact latest PR head `95618ed2879cc4afc5dc17edf84a16e6ec18cde0` passed [run 48497930402](https://github.com/greyhoundshop073-coder/FYNX-2.0/actions/runs/48497930402): governance validation PASS; 59-screen Chromium rendering PASS; all 11 connected-journey entry checks PASS; Marketplace structure assertions PASS. Artifact [16377602087](https://github.com/greyhoundshop073-coder/FYNX-2.0/actions/runs/48497930402/artifacts/16377602087) contains 59 PNGs and a manifest.

The preview now has six dedicated reference-oriented structures (Home, Discover, Marketplace, Product Details, Create capture and Create edit/publish). These use neutral empty placeholders and preserve honest disabled/unavailable states. They are not pixel-perfect reproductions, production screens or evidence of live data.

The primary comparison audit records material discrepancies that remain: image/media geometry, exact section positioning, typography/surface details and some navigation proportions require human design review against the source images. The supplied PDF says 27 references but embeds only 18 screenshots; the 18 binary assets are extracted in the current review workspace but are not hosted in GitHub, and nine are absent from the supplied PDF. P1-004 remains PARTIAL until the complete reference source package is available, repository asset access is established, the visual corrections are reviewed/accepted, and the separate native/accessibility/device gates are addressed at the correct phase.


## Native S-42 implementation note — 2026-12-12

The S-42 Notification settings / ME-021 route now has an initial native implementation in draft PR #59, using the authenticated P2-007 GET/PATCH preferences API. It includes server-locked categories, in-app category controls, quiet-hours preference storage, explicit push-provider-unavailable messaging and reset-to-defaults. The 59-screen browser wireframe catalogue remains specification-level evidence. Exact-head CI is pending; offline pre-disable, active quiet-hours enforcement, FCM/device-token/OS permission lifecycle, physical-device rendering, accessibility and full visual fidelity remain open.

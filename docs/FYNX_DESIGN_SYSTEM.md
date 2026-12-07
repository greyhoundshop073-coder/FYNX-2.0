# FYNX 2.0 — Design System and Responsive Quality Standard
Status: visual direction agreed; tokens and screen specifications to be finalized.

See FYNX_UI_NAVIGATION_INTERACTION_RULES.md for the governing UI/navigation contract and FYNX_ENGINEERING_AND_DELIVERY_RULES.md for screenshot verification gates.

## Visual direction
Clean premium mirror-glass language: silver/white/soft metallic surfaces, restrained translucent panels, subtle borders/highlights, controlled shadows, strong contrast and readable typography. Glass is a material, not a mandate: use opaque surfaces where readability/accessibility/performance needs it.

## Shared tokens
Centralize colors, spacing, typography/line heights, radii, borders, icon sizes, elevation/blur, control heights, touch targets, breakpoints and motion/reduced-motion rules. Initial 4/8/12/16/24/32 spacing rhythm is a proposal to validate, not a rigid rule.

## Layout rules
- Exactly one primary title/header owner per screen.
- No duplicate headings or redundant labels.
- Align edges to a consistent grid.
- Use responsive constraints and intrinsic sizing, not absolute pixel positioning.
- Define fixed, sticky and scrollable regions.
- Respect status/navigation bars, cutouts, rounded corners and home indicators.
- Primary actions remain reachable; overlays must not cover important content.
- Text wraps/truncates intentionally; no accidental overflow.
- Related buttons share height, baseline, padding and states.
- Cards share deliberate padding and image ratios.
- Loading, empty, error, success and offline states are designed.

## Adaptive layout model
Use available window dimensions rather than device-brand detection. Start with compact, medium and expanded window classes; allow layouts to flex between breakpoints rather than snapping to a few fixed device sizes. Consider changing navigation from bottom bar on compact widths to rail/drawer patterns on larger widths when task flows and item count justify it. Window size class can change during rotation, split-screen and fold/unfold, so recompute layout while the app is running.

Android's common adaptive guidance uses compact width below 600dp, medium from 600dp to below 840dp, and expanded from 840dp upward. These are starting platform breakpoints, not a substitute for testing actual content and ergonomics.

## Device/accessibility matrix
Representative compact, standard and large Android; small and large iPhone with safe areas; tablet/foldable where supported. Test font scaling, display zoom/density, portrait and supported landscape, keyboard, gesture/three-button navigation, themes, long translations and RTL if supported. It is not feasible to physically test every model; combine device profiles, screenshot tests and representative real devices.

## Screen approval
Define purpose/content/route → compose full screen → measure layout → test responsive/edge cases → approve reference → implement shared components → capture exact-build screenshot → compare → test interactions and failure states → fix before sign-off.

## Acceptance checklist
No duplicate headings; correct top placement; no clipping/side drift/blank gaps; aligned grid; consistent controls; accessible text; correct insets; keyboard/scroll/back behavior; all states; functional controls; small/standard/large viewport checks; runtime screenshot matches approved design.


## Current-platform implementation baseline

- Use current stable, officially supported Android and Apple SDK/toolchain releases compatible with the selected framework and the project's supported OS range. Pin exact versions and record them in build evidence. Re-check official release notes, deprecation notices and store target-API requirements before each release.
- Prefer documented, non-deprecated platform APIs and current framework-supported integrations. Do not adopt preview/beta APIs for release-critical paths unless separately approved and isolated.
- Android layouts must be edge-to-edge and adaptive for supported Android versions, with correct system-bar insets, gesture/navigation modes, display cutouts, window resizing and fold/unfold behavior. Meet Google Play's current target API deadline; at this document's 2026-12-07 update, Android 16 / API 36 is the published Play target baseline from August 2026.
- Apple layouts must follow the current Human Interface Guidelines, respect safe areas and system features (including Dynamic Island), support Dynamic Type and adapt to size classes, orientation, multitasking and supported window configurations. Do not imitate another platform's system chrome.
- A platform being current does not mean every newest OS feature is mandatory. Support the agreed minimum OS range, use stable APIs, provide graceful fallbacks and test real supported devices.

## Screenshot and emulator/device fidelity

- A screenshot is evidence of a particular build on a particular device profile, not a universal design canvas.
- Capture Android screenshots from current Android Studio Emulator system images and named device profiles with recorded resolution, density (DPI), API level, font scale, display size, orientation, navigation mode and system-bar/inset configuration. Use profiles representative of compact, standard and large phones; include foldable/tablet profiles where supported.
- Capture iOS screenshots from current Xcode Simulator runtimes and named Apple device profiles; record device model, simulator/runtime version, display scale, orientation, Dynamic Type setting and safe-area configuration.
- Never stretch, crop, rescale or use a mismatched old-phone screenshot as proof of layout correctness. Compare screenshots at their native logical/device dimensions; annotate any normalization used for side-by-side review.
- Use responsive layout constraints based on available window dimensions, density-independent units and safe areas. Never tune the entire interface to one emulator's pixel dimensions or hard-code positions from a screenshot.
- Include a real-device check for representative Android hardware and iPhone hardware before visual sign-off when those platforms are supported. Emulator/simulator screenshots supplement, but do not replace, device validation.

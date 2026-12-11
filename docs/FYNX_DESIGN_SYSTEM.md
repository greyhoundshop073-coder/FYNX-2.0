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


## Selected FYNX 2.0 visual references
The selected generated references and their screen-level corrections are recorded in FYNX_2.0_CONNECTED_PRODUCT_AND_SCREEN_SPECIFICATION.md (VIS-01–VIS-20). Preserve the pearl-white/silver mirror-glass composition. Do not substitute the old FYNX navy/blue-black UI or the older generic wireframe plan.

The canonical screen specification covers VIS-01–VIS-20, including Home, Discover, Marketplace, Product Details, original Create capabilities, Messages Inbox, AI Assistant, Seller Centre, Notifications, Me/Profile, Open Chat, Settings, Create Studio/Camera, Edit & Compose, Cart, Checkout, Orders/Tracking, Shopfront, Groups/Communities and Search Results. The Library source package contains 27 visual images documented across 38 PDF pages. The latest Project Owner-supplied Messages image supersedes earlier inbox layout descriptions. Preserve the source PDF as reference evidence; this document is the single current screen-level specification.

## Reference-to-runtime acceptance
For each visual reference, maintain an asset/source reference, viewport/safe-area measurement, region map, control inventory, route ID and correction list. Before sign-off, capture the implemented screen from the exact tested commit on representative devices, compare the runtime image with the selected reference and test every visible control and state. A written description or generated mockup alone is not runtime evidence.

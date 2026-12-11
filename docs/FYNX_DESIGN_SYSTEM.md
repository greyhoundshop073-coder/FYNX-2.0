# FYNX 2.0 — Design System and Responsive Quality Standard
Status: visual direction agreed; proposed token baseline added for design validation; screen specifications and runtime acceptance remain in progress.

See FYNX_UI_NAVIGATION_INTERACTION_RULES.md for the governing UI/navigation contract and FYNX_ENGINEERING_AND_DELIVERY_RULES.md for screenshot verification gates.

## Visual direction
Clean premium mirror-glass language: silver/white/soft metallic surfaces, restrained translucent panels, subtle borders/highlights, controlled shadows, strong contrast and readable typography. Glass is a material, not a mandate: use opaque surfaces where readability/accessibility/performance needs it.

## Shared tokens
Centralize colors, spacing, typography/line heights, radii, borders, icon sizes, elevation/blur, control heights, touch targets, breakpoints and motion/reduced-motion rules. Initial 4/8/12/16/24/32 spacing rhythm is a proposal to validate, not a rigid rule.


## 3. Proposed visual token baseline — validate before implementation

These are FYNX design-system starting values, not measurements extracted from the screenshots. The reference PDF explicitly states that exact hex values, pixel sizes and radii are not measurable from the rendered images. Use these named tokens consistently, validate contrast and visual balance on the complete screen set, then record any approved changes here. Do not introduce one-off colours or arbitrary per-screen spacing.

### 3.1 Colour tokens

| Token | Proposed value | Use |
|---|---|---|
| `color.canvas` | `#F5F6F7` | Main pearl-white app canvas. |
| `color.surface` | `#FFFFFF` | Cards, sheets and standard content surfaces. |
| `color.surface.subtle` | `#EEF1F3` | Quiet input fills and secondary containers. |
| `color.glass.tint` | `rgba(255,255,255,0.84)` | Restrained translucent overlay only; provide opaque fallback. |
| `color.border.subtle` | `#D9E0E4` | Fine separators and card outlines. |
| `color.text.primary` | `#1F2933` | Main text and headings. |
| `color.text.secondary` | `#52606D` | Supporting text and metadata. |
| `color.text.muted` | `#65727E` | Secondary labels; do not use for essential low-contrast text. |
| `color.action.primary` | `#26323B` | Primary CTA fill, consistent with the dark neutral action style in the references. |
| `color.action.onPrimary` | `#FFFFFF` | Text/icons on primary CTA. |
| `color.focus` | `#245B78` | Visible keyboard/accessibility focus indicator. |
| `color.state.success` | `#1B6E45` | Success state. |
| `color.state.warning` | `#8A4B08` | Warning state. |
| `color.state.danger` | `#B3261E` | Destructive/error state. |

Initial contrast calculation against white and the proposed canvas gives: primary text 14.76:1 / 13.64:1; secondary text 6.46:1 / 5.97:1; muted text 4.93:1 / 4.55:1; primary CTA text 13.11:1 / 12.12:1. These are static colour-pair calculations, not a substitute for testing final translucent compositing, font sizes, icons, focus states or all UI states. Essential text must meet WCAG 2.2 AA contrast; do not use opacity to reduce text contrast.

### 3.2 Spacing, shape and typography

| Token family | Proposed scale / rule |
|---|---|
| Spacing | 4, 8, 12, 16, 20, 24, 32, 40 and 48 dp/pt equivalents. Use 4/8 rhythm; 20 is available for content-specific breathing room. |
| Screen gutter | Start at 16 dp on compact phones; allow 20–24 dp where content width permits. Validate against the actual device safe area and reference composition. |
| Card padding | 12–16 dp; use compact rows for inbox/settings lists. |
| Corner radius | 8, 12, 16, 20 and 24 dp; capsule/pill only for chips and selected controls. |
| Typography sizes | 12, 14, 16, 18, 20, 24 and 28 sp/pt equivalents; do not hardcode line breaks to fit one device. |
| Font weights | 400 regular, 500 medium, 600 semibold and 700 bold; reserve 700 for strong hierarchy. |
| Line height | About 1.25× for headings and 1.4–1.5× for body text; test dynamic text scaling. |
| Font family | Use the platform system font by default (Roboto on Android, San Francisco on Apple platforms); no custom font until licensing and rendering are reviewed. |

### 3.3 Controls, icons and effects

- Minimum interactive hit area: at least 48 × 48 dp on Android and 44 × 44 pt on iOS. Where a shared cross-platform control can comfortably meet 48 units on both platforms, prefer that. Small visual icons may sit inside a larger hit area.
- Keep at least 8 dp of separation between adjacent touch targets where practical. Do not shrink touch areas to make the reference fit; reflow or scroll instead.
- Standard icon artwork: 20–24 dp; avatar sizes are content-specific and must remain consistent within a row. Icon-only controls require accessible labels.
- Standard text fields and primary controls should target 48–52 dp height; chips may be 36–40 dp visually but must have a compliant touch area around them.
- Use no or very subtle elevation for ordinary cards; reserve stronger elevation for sheets/dialogs. Blur is optional and restrained (initial 8–12 dp proposal); replace it with an opaque surface when contrast, battery, rendering performance or accessibility requires it.
- Motion should be short and purposeful (initial 160–220 ms for simple transitions), never block input, and respect the operating-system reduced-motion preference. Do not animate essential information into an inaccessible state.

### 3.4 Responsive classes and content behavior

- Use available app-window width, not device model names. Android starting width classes: compact below 600 dp; medium 600–839 dp; expanded 840–1199 dp; large 1200–1599 dp; extra-large 1600 dp and above. These are adaptive layout breakpoints, not device labels; recompute when split-screen, rotation or fold state changes.
- Compact phone remains the primary reference layout. Medium/expanded layouts may use wider content columns, navigation rail or two-pane layouts only after task-based validation; preserve the five logical destinations.
- For the Messages Inbox, keep the four destination chips readable. If the row cannot fit, horizontally scroll the chip rail; never clip the final Orders / Shop Chats chip or shrink its text below legibility.
- Product cards must retain image, title, price, seller and meaningful availability. On narrow widths, reduce columns or stack content rather than truncating essential purchase information.
- Keyboard, system bars, safe areas, text scale, long translations and landscape/short-height windows are first-class layout states.

### 3.5 Token approval gate

The values above are a consistent starting proposal for P1-004, not a claim of pixel-perfect extraction or final Project Owner sign-off. Before Phase 1 closure, validate them across VIS-01–VIS-20 and supporting routes, run contrast checks on actual components, compare representative device screenshots and record approved token changes in this file. No implementation team should invent a competing local palette or spacing system.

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

# FYNX 2.0 — Visual Reference Authority and Screen Acceptance

**Document ID:** UX-GOV-002  
**Status:** Mandatory visual-governance contract  
**Applies to:** Every screen, route, component, prototype, screenshot, platform and phase  
**Owner:** Project Lead / Control Tower; Product/UX owns screen-level design content  
**Related decisions:** DEC-007, DEC-008, DEC-010, DEC-034, DEC-044, DEC-049  
**Canonical screen catalogue:** `docs/FYNX_2.0_CONNECTED_PRODUCT_AND_SCREEN_SPECIFICATION.md` (VIS-01–VIS-20)

## 1. Visual direction is locked

The approved FYNX 2.0 visual direction is the clean, premium **pearl-white / silver / soft-metallic mirror-glass** language:

- Pearl/off-white/light neutral backgrounds.
- White or frosted surfaces, restrained translucency and subtle silver borders/highlights.
- Controlled shadows and blur; no decorative effect may reduce legibility or performance.
- Charcoal, high-contrast readable typography and clear primary actions.
- Content, creator photography, product imagery and messages remain more important than decorative glass.
- Consistent, measured spacing, component geometry, iconography and typography across the whole app.

The approved navigation is exactly **Home | Discover | Create | Messages | Me**. Marketplace is prominent inside Discover and linked contextually from Home, products and shops. Seller Centre remains inside Marketplace.

This is not an invitation to choose another theme. Do not substitute:
- The old dark navy / blue-black / blue-violet FYNX design.
- The older generic glassmorphism showcase with legacy Home / Chats / Friends / Marketplace / More navigation, a separate camera tab and Wallet screen.
- A generic template, a developer's personal redesign, or a technical POC skin.
- Blank/grey placeholder previews as the final screen appearance.

Glass is a material treatment, not a mandate: use opaque surfaces when readability, accessibility, contrast, rendering performance or content clarity requires it. Such local material choices must preserve the approved overall visual identity.

## 2. Source precedence

When visual sources conflict, use this order:

1. The Project Owner's explicit approved decisions and corrections.
2. The current canonical screen specification and latest approved per-screen corrections (VIS-01–VIS-20).
3. The supplied FYNX 2.0 Reference Images Compilation & Visual Specification (38-page PDF), as source evidence for the referenced screen compositions.
4. The Design System and UI/Navigation/Interaction Contract for shared tokens, responsive rules and interaction behavior.
5. Current runtime screenshots only as evidence of implementation, never as authority to redefine the design.
6. Old FYNX screenshots, generic showcase artwork, external app examples and technical prototypes are research/history only; they do not override the approved design.

A screenshot is a visual reference, not proof of feature completion. A screen description is not proof that an image exists. A generated mockup is not production runtime evidence.

## 3. Reference asset findings and reconciliation

The Project Owner's 38-page **FYNX 2.0 Reference Images Compilation & Visual Specification.pdf** is available in the project working Library. It contains screen imagery and written inspection for the following families:

| Compilation pages | Screen family | Canonical handling |
|---|---|---|
| 1–2 | Notifications (Batch 1) | Reference evidence; use the latest VIS-09 corrections; compact refined row remains a known refinement. |
| 3–4 | Marketplace / Seller Centre entry | Reference evidence; use current VIS-03 and Seller Centre contracts. |
| 5–6 | Settings and account preferences | Reference image exists; current VIS-12 written contract governs corrected layout. |
| 7 | Create Studio / Camera capture | Reference image exists; reconcile VIS-13 wording and corrections with this image. |
| 8–9 | Edit & Compose / media composer | Reference image exists; reconcile VIS-14 wording and corrections with this image. |
| 10–11 | Cart | Reference evidence; VIS-15 governs current behavior. |
| 12–13 | Checkout and Payment | Reference evidence only; all money movement remains separately provider/legal gated; VIS-16 governs. |
| 14–15 | Orders and Tracking | Reference evidence; VIS-17 governs authoritative state and safety. |
| 16–17 | Marketplace Shopfront | Reference evidence; VIS-18 governs canonical seller data. |
| 18–19 | Groups and Communities | Reference evidence; VIS-19 governs membership and moderation. |
| 20–21 | Search Results and Filters | Reference evidence; VIS-20 governs permission-aware search. |
| 22–23 | Home Feed | Reference evidence; VIS-01 and its corrections govern. |
| 24–25 | Discover | Reference evidence; VIS-02 and its corrections govern. |
| 26–27 | Marketplace | Reference evidence; VIS-03 and its corrections govern. |
| 28–29 | Product Details | Reference evidence; VIS-04 and its corrections govern. |
| 30–31 | Original Create Post | Historical capability reference; VIS-05 plus the single Create Studio workflow decision govern. Do not create a second composer. |
| 32–33 | Messages Inbox | Reference evidence; VIS-06 and the latest Messages contract govern. |
| 34–35 | FYNX AI Assistant | Reference evidence; VIS-07 and AI scope/consent rules govern. |
| 36–38 | Seller Centre, Notifications, Profile and shared patterns | Reference evidence; VIS-08–VIS-10 and current route/data contracts govern. |

**Important discrepancy found:** the current Design System says the selected references are VIS-01–VIS-14, while the canonical screen specification contains VIS-01–VIS-20. The Design System also says Settings, Create Studio/Camera and Edit & Compose have no generated image confirmed, although the supplied compilation contains visual examples for these screen families on pages 5, 7 and 8. The screen catalogue's asset/status wording must be reconciled against this evidence; do not silently discard the images or claim a more recent approval than the records prove.

**Asset custody gap:** the reference compilation and the side-by-side `reference-vs-updated-preview.jpg` comparison are present in the Project Owner's working Library but are not currently committed as binary assets in this repository. The repository must ultimately contain the approved source images/PDF, a stable asset manifest and checksums under `docs/assets/visual-reference/` (or an approved equivalent) so every contributor and CI job can use the same version. Until that transfer is complete, cite the exact Library filename/page and do not claim that all visual source assets are version-controlled.

The side-by-side comparison is an audit artifact, not a new design authority: its approved reference panels are the target; grey/blank updated-preview panels are incomplete placeholders and must never be accepted as the final FYNX interface.

## 3.1 New owner-supplied Home and Discover references (2026-12-13)

The Project Owner supplied two additional full-screen references on 2026-12-13. These are now the primary visual references for VIS-01 Home and VIS-02 Discover, ahead of the older watermarked Home/Discover screenshots and the corresponding pages in the 38-page compilation where their compositions differ.

| Screen | Uploaded source | Dimensions | SHA-256 | Repository target (binary not yet committed) |
|---|---|---:|---|---|
| VIS-01 Home | `22937.jpg` | 864 × 1536 | `6d6449f856b1e99d5d871c687da73cac95e01c01b956a6a275f1549d1633de2f` | `docs/assets/visual-reference/home-dashboard-owner-reference-2026-12-13.jpg` |
| VIS-02 Discover | `22938.jpg` | 864 × 1536 | `dea9b8d43aeef4c1d2cb48495057b476aaf0d61f7fe46b766e07bd42ccbbcfef` | `docs/assets/visual-reference/discover-owner-reference-2026-12-13.jpg` |

The exact layout, component order, relative proportions, aspect ratios, interactions and no-fake-data rules are recorded in `docs/FYNX_HOME_DISCOVER_REFERENCE_LAYOUT_CONTRACT.md`. Treat that contract and the original uploaded images as a single reference set. The two source files were inspected directly and their hashes recorded; **the target repository paths above are not yet present**. Do not claim binary custody or CI availability until the exact files are committed and hash-verified.

The Home reference specifically requires Stories → AI Assistant → shortcut chips → Featured Local Businesses → shoppable social post → compact Marketplace handpicked product cards. The Discover reference specifically requires Marketplace/category filters → Trending Topics → portrait Trending Reels & Live → Nearby Businesses & Shops → Curated Collections & Picks. Their exact order and relative card geometry must not be flattened into generic feed grids.

## 4. Per-screen implementation rule

Before implementing or materially changing a screen, the owning workstream must record:

1. Canonical VIS ID and stable route ID.
2. Exact source image filename and compilation page (or an explicit **written-spec-only** status).
3. Approved screen purpose, content hierarchy and region order.
4. Component/control inventory and every visible control's real destination/action.
5. Responsive constraints, safe areas, scroll/sticky behavior, keyboard and navigation/back behavior.
6. Loading, empty, error, retry, offline, permission-denied, disabled and success states as applicable.
7. Exact design tokens used; do not guess hex colours, radii, spacing or pixel dimensions from a rendered image.
8. Accessibility semantics, text scaling, contrast, touch targets and motion behavior.
9. Data/API/auth/privacy requirements and the owning backend contract.
10. Screenshot comparison and interaction-test evidence from the exact tested commit.

Do not build from memory, a partial screenshot, a POC placeholder, or an old FYNX screen. Open the source reference and current screen contract before changing layout.

## 5. Runtime visual acceptance

A screen passes visual acceptance only when all applicable checks are evidenced:

- Exact integrated commit and build identity recorded.
- Screenshot from the running app, not a mockup or static prototype.
- Comparison against the selected reference at equivalent viewport/content scale, with intentional responsive differences documented.
- Reference device OPPO A5 CPH2727 tested for compact Android behavior; also use the supported Android emulator/device matrix and iOS simulator/device evidence.
- No clipped controls/text, duplicate titles, off-screen primary actions, overlapping system bars, broken scroll/keyboard behavior, unexplained blank regions or inconsistent spacing.
- All visible controls work end-to-end; disabled/unavailable features are honestly represented.
- Loading/error/offline/empty/success states are verified, not just the happy-path screenshot.
- TalkBack/VoiceOver, text scaling, contrast, touch targets and reduced motion are checked as applicable.
- Visual regression tests and screenshots are stored against the exact commit.

A screenshot can pass visual comparison while the feature still fails functional, privacy, security or operational acceptance. Both are required.

## 6. Change control

No contributor may independently change the approved brand direction, tab order, major screen composition, Marketplace positioning, Create flow, component language or shared design tokens.

- A defect correction that restores the approved design may be made within task ownership and documented.
- A responsive adaptation is allowed when it preserves the same hierarchy and interaction intent; record the breakpoint and evidence.
- A material visual/product change requires a documented proposal, impact analysis and Project Lead/Owner approval according to the decision rules.
- If a reference is ambiguous or missing, record the exact ambiguity and use the approved design system without inventing a new visual direction. Escalate only the decision that cannot be resolved from existing approval.

## 7. Phase-wide enforcement

This contract applies to every phase and every platform, not just P3. Each phase readiness review must verify that visual source assets, screen contracts, tokens, responsive states, accessibility and screenshot evidence are available for the features it will build. Each phase exit review must compare the running implementation against the approved reference set.

A feature cannot be marked complete because a screen merely resembles the reference. A phase cannot close while required screens use placeholder layouts, the wrong theme/navigation, missing controls or unverified responsive behavior.

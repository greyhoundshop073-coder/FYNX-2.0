# FYNX 2.0 — Screen Implementation and Visual Handoff Standard

**Document ID:** UX-DEV-001  
**Status:** Governing handoff standard — per-screen specification population and visual acceptance remain in progress  
**Version:** 0.1 · 2026-12-11  
**Purpose:** Ensure every future chat or developer builds the same intended screen, with the same hierarchy and control placement, instead of improvising layout.

## 1. Source precedence for visual work

1. Current Project Owner-approved reference image and recorded corrections.
2. Canonical Connected Product, Screen and Interaction Specification.
3. Design System tokens and UI Navigation/Interaction Rules.
4. Approved route and product decisions.
5. External examples are inspiration/research only and cannot override FYNX references.

If an image conflicts with an explicit approved correction or accessibility requirement, record the conflict and follow the approved correction. Never silently move controls or invent a new layout.

## 2. Mandatory screen specification

Every screen/route MUST have a screen ID and include:

- Name, purpose, owning feature/module, status and reference-image ID/version.
- Primary persona, authentication/role/permission preconditions.
- Entry routes, parent route, back destination and deep-link behavior.
- Exact top-to-bottom content order and left-to-right order within each region.
- App bar: back/close position, title owner, subtitle, right-side actions and overflow behavior.
- Every component/control: stable component ID, label/icon, location, size token, alignment, spacing token, visual priority, enabled/disabled/pressed/loading state and accessibility name.
- Scroll regions, sticky elements, safe-area behavior, keyboard resize/pan behavior and bottom navigation visibility.
- Data source, loading skeleton, empty state, stale/offline state, error/retry and success state.
- Tap/long-press/swipe/submit behavior, confirmation/destructive behavior and resulting route/state.
- Responsive behavior for compact/regular/expanded widths, dynamic text, localization and orientation/window changes.
- Analytics/privacy event policy, moderation/report/block behavior where relevant.
- Acceptance criteria and screenshot/device evidence.

A title or action must have one owner. Do not duplicate app-bar titles inside content. One primary action per task region unless the journey explicitly requires more.

## 3. Placement notation — no ambiguous “put it somewhere”

Describe layout using named regions and constraints, not raw absolute screenshot pixels.

| Region | Default responsibility |
|---|---|
| System/safe area | Status/navigation bars and insets; content never obscures critical system UI. |
| Top bar | Back/close on left; one title owner; contextual actions on right. |
| Primary content | Ordered sections and cards, aligned to shared screen gutters. |
| Inline action | Adjacent to the object it affects. |
| Sticky task action | Bottom of focused task screen only when needed; clears keyboard and gesture inset. |
| Bottom navigation | Only approved tab roots/browse surfaces; exact five destinations and order. |
| Floating action | Only when justified by task hierarchy; must not obscure content or other controls. |

For each control, specify anchor (start/end/top/bottom/center), alignment, order, spacing token, width behavior (wrap/fill/fixed only if justified), min/max size, scroll/sticky behavior and responsive reflow. “Right side” means logical end in the current locale; RTL behavior must be defined if supported. Do not use device-pixel coordinates as implementation constraints.

## 4. Component and interaction inventory

Create a per-screen inventory table:

| Order | Component ID | Region/anchor | Content/data | Action | Destination/state | Permission | Accessibility | Test ID |
|---|---|---|---|---|---|---|---|---|

Every visible control must map to an actual action or be explicitly decorative/non-interactive. No decorative button styling for inert controls. Icon-only controls require accessible labels and test IDs. Touch targets follow the Design System minimums. Destructive actions require confirmation and clear consequence.

## 5. Screen state contract

Every data-driven screen documents:
- Initial/loading and skeleton layout.
- First-use empty state with next useful action.
- Populated state and pagination.
- Refresh and stale-data behavior.
- Offline and reconnect behavior.
- Permission denied, account restricted and unavailable/deleted target.
- Validation errors and server errors with retryability.
- Success/confirmation and undo where safe.
- Partial content/dependency failure.
- Long text, no avatar/image, broken media and large result sets.

Keep layout stable across states so controls do not jump unexpectedly. Preserve drafts/form values on recoverable failure.

## 6. Cross-screen consistency

- The same product, shop, user, post, conversation and order use canonical IDs and consistent names/visual identity everywhere.
- A product card opens the same product identity; chat context opens the same shop/product/order; order cards open the canonical order route.
- Navigation return restores the source screen's scroll/filter/draft state where safe.
- Header, avatar, card, chip, button, typography, spacing and icon patterns use shared components/tokens.
- Do not introduce a new destination if an existing route can fulfill the task.
- The five-tab shell order and Marketplace/Seller Centre placement remain fixed by approved navigation decisions.

## 7. Reference comparison and approval

For every screen, store a traceable reference mapping and before/after screenshots. Compare hierarchy, alignment, spacing rhythm, content density, typography, imagery crop, control placement and scroll/sticky behavior. Differences must be listed, justified and approved. The reference compilation does not provide exact pixel measurements; derive responsive constraints from the Design System and validate on target devices.

A screenshot alone is insufficient: also test interaction, navigation, accessibility and real data states. A visual match with fake controls is not accepted; functional correctness with materially incorrect placement is not accepted either.

## 8. Required handoff packet per screen

The owning chat must hand over:
- Screen ID and feature IDs.
- Reference image ID and approved corrections.
- Route ID and route contract.
- Component inventory and layout/placement description.
- Interaction/state matrix.
- Data/API/event dependencies.
- Permissions/privacy/moderation.
- Acceptance/test IDs.
- Screenshot set and device metadata.
- Exact branch/commit and known limitations.

The next workstream must read this packet and verify the referenced commit before continuing.

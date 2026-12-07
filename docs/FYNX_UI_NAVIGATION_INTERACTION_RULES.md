# FYNX 2.0 — UI, Navigation and Interaction Contract
Status: Governing product UX rules. Adapted from old FYNX Master UI Guidelines, Navigation & Visual Continuity Rules, interaction-positioning-rules.md, and the user's FYNX 2.0 mirror-glass direction.

## 1. Visual identity
- FYNX 2.0 uses a clean premium mirror-glass visual language: silver/white/soft metallic surfaces, restrained translucency, subtle highlights/borders, controlled shadows and strong readable contrast.
- The previous FYNX dark navy / blue-black with blue and violet accents remains useful brand reference material, but it is not permission to copy the old UI wholesale. Final FYNX 2.0 color tokens must be consolidated and approved in the design system.
- Glass is a material treatment, not a requirement for every surface. Use opaque surfaces wherever readability, accessibility, performance or content clarity requires.
- Product photos, message content and primary information must remain visually dominant over decorative effects.
- Professional consistent icons; no emoji as primary feature icons.
- One design-token system only. Do not create duplicate themes or feature-specific visual identities.

## 2. Layout and measurement
- Exactly one primary title/header owner per screen; no repeated screen title inside nested content.
- Define a consistent grid, spacing, typography, line heights, control heights, radii, icon sizes and card image ratios.
- Use responsive constraints and intrinsic sizing, not fixed absolute screen coordinates.
- Align related controls by edge, baseline, height and spacing. No misaligned buttons, clipped text, overlapping controls, unexplained whitespace or content displaced from its intended region.
- Define fixed, sticky and scrollable areas explicitly. Content must scroll behind neither the keyboard nor fixed navigation/actions.
- Respect status/navigation bars, display cutouts, rounded corners, gesture regions and iOS safe areas.
- Design loading, empty, error, retry, success, offline, permission-denied and disabled states.
- Avoid clutter, repeated labels, competing banners and redundant actions.

## 3. Adaptive screen support
Use available window dimensions, density, font scale and safe areas rather than device-brand detection. Define compact, medium and expanded layouts; recompute on rotation, split screen, fold/unfold and window resizing where supported. Test representative small, standard and large Android phones, small/large iPhones, tablets/foldables where in scope, text scaling, display zoom, keyboard, portrait and supported landscape. It is not credible to claim every handset was physically tested; combine representative devices, emulators, screenshot tests and adaptive layout verification.

## 4. Navigation continuity
- Every detail/secondary/full-screen route has a clear logical return path.
- Back, system back, predictive/gesture back and close actions return to the exact prior logical destination and preserve relevant state/drafts/scroll.
- Avoid unexpected Home jumps, dead ends, loops, duplicate destinations, excessive taps and unnecessary reloads.
- Deep links and notifications open the exact relevant destination, not merely Home.
- Check keyboard, insets, bottom navigation, floating actions, dialogs, sheets, camera overlays, z-order and touch interception.
- Keep a route matrix recording entry, destination, back behavior, state restoration, loading, overlay dismissal, theme and failure path.

## 5. Product positioning rules carried forward
- Home Create is currently approved for exactly three entries: Post, Status and Marketplace. Do not add Groups, generic Camera/Media or Wallet/Money Planner there unless a recorded product decision changes this.
- Status is a dedicated temporary-sharing flow: Status area → My Status/Add Status → Text/Photo/Video/Voice (voice subject to final release scope) → preview/edit → audience/privacy → share → viewer → reply/reaction; owner views/interactions use real data.
- Chat is conversation-first; composer remains attached to the conversation, with attachments and secondary actions around it.
- Profile is identity plus the person's own authorized content. Normal posts remain distinct from Marketplace listings. Business surfaces appear only when genuine business identity/content data exists. Do not add Reposts/Likes tabs merely because another app has them.
- Private/friends-only posts do not become public when opened from a profile.
- Marketplace is a distinct commercial surface with real seller-owned listings and protected transaction journeys. Do not turn ordinary posts into listings.
- Camera is a shared media capability used within the flow that needs media, not a substitute for Post, Status, Marketplace or chat composition. Flow: capture/select → preview/edit → caption/context → explicit publish/send/save.
- Product-linked chat references the canonical product but chat is not the authority for price, stock or order status.
- Seller Centre is a role-aware workspace, not automatically another consumer bottom tab.

## 6. Reference research rule
Before designing a feature, inspect mature products' interaction conventions for that exact use case, then adapt useful patterns to FYNX. Do not copy competitor branding, fabricate feature parity, add empty tabs, or introduce a feature without real supporting data and a defined user journey.


## 7. Current platform and screenshot fidelity (mandatory)

- FYNX 2.0 is a fresh-start product. Old FYNX screens, screenshots, visual dimensions, device profiles and styling are not the visual baseline and must not be copied. Old materials may be inspected only for functional evidence and classified ADOPT / ADAPT / REJECT / INVESTIGATE under the engineering rules.
- Build against current stable, officially supported Android and Apple SDKs and documented APIs compatible with the selected framework and supported OS range. Pin toolchains, avoid deprecated APIs, and re-check Google Play target API requirements and Apple platform guidance before release. Do not assume beta APIs are production-ready.
- Respect Android edge-to-edge/system-bar insets, display cutouts, gesture and three-button navigation, adaptive window sizes and fold/unfold. Respect Apple safe areas, Dynamic Island, Dynamic Type, size classes and current platform conventions.
- Screenshots must come from current named Android Emulator and Xcode Simulator device profiles, with profile, OS/runtime, logical resolution, density/display scale, font scale, orientation and navigation/safe-area settings recorded. Include compact, standard and large profiles; add foldable/tablet profiles where supported.
- Never use an arbitrary old/small emulator screenshot as the reference for all devices. Never stretch/crop screenshots to make mismatched layouts appear aligned. Review at native dimensions and validate on representative physical devices.
- No screen passes visual review solely because it resembles a reference screenshot. It must adapt correctly to available window dimensions, safe areas, text scale, keyboard, system UI and real device proportions, with no clipping, drift, overlap or unexplained whitespace.

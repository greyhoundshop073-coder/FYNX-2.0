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
- If a Home Create shortcut is presented, its approved destination set is limited to Post, Status and Marketplace; do not add Groups, generic Camera/Media or Wallet/Money Planner without a recorded product decision. Whether and how this shortcut remains on Home is still part of DEC-034 and must be reconciled before Phase 1 lock.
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


## 7. FYNX 2.0 selected navigation and Create-flow reconciliation
The Project Owner has selected the five-tab order Home | Discover | Create | Messages | Me. Marketplace is not a sixth tab; it is prominent inside Discover and linked from Home product cards and shop/profile surfaces. Seller Centre is inside Marketplace.

The newer selected screen references include Create Studio/Camera and Edit & Compose. DEC-034 now agrees one canonical flow: Create Studio → choose Post, Status or Marketplace Listing → capture/select → Edit & Compose → destination-specific review and publish. The bottom Create tab is the canonical entry. Any Home shortcut, if later approved, must deep-link into this same flow and must not create a second composer or camera. The presence, placement and exact presentation of a Home shortcut are not decided by DEC-034; do not add one to the canonical screen until P1-001/P1-004 records an explicit approval.

The original single-step Create reference remains a source of useful capabilities (caption, hashtags, mentions, location, audience, product tagging and structured listing entry). These capabilities must be mapped into the camera/editor/listing flow; do not keep two competing publishing systems.

For VIS-13 and VIS-14, Next is disabled until media exists. The editor has one unambiguous forward/publish sequence. Camera, editor, Settings, Notifications, Open Chat, AI Assistant, Seller Centre, Product Details and transaction/deep-workflow routes do not show the main five-tab bar unless a specific approved route contract says otherwise.

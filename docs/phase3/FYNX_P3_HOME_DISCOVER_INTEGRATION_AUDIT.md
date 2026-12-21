# FYNX 2.0 — P3 Home and Discover Integration Audit

**Status:** Project Lead investigation in progress; this is a source-level audit, not feature acceptance.
**Branch:** `project-lead/p3-coordinated-delivery-2026-12-17`
**Audit baseline:** `0b5e882d32e3ae85958fb198f1c45a19e4e4e19d` (latest source head at initial audit recording; refresh before subsequent edits)
**Scope:** VIS-01 Home, VIS-02 Discover, P3 social/content integration, and dependencies that must not be hidden by screen completion.

## 1. Governing decisions and contracts

- DEC-010: exactly five tabs — Home | Discover | Create | Messages | Me. Marketplace remains within Discover and contextual routes.
- DEC-049: approved pearl-white/silver visual authority and proactive completeness responsibility.
- DEC-050 and `docs/FYNX_HOME_DISCOVER_REFERENCE_LAYOUT_CONTRACT.md`: Home is the personal social space; Discover is broad exploration. Home may show commerce only when attached to canonical product/collection records; no generic business or product shelves on Home.
- `docs/FYNX_SECURITY_PRIVACY_AI_RULES.md`: backend is authoritative for visibility, relationship, ownership and media access.
- `docs/FYNX_ENGINEERING_AND_DELIVERY_RULES.md`: every visible control and user journey must connect end to end; loading, empty, error, offline, retry, accessibility and recovery are part of the feature.
- `docs/phase3/FYNX_PHASE3_READINESS_ASSESSMENT.md` and `FYNX_P3_INDEPENDENT_COMPLETENESS_REVIEW.md`: exact-head, multi-account, privacy, safety, media and device evidence are required.

## 2. Corrections made in this audit increment

1. Removed Home's generic **Quick shortcuts**, **Featured Local Businesses** and **Marketplace picks** shelves. These duplicated Discover's broad exploration responsibility and conflicted with the current Home/Discover contract.
2. Home now follows the approved visible order: **For You / Following → Stories → FYNX AI Assistant → Social feed**.
3. Renamed the feed section from “Social feed & shoppable posts” to “Social feed”; the current post API does not support canonical product/collection attachment, so calling the whole feed shoppable was an unsupported claim.
4. Added explicit Home feed states for loading, signed-out, session-restoring, unsupported web preview, service error and empty feed. The error state now has a real retry action.
5. Updated Home layout tests, five-tab shell regression tests and the browser preview smoke contract to reject the duplicate Home shelves and verify the honest unsupported state.
6. Removed duplicate shop/product placeholder cards from Discover and replaced each collection with one clear, honest empty state.
7. Marked category chips without an implemented filter route as disabled, visually subdued, and non-button accessibility elements; only the Marketplace destination remains actionable.
8. Updated the Discover preview smoke checks to reject active-looking unavailable filters and duplicate empty cards.
9. Reconciled the P3 task acceptance tracker with the corrected Home responsibility and the remaining data/provider dependencies.

These changes are source edits. Their acceptance still depends on exact-head CI and visual/runtime review.

## 3. Current data-path findings

### Home social feed

Current path:
`HomeScreen → useContentFeed → identityTokenStore → listContentFeed → GET /api/v1/content/feed → ContentController → ContentService.feed → hydratePost`.

Verified capabilities:
- Server-owned feed visibility and block/follow filtering.
- For You / Following query mode.
- Stable keyset pagination using `(created_at, id)`.
- Client pagination deduplication, stale-request protection and load-more retry.
- Post detail route with comments, reactions, save, share and report actions.
- Home feed error retry was added in this increment.

Confirmed contract gaps:
- `ContentPost` exposes `authorId`, but no creator username, display name, account type or avatar identity. Home therefore cannot render the required author identity.
- The post response has no author timestamp display contract beyond `createdAt`; the current Home card does not show the timestamp/audience in a complete author header.
- Media is represented only by `mediaIds`. The current mobile feed cannot obtain an authorized, short-lived/private media delivery reference from the gated media pipeline, so it correctly does not render the bytes.
- There is no canonical product/collection attachment in the post schema, create/update API or response. The current feed cannot truthfully render a shoppable card or price.

Required treatment:
- Creator identity must be resolved through a profiles-owned public identity contract, not by letting the content module query the profiles table directly. Any shared `SocialAccess` contract extension needs explicit cross-module coordination and tests for private profiles, blocked users, deleted users and batch lookup.
- Media remains unavailable until P2-005 provider, inspection, authorization, retention and deletion requirements pass. Media IDs alone are not media delivery.
- Product tagging must use canonical Marketplace product/collection identity and ownership rules. This dependency belongs with the approved Marketplace phase; do not add a second product table or fabricate product data in P3.

### Stories

- Stories have authenticated list/view/reply/reaction endpoints and server-side expiry/visibility checks.
- Story records expose author IDs and media IDs; story creator identity and private media delivery remain dependent on the same profile/media contracts.
- Verify expiry across API reads, cached/deep-linked views, deletion and media grants; unit/source presence alone is not acceptance.
- Public UGC remains fail-closed until policy acceptance and operational moderation/support controls are approved and verified.

### Discover

Current visible hierarchy is Marketplace/category chips → Trending Topics → Trending Reels & Live → Nearby Businesses & Shops → Curated Collections & Picks, followed by people/community/saved-post panels.

Confirmed live data currently available:
- Trending hashtags use the content service for signed-in native users.
- Profile and community discovery have their own APIs and are secondary panels.

Confirmed gaps:
- No real reels/video discovery or live-session service is connected.
- No verified business/shop discovery or rating/review source is connected.
- No canonical product catalogue/collection source is connected.
- Search is explicitly unavailable; microphone and filter affordances must remain disabled until real search/voice/filter contracts exist.
- Marketplace is the only currently actionable category chip. Other category chips are static, not interactive controls; do not describe them as working filters.
- Reels/Live remain explicit empty media states. Shop and product sections now use a single empty state rather than duplicated placeholder cards. Static category labels are disabled, not working filters.

Required treatment:
- Do not populate these sections with fixture-like or invented creators, shops, products, prices, ratings, views or live sessions.
- Marketplace catalogue/shop/product integration must be completed in its owning phase against canonical listing/product identities and seller authorization.
- Search must implement permission-aware entity search, pagination, ranking, rate limits, query privacy and error/retry behavior before the search field is enabled.
- Reels/Live requires an approved media delivery/playback and live-session capability, moderation and reporting, age/safety controls, rights review and operational ownership before activation.

## 4. Cross-cutting completeness matrix

| Area | Current assessment | Evidence still required |
|---|---|---|
| Product hierarchy / navigation | Corrected in source; automated validation pending on latest head | Exact-head preview, owner reference comparison and physical OPPO A5 review |
| Feed data and pagination | Backend/client foundation exists | Multi-account privacy matrix, concurrency/duplicate/retry tests and real journey evidence |
| Creator identity | Incomplete | Profiles-owned safe identity summary contract, privacy tests and UI presentation |
| Media | Provider-gated / incomplete | Private storage, inspection, signed delivery, deletion/retention, upload recovery and device tests |
| Shoppable posts | Not implemented in P3 contract | Canonical product/collection attachment and seller/product authorization in Marketplace phase |
| Stories | Core API/UI exists | Identity/media integration, expiry/cache/deep-link tests, audience matrix and device acceptance |
| Discover trends | Hashtag API exists | Dynamic topic ranking/localization, abuse protection and empty/error/offline tests |
| Discover reels/live | Missing data/service | Approved playback/live service, media rights, safety/moderation and performance evidence |
| Discover shops/products | Missing data/service | Verified business and canonical catalogue/collection APIs, seller trust and price/stock freshness |
| Search and filters | Gated/unavailable | Permission-aware search contract, taxonomy, filters, voice decision, privacy and route tests |
| Accessibility | Partial source-level controls | TalkBack/VoiceOver, text scaling, contrast, focus, touch-target and reduced-motion evidence |
| Reliability | Feed retry/load-more exists | App foreground/reconnect refresh, offline/stale policy, request cancellation and service-outage tests |
| Operations / safety | UGC fail-closed | Staffed moderation/support, policy URLs/version, rate limits, IP/CSAM escalation and incident runbooks |
| Scale / cost | Not yet measured | Representative workload model, query plans, payload budgets, rate/abuse load tests and cost ownership |

## 5. Dependency and ownership boundaries

- **P3-003 / P3-007:** social feed contract, creator identity, audience/privacy, post lifecycle, pagination, interactions and end-to-end regression.
- **P2-005 carry-forward:** private media provider, scanning/inspection, delivery, retention and deletion. P3 media capabilities remain gated until evidence passes.
- **P3-004:** Stories audience, expiry, viewer/reaction/reply and privacy lifecycle, dependent on profile/media contracts.
- **P3-005:** group membership/roles/invitations/moderation; no realtime group chat (P4).
- **P5 Marketplace scope:** canonical products, collections, shops, listing/price/stock and product tagging in social posts. No duplicate catalogue schema in P3.
- **Search platform scope (SRCH-001–003):** universal permission-aware search and filters; no active search control until implemented.
- **P3 safety gates:** public UGC publishing remains fail-closed; no bypass through UI or test fixtures.

## 6. Next implementation sequence

1. Complete exact-head validation for the Home hierarchy and feed-state correction.
2. Coordinate the Profiles-owned creator identity summary contract with the Content module before changing shared interfaces; define privacy behavior and batch semantics first.
3. Complete Home post presentation only after creator identity is available; retain no media preview until approved private delivery is real.
4. Keep product attachment out of the P3 feed schema until canonical Marketplace product/collection contracts are owned and approved in the Marketplace phase.
5. Run the P3 cross-account/privacy, block/unfollow, deletion, moderation, accessibility, offline/retry and device matrix against the integrated candidate.
6. Keep every missing provider, legal, operational or physical-device requirement explicitly gated in the acceptance tracker.

## 7. Acceptance status

This audit is **not** a P3 completion certificate. The Home hierarchy correction is a bounded source correction. Creator identity, media delivery, shoppable product attachment, Discover catalogue/business/video/search services, full accessibility and operational UGC readiness remain incomplete or gated as described above.


## Project Lead correction — exact integrated candidate review (2026-12-20)

The earlier audit sections record the initial audit baseline and must not be read as a description of the current source head.

At `a0877e1ed0074818a6e8ffcde0d6bdff81c4b1fa`:
- Creator identity is now resolved through the Profiles-owned `SocialAccess.getPublicIdentitySummaries` contract. It returns minimal identity fields and suppresses identity across either-direction block relationships. Content does not query Profiles tables directly.
- The Home social-feed section is no longer described as shoppable. No product/collection attachment exists in the P3 post contract; Marketplace product tagging remains dependent on canonical Marketplace listing and seller-authorization contracts.
- Stories now have explicit loading, signed-out, empty and failed states with retry. Deep-link opening fetches the requested Story and relies on server visibility and expiry checks.
- Community invite/join flows now check block relationships; invite owner lookup is performed only after manager authorization. Join-decision notification delivery is suppressed across block relationships.
- Mention notification fan-out is constrained to the post's actual audience; private posts do not generate mention notifications.
- The current Home/Discover preview and 59 specification wireframes were rendered by CI; Android APK compile/emulator launch and iOS simulator build/launch passed on the exact source head.

Exact-head evidence: [full PR validation #50533538983](https://github.com/greyhoundshop073-coder/FYNX-2.0/actions/runs/50533538983) — 14/14 required jobs passed; [push validation #50533534885](https://github.com/greyhoundshop073-coder/FYNX-2.0/actions/runs/50533534885) — backend 31 suites / 261 tests, PostgreSQL backup/restore, secret-history scan and live health round trip passed.

Still not implemented/accepted: real private media storage and trusted inspection; Reels/Live service; verified shop/product catalogue and ratings/reviews; permission-aware universal search and working category filters; public UGC operational moderation and support; complete data-rights intake; full cross-account privacy/device/accessibility matrix; and physical OPPO A5 acceptance. Keep the empty/gated states. Do not create fake data or claim these services are live.

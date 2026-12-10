# FYNX 2.0 — Route Behaviour Traceability Matrix

**Phase:** Project Lead specification work. **Status:** DRAFT — derived from P1-003; Owner approval pending. **Source:** docs/phase1/P1-003-ROUTE-REGISTRY.md on project-lead/complete-feature-behaviour-spec.

## Purpose
This matrix enumerates every canonical route row in P1-003 and links it to its route identity, parent, authentication/capability gate and owning feature. It supplements (does not replace) the feature-level behavior contracts in docs/FYNX_2.0_COMPLETE_FEATURE_BEHAVIOUR_SPECIFICATION.md. P1-003 is authoritative for paths and navigation. Never add a second route for an existing concept merely because it is reached from another surface.

## Count reconciliation
The canonical registry contains **143 route entries**: AUTH 12, HOME 8, DISC 7, MKT 16, CRT 10, MSG 10, ME 30, BUS 13, GLO 12, SHR 6 and ADM 19. The previously reported 143 count is therefore correct for canonical registry rows. A broader text-token scan found 181 distinct route-like IDs because it also counted IDs repeated in diagrams, aliases and cross-references (including RT-* references); those are not 181 canonical route rows. Do not count references as routes. Any RT-* items must be classified separately against the owning operational/test specification and are not added to the 143 canonical route count unless P1-003 formally adds them.

## Route families — shared behaviour

| Family | Required behavior |
|---|---|
| AUTH-* | Unauthenticated/authentication flow; validate inputs; preserve safe return target; session and verification checks server-side; errors do not enumerate accounts. |
| HOME-* | Authenticated social surface; enforce post audience and relationship rules; preserve feed/comment scroll and drafts; reactions are reversible and server-confirmed. |
| DISC-* | Discover/search surface; permission-filter before ranking; preserve query/filter/scroll; cancel stale requests; no private snippets or inferred location. |
| MKT-* | Marketplace surface; canonical listing/shop identity; authoritative price/stock; clear availability and seller context; GATED purchase actions remain disabled server-side. |
| CRT-* | Creation workflow; one canonical composer; progressive permissions; autosave; preview before publish; resumable media; unsaved-work protection. |
| MSG-* | Participant-only messaging; server sequence and delivery state; retry without duplicate; attachments scoped; back restores inbox/conversation context. |
| ME-* | Authenticated personal hub/settings; object-level ownership; changes persist with truthful status; sensitive actions require reauthentication; wallet movement gated. |
| BUS-* | Seller-only workspace; role check every action; actionable order/listing/inventory states; non-seller routed to onboarding; payment controls gated. |
| GLO-* | Transient overlay/sheet; does not create duplicate destination or lose origin; dismiss returns to exact origin; permissions and target authorization rechecked. |
| SHR-* | Public limited landing; expose only public fields; sign-in handoff to canonical authenticated route; private/deleted targets show safe unavailable state. |
| ADM-* | Staff/Owner administrative surface; capability checked server-side before rendering and every action; least-privilege data; step-up/approval and immutable audit for sensitive changes. |

### People discovery and sharing — route reuse (proposed)

The People Discovery / QR / invitation proposal is a behavior extension of existing routes, not a new route family:

| Existing route | Reused behavior | Feature contracts |
|---|---|---|
| DISC-001 / DISC-005 | Discover hub and People suggestions | SRCH-002/003, SOC-003, SOC-007 |
| DISC-002 / DISC-003 | Username and permitted phone lookup through universal search/results | SRCH-001/002/003, ID-002/003, SAF-003 |
| MSG-001 / MSG-006 | Messages Inbox → New message / Add People picker | MSG-001, SRCH-002/003, ID-002, SOC-007 |
| ME-001 / ME-002 / SHR-004 | My Profile, canonical public profile and signed-out profile landing; My QR / Share Profile are contextual actions, not duplicate profile routes | ID-002/004, SOC-002, SOC-007 |
| GLO-003 | Native Sharesheet for profile, FYNX invitation and eligible content | SOC-002 |
| SHR-006 | Public short-link resolver for approved share/referral token purposes, only after token-purpose contract is defined | SOC-002, ID-002, CMP-002 |
| GLO-001 / GLO-002 | Notifications and AI Assistant overlays retain origin and route through authorized destinations | NTF-001/002/003, AI-001/002 |

**No new route ID is approved by this proposal.** QR scanning/display can be a subview/action within existing profile or Add People flows. Consumer referral links must not reuse SHR-005, which is currently reserved for staff-invite acceptance. SHR-006 currently describes a generic share-link resolver; extending it to referral-purpose tokens requires an explicit contract and tests before implementation.

**Feature mapping discrepancy to retain for reconciliation:** the P1-003/derived matrix currently maps DISC-005 People suggestions to SOC-004. The Feature Register defines SOC-003 as relationships and suggested connections, while SOC-004 owns post detail/comments/reactions. The proposed canonical mapping is SOC-003 + SRCH-002/003 + SOC-007. Do not silently change the authoritative P1-003 route registry; reconcile and approve the crosswalk before route implementation.

**Release boundary:** username discovery, profile sharing and QR profile resolution are candidates for Release 1 review. Phone lookup remains subject to explicit discoverability choice and privacy/security review. Group invitations remain unavailable while SOC-006 is LATER. AI-004 search/recommendations remains LATER.

## Complete canonical route inventory

| Route ID | Path / surface | Screen | Parent | Auth | Role / capability | Feature owner(s) |
|---|---|---|---|---|---|---|
| AUTH-001 | /welcome | Welcome / value proposition | — | public | — | ID-001 |
| AUTH-002 | /sign-up | Create account | AUTH-001 | public | — | ID-001 |
| AUTH-003 | /sign-in | Sign in | AUTH-001 | public | — | ID-001 |
| AUTH-004 | /verify | Verify identity (contact or code) | AUTH-002 | public | — | ID-001 |
| AUTH-005 | /recover | Recover access | AUTH-003 | public | — | ID-001 |
| AUTH-006 | /recover/reset | Set new credential | AUTH-005 | public (recovery token) | — | ID-001 |
| AUTH-007 | /onboarding/profile | Profile setup | AUTH-004 | auth | — | ID-002 |
| AUTH-008 | /onboarding/interests | Interest selection (feeds Home/Discover) | AUTH-007 | auth | — | SRCH-003 |
| AUTH-009 | /legal/{policyKey} | Policy view + acceptance | — | public or auth | — | CMP-001, CMP-007, CMP-009 |
| AUTH-010 | /legal/reauth | Required re-acceptance gate | — | auth | — | CMP-001 |
| AUTH-011 | /auth/mfa | Step-up verification | — | auth | — | ID-003, SAF-003 |
| AUTH-012 | /age | Age declaration | AUTH-004 | auth | — | CMP-003, CMP-006 |
| HOME-001 | /home | Feed | tab root | auth | — | SOC-001 |
| HOME-002 | /home/p/{postId} | Post detail | HOME-001 | auth | — | SOC-001 |
| HOME-003 | /home/p/{postId}/comments/{commentId?} | Comments (focused) | HOME-002 | auth | — | SOC-001 |
| HOME-004 | /home/stories | Story rail (full screen) | overlay | auth | — | SOC-005 |
| HOME-005 | /home/saved | Saved content | HOME-001 | auth | — | SOC-002 |
| HOME-006 | /home/groups | Groups list | HOME-001 | auth | — | SOC-002, SOC-006 |
| HOME-007 | /home/groups/{groupId} | Group feed | HOME-006 | auth | member | SOC-002, SOC-006 |
| HOME-008 | /home/following | Following feed (filter, not a screen) | HOME-001 | auth | — | SOC-001, SOC-002 |
| DISC-001 | /discover | Discover hub | tab root | auth | — | SRCH-003 |
| DISC-002 | /discover/search | Universal search (overlay) | overlay | auth | — | AI-004, SRCH-001 |
| DISC-003 | /discover/search?q=&type= | Search results | DISC-002 | auth | — | SRCH-001 |
| DISC-004 | /discover/trends | Trends | DISC-001 | auth | — | SRCH-002 |
| DISC-005 | /discover/people | People suggestions | DISC-001 | auth | — | SOC-004, SRCH-003 |
| DISC-006 | /discover/video | Short video feed | DISC-001 | auth | — | SOC-003 |
| DISC-007 | /discover/creators | Creators | DISC-001 | auth | — | SOC-004, SRCH-003 |
| MKT-001 | /discover/market | Marketplace home | DISC-001 | auth | — | MKT-001 |
| MKT-002 | /discover/market/c/{categoryId} | Category listing | MKT-001 | auth | — | MKT-002 |
| MKT-003 | /p/{productId} | **Product detail (canonical)** | varies (§10.3) | auth | — | MKT-003, AI-003 |
| MKT-004 | /discover/market/search?q=&f= | Marketplace search/filters | MKT-001 | auth | — | MKT-002, SRCH-003 |
| MKT-005 | /s/{shopId} | **Shop (canonical)** | varies | auth | — | MKT-004, MKT-010 |
| MKT-006 | /s/{shopId}/reviews | Shop reviews | MKT-005 | auth | — | MKT-015 |
| MKT-007 | /p/{productId}/reviews | Product reviews | MKT-003 | auth | — | MKT-015 |
| MKT-008 | /discover/market/saved | Wishlist / collections | MKT-001 | auth | — | MKT-005 |
| MKT-009 | /discover/market/saved/{collectionId} | Collection detail | MKT-008 | auth | — | MKT-005 |
| MKT-010 | /p/{productId}/compare | Compare | MKT-003 | auth | — | MKT-005 |
| MKT-011 | /cart | Cart | MKT-003 | auth | — | MKT-007 |
| MKT-012 | /checkout | Checkout | MKT-011 | verified | — | MKT-007 |
| MKT-013 | /checkout/complete/{orderId} | Confirmation | MKT-012 | auth | — | MKT-008 |
| MKT-014 | /orders | Buyer orders | ME-001 | auth | — | MKT-008, MKT-014 |
| MKT-015 | /orders/{orderId} | Order detail / tracking | MKT-014 | auth | buyer | MKT-008, MKT-013, MKT-014, WAL-005 |
| MKT-016 | /orders/{orderId}/dispute | Dispute / return | MKT-015 | auth | buyer | MKT-012 |
| CRT-001 | (sheet) /create | Create sheet | overlay | auth | — | CRT-001, CRT-004 |
| CRT-002 | /create/post | Post composer | CRT-001 | auth | — | CRT-003, AI-002 |
| CRT-003 | /create/camera | Camera / gallery | CRT-001 | auth | — | CRT-001 |
| CRT-004 | /create/post/{draftId}/edit | Edit media / caption | CRT-003 | auth | owner | CRT-003, AI-002 |
| CRT-005 | /create/drafts | Drafts | CRT-001 | auth | — | CRT-002 |
| CRT-006 | /create/listing | Listing flow entry | CRT-001 | auth | seller | MKT-009 |
| CRT-007 | /create/listing/{listingId} | Edit listing | CRT-006 | auth | seller | MKT-009 |
| CRT-008 | /create/listing/{listingId}/inventory | Inventory editor | CRT-007 | auth | seller | MKT-009 |
| CRT-009 | /create/shop | Shop creation / onboarding | CRT-001 | auth | — | MKT-004 |
| CRT-010 | /create/shop/verification | Seller verification | CRT-009 | auth | seller | MKT-004 |
| MSG-001 | /messages | Inbox | tab root | auth | — | MSG-004 |
| MSG-002 | /messages/{conversationId} | **Conversation (canonical)** | MSG-001 | auth | participant | MSG-001, MSG-002, MSG-005 |
| MSG-003 | /messages/{conversationId}/details | Conversation details | MSG-002 | auth | participant | MSG-001 |
| MSG-004 | /messages/{conversationId}/media | Shared media | MSG-003 | auth | participant | MSG-001 |
| MSG-005 | /messages/requests | Message requests | MSG-001 | auth | — | MSG-003 |
| MSG-006 | /messages/new | New message (picker) | MSG-001 | auth | — | MSG-001 |
| MSG-007 | /messages/g/{groupId} | Group conversation | MSG-001 | auth | member | SOC-006, MSG-002, MSG-006 |
| MSG-008 | /messages/g/{groupId}/details | Group details | MSG-007 | auth | member | SOC-006, MSG-002, MSG-006 |
| MSG-009 | /messages/search | Conversation/message search | MSG-001 | auth | — | MSG-004 |
| MSG-010 | /messages/{conversationId}/product/{productId} | Product-context thread | MKT-003 | auth | participant | MKT-006 |
| ME-001 | /me | My profile / hub | tab root | auth | — | ID-004 |
| ME-002 | /u/{handle} | **Public profile (canonical)** | varies | auth | — | ID-002, SOC-004 |
| ME-003 | /me/edit | Edit profile | ME-001 | auth | — | ID-002 |
| ME-004 | /u/{handle}/followers | Followers | ME-002 | auth | — | SOC-004 |
| ME-005 | /u/{handle}/following | Following | ME-002 | auth | — | SOC-004 |
| ME-006 | /me/businesses | My businesses | ME-001 | auth | — | BIZ-001 |
| ME-007 | /me/businesses/{businessId}/staff | Staff and capabilities | ME-006 | auth | owner | BIZ-001 |
| ME-008 | /me/switch | Switch identity (personal ↔ business) | overlay | auth | — | ID-004, BIZ-002 |
| ME-009 | /me/wallet | Wallet | ME-001 | verified | — | WAL-001 |
| ME-010 | /me/wallet/ledger | Ledger / transactions | ME-009 | verified | — | WAL-001, WAL-004 |
| ME-011 | /me/wallet/receipt/{entryId} | Receipt | ME-010 | verified | owner | WAL-004 |
| ME-012 | /me/wallet/fund | Fund wallet | ME-009 | verified | — | WAL-002 |
| ME-013 | /me/wallet/withdraw | Withdraw | ME-009 | verified | — | WAL-003 |
| ME-014 | /me/wallet/transfer | Transfer | ME-009 | verified | — | WAL-006 |
| ME-015 | /me/ai | AI conversation history | ME-001 | auth | — | AI-005 |
| ME-016 | /me/ai/{conversationId} | AI conversation | ME-015 | auth | owner | AI-001 |
| ME-017 | /me/settings | Settings root | ME-001 | auth | — | ID-004 |
| ME-018 | /me/settings/account | Account (credential, sessions, devices) | ME-017 | auth | — | ID-003 |
| ME-019 | /me/settings/privacy | Privacy (blocks, mutes, restricted) | ME-017 | auth | — | SOC-007, SAF-001, SAF-003 |
| ME-020 | /me/settings/privacy/data | Data: export, deletion, consent | ME-019 | auth | — | CMP-002, CMP-003, CMP-004, CMP-008 |
| ME-021 | /me/settings/notifications | Notification preferences | ME-017 | auth | — | NTF-003 |
| ME-022 | /me/settings/language | Language and region | ME-017 | auth | — | GLO-001, GLO-002 |
| ME-023 | /me/settings/security | Security (2FA, sessions) | ME-017 | auth | — | ID-003 |
| ME-024 | /me/settings/ai | AI consent and data use | ME-017 | auth | — | CMP-004, CMP-006 |
| ME-025 | /me/settings/accessibility | Accessibility | ME-017 | auth | — | CMP-007, CMP-009 |
| ME-026 | /me/support | Help and support | ME-001 | auth | — | SAF-001 |
| ME-027 | /me/reports | My reports | ME-001 | auth | — | SOC-007, SAF-001 |
| ME-028 | /me/appeals/{appealId} | Appeal status | ME-027 | auth | owner | SAF-002, SAF-003 |
| ME-029 | /me/kyc | Identity verification | ME-001 | auth | — | CMP-005 |
| ME-030 | /me/shop | My shop (redirect to Seller Centre) | ME-001 | auth | seller | MKT-009, BIZ-002 |
| BUS-001 | /seller | **Seller Centre dashboard** | MKT-001 | auth | seller | MKT-009, BIZ-002 |
| BUS-002 | /seller/listings | Listings | BUS-001 | auth | seller | MKT-009 |
| BUS-003 | /seller/listings/{listingId} | Listing detail | BUS-002 | auth | seller | MKT-009 |
| BUS-004 | /seller/inventory | Inventory | BUS-001 | auth | seller | MKT-009 |
| BUS-005 | /seller/orders | Seller orders | BUS-001 | auth | seller | MKT-008, MKT-009, WAL-006 |
| BUS-006 | /seller/orders/{orderId} | Seller order detail | BUS-005 | auth | seller | MKT-008, MKT-009, WAL-006 |
| BUS-007 | /seller/messages | Buyer messages | BUS-001 | auth | seller | MKT-006 |
| BUS-008 | /seller/reviews | Reviews | BUS-001 | auth | seller | MKT-015 |
| BUS-009 | /seller/promotions | Promotions | BUS-001 | auth | seller | MKT-011 |
| BUS-010 | /seller/analytics | Analytics | BUS-001 | auth | seller | MKT-011, BIZ-002 |
| BUS-011 | /seller/settings | Shop settings | BUS-001 | auth | owner | MKT-004 |
| BUS-012 | /seller/verification | Verification status | BUS-001 | auth | seller | MKT-004, BIZ-001 |
| BUS-013 | /seller/ai | Seller AI assistance | BUS-001 | auth | seller | AI-003 |
| GLO-001 | (overlay) | Notification centre | overlay/public surface per P1-003 | auth | — | NTF-001 |
| GLO-002 | (overlay) | AI assistant | overlay/public surface per P1-003 | auth | — | AI-001, AI-004 |
| GLO-003 | (sheet) | Share sheet | overlay/public surface per P1-003 | auth | — | SOC-002 |
| GLO-004 | (sheet) | Report flow | overlay/public surface per P1-003 | auth | — | SOC-007, SAF-001 |
| GLO-005 | (sheet) | Confirm / destructive confirm | overlay/public surface per P1-003 | auth | — | CMP-003 |
| GLO-006 | (sheet) | Image/media viewer | overlay/public surface per P1-003 | auth | — | SOC-003 |
| GLO-007 | (overlay) | Offline banner + retry | overlay/public surface per P1-003 | auth | — | REL-001 |
| GLO-008 | (sheet) | Comments sheet (lightweight) | overlay/public surface per P1-003 | auth | — | SOC-001 |
| GLO-009 | (sheet) | Reaction picker | overlay/public surface per P1-003 | auth | — | SOC-001 |
| GLO-010 | (sheet) | Filter/sort sheet | overlay/public surface per P1-003 | auth | — | MKT-002 |
| GLO-011 | (sheet) | Attachment picker | overlay/public surface per P1-003 | auth | — | MSG-001, MSG-004, MSG-005 |
| GLO-012 | (overlay) | Force-update / maintenance | overlay/public surface per P1-003 | any | — | REL-001 |
| SHR-001 | / | Marketing / entry to app | overlay/public surface per P1-003 | public | — | platform — no feature owner (documented exception, see P1-007-A §6) |
| SHR-002 | /p/{productId} | Product landing (signed-out) | overlay/public surface per P1-003 | public | — | MKT-003 |
| SHR-003 | /s/{shopId} | Shop landing (signed-out) | overlay/public surface per P1-003 | public | — | MKT-004, MKT-010 |
| SHR-004 | /u/{handle} | Profile landing (signed-out) | overlay/public surface per P1-003 | public | — | ID-002, SOC-004 |
| SHR-005 | /invite/{token} | Staff invite acceptance | overlay/public surface per P1-003 | public → auth | — | BIZ-001 |
| SHR-006 | /r/{shortCode} | Share-link resolver | overlay/public surface per P1-003 | public | — | SOC-002 |
| ADM-001 | /admin | Dashboard | Admin shell | staff capability | admin.view | ADM-001, ADM-004 |
| ADM-002 | /admin/users | User search and view | Admin shell | staff capability | user.view | ADM-002 |
| ADM-003 | /admin/users/{id} | User detail | Admin shell | staff capability | user.view | ADM-002 |
| ADM-004 | /admin/sellers | Verification queue | Admin shell | staff capability | seller.verify | BIZ-001, CMP-005 |
| ADM-005 | /admin/listings | Listing moderation | Admin shell | staff capability | listing.moderate | ADM-002, CMP-007, SAF-001 |
| ADM-006 | /admin/cases | Moderation cases | Admin shell | staff capability | case.view | SAF-001, SAF-002 |
| ADM-007 | /admin/cases/{id} | Case detail | Admin shell | staff capability | case.view | SAF-002 |
| ADM-008 | /admin/orders | Orders (read-only financial view) | Admin shell | staff capability | order.view | MKT-008, WAL-004 |
| ADM-009 | /admin/disputes | Disputes | Admin shell | staff capability | dispute.view | MKT-012, MKT-013 |
| ADM-010 | /admin/staff | Staff, roles, grants | Admin shell | staff capability | staff.manage | ADM-001, BIZ-001 |
| ADM-011 | /admin/audit | Audit log | Admin shell | staff capability | audit.view | ADM-003, ADM-005, OBS-002 |
| ADM-012 | /admin/approvals | Sensitive-action approvals | Admin shell | staff capability | approval.view | ADM-003, ADM-004, ADM-005 |
| ADM-013 | /admin/announcements | Announcements | Admin shell | staff capability | announcement.send | NTF-001, NTF-003 |
| ADM-014 | /admin/reports | Operational reports | Admin shell | staff capability | report.view | OBS-001, CMP-010 |
| ADM-015 | /admin/incidents | Incident register | Admin shell | staff capability | incident.manage | OBS-001, SAF-002 |
| ADM-016 | /admin/ai | AI providers, models, evaluations | Admin shell | staff capability | ai.manage | AI-005, CMP-006 |
| ADM-017 | /admin/policies | Policy register | Admin shell | staff capability | policy.manage | CMP-001, CMP-007, CMP-009 |
| ADM-018 | /admin/third-parties | SDK and sub-processor inventory | Admin shell | staff capability | security.manage | CMP-008, OBS-002 |
| ADM-019 | /admin/kyc | KYC review | Admin shell | staff capability | kyc.review (GATED) | CMP-005 |

## Per-route verification contract
For every row above, the implementation and test plan must attach: (1) the canonical route ID to a stable test identifier; (2) entry origins and exact Back/close behavior from P1-003; (3) auth, role and object-level authorization; (4) loading, ready, empty, stale, offline, permission-denied, deleted/private, retry and terminal-error states where applicable; (5) state restoration; (6) accessible labels/focus/touch targets/text scaling/reduced motion; (7) locale behavior; (8) privacy-minimized analytics; and (9) server-side enforcement of CORE/GATED/LATER disposition.

## Important route distinctions
- Create is a sheet over the previously selected tab; it is not a sixth destination or an independent tab stack.
- Marketplace remains prominent inside Discover and contextual Home surfaces; it is not a sixth tab. Seller Centre is nested in Marketplace.
- Product, shop, profile and conversation surfaces use the canonical destinations identified by P1-003. Public share routes are limited landing pages, not duplicate authenticated routes.
- Global overlays are transient and return to their exact origin; the AI Assistant overlay may persist its conversation while the overlay itself remains transient.
- Routes for Stories, Groups, group messaging, calls, advertising, AI shopping assistant and AI voice/search/recommendations retain their LATER release disposition. GATED commerce/wallet/payment routes must remain disabled at server level.
- No Wallet route may imply live funding, withdrawal, transfer, custody, escrow or payout while DEC-020 gates remain closed.

## Status
- [x] 143 canonical P1-003 route rows enumerated.
- [x] Route family and feature-owner crosswalk attached.
- [ ] Add per-route entry-origin/back/state/test IDs after full P1-003 transition matrix and P1-002 artifacts are reconciled.
- [ ] Map each route to approved P1-005 API/event/data contracts.
- [ ] Project Owner review.

**DRAFT — route inventory complete; behavior-to-API/test traceability remains open.**

## Feature-owner mapping discrepancies requiring reconciliation

The Feature column below is reproduced from P1-003 as currently written; it is not silently treated as correct. Cross-check against the canonical Feature Register before implementation:

- **SOC-003/SOC-004:** Feature Register defines feed ranking/following under SOC-003 and post detail/comments/reactions/mentions under SOC-004. P1-001 dependency map calls SOC-003 short video and SOC-004 discovery/ranking; P1-003 DISC-006 maps short video to SOC-003. Owner/Project Lead reconciliation required.
- **SOC-005/SOC-006:** Feature Register defines SOC-005 Stories/status and SOC-006 Groups. P1-001 dependency map reverses the labels; P1-003 story/group routes align with the Feature Register.
- **MSG-002/MSG-005:** Feature Register defines MSG-002 delivery/read/reconnect/search and MSG-005 group membership/roles (LATER). P1-001 dependency map calls MSG-002 group messages (CORE); correct the mapping before scheduling.
- **Marketplace review routes:** P1-003 MKT-006 shop reviews and MKT-007 product reviews currently map to MKT-015; Feature Register places verified reviews in MKT-009. Review-route feature ownership needs correction.
- **Marketplace order/dispute routes:** P1-003 MKT-016 dispute currently maps to MKT-012 alone; Feature Register separates fulfilment/returns/disputes (MKT-008), protected order lifecycle (MKT-013), delivery/pickup (MKT-014), provider reconciliation (MKT-016) and payment reversals (PAY-002/WAL-006). Map each route to only the feature contracts it actually exercises.
- **Route ID vs feature ID:** matching prefixes/numbers do not imply identical meaning. The route ID is a destination identifier; the Feature column is the owning feature mapping. Never conflate them.

No route IDs are renamed here. Update the source P1-003 Feature column only after the Project Lead confirms the corrected mapping and the Project Owner approves any scope/meaning change.
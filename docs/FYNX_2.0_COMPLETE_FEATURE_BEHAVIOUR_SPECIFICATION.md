# FYNX 2.0 — Complete Feature Behaviour & Interaction Specification

**Version:** 0.1 — Project Lead research draft  
**Status:** DRAFT — not yet approved by the Project Owner  
**Related work:** Issue #24 (authoring and acceptance); Issue #23 (quality/failure-prevention evidence); Issue #22 (active Phase 2 implementation)  
**Product promise:** Connect. Discover. Trade.

> This document defines intended user-visible and system behavior. It does not authorize implementation of GATED or LATER capabilities. The Project Owner's recorded decisions, release matrix, security/compliance rules and DEC-020/DEC-045 remain controlling. Where this draft recommends a new behavior or resolves an open product choice, it is marked PROPOSED or OPEN for Owner approval.

## 1. Purpose and authority

FYNX must behave as one connected product, not a collection of screens or disconnected feature modules. A user should be able to move from a post to a product, from a product to a seller conversation, from an order to its delivery evidence, and from a notification back to the exact relevant item without losing context or seeing contradictory data.

This specification complements, and does not replace:
- `docs/FYNX_2.0_MASTER_SPECIFICATION.md` — product purpose and feature requirements.
- `docs/FYNX_FEATURE_REGISTER.md` — canonical feature IDs.
- `docs/phase1/P1-001-RELEASE-SCOPE-MATRIX.md` — CORE/GATED/LATER/EXCLUDED release placement.
- `docs/phase1/P1-003-ROUTE-REGISTRY.md` — canonical routes, shell, navigation, back and deep-link contracts.
- `docs/FYNX_2.0_CONNECTED_PRODUCT_AND_SCREEN_SPECIFICATION.md` — screens and journey references.
- `docs/FYNX_UI_NAVIGATION_INTERACTION_RULES.md` and `docs/FYNX_DESIGN_SYSTEM.md` — presentation and interaction quality.
- `docs/FYNX_SECURITY_PRIVACY_AI_RULES.md` and `docs/FYNX_COMPLIANCE_AND_PLATFORM_RULES.md` — security, privacy and legal boundaries.
- `docs/FYNX_MARKETPLACE_PRODUCT_EXPERIENCE.md` — commerce rules and state separation.
- `docs/FYNX_DECISION_LOG.md` — Owner-approved decisions and unresolved decisions.

If documents conflict, follow the established source-precedence rules in the connected product specification and record the conflict. Never silently replace an Owner decision.

## 2. Evidence-led design principles

### 2.1 What the research says — and what it does not say

| Evidence source | Verified observation | FYNX implication | Limitation |
|---|---|---|---|
| Apple Human Interface Guidelines — Design principles and Feedback | Familiarity, consistency, clear feedback, user agency, transparency and recovery from mistakes are core interaction principles. Feedback should match the importance of the event. | Use predictable controls, immediate state feedback, recoverable actions and appropriately scaled alerts. Avoid toast/alert spam. | Platform guidance, not a guarantee that one UI pattern fits every FYNX journey. |
| Apple HIG — Gestures | Gestures should match user expectations; shortcuts supplement visible controls and must not replace accessible alternatives. | Every important swipe/gesture also has an understandable button/menu alternative. Preserve system back gestures. | Platform-specific details still need native iOS/Android validation. |
| Android Developers — Layout/navigation and Material 3 | Three to five primary destinations are a standard compact navigation range; larger windows should adapt to rails or other layouts. | Keep the Owner-approved five logical destinations; adapt presentation by window size rather than shrinking a phone layout onto tablets. | FYNX's exact tab order is already Owner-approved and is not reopened. |
| Android Developers — Offline-first architecture | Local data can provide immediate reads; writes require an explicit online-only, queued or local-first strategy and conflict handling. | Classify every mutation. Cache safe reads; queue only safe repeatable work; never pretend a money movement or consequential action succeeded offline. | Not every FYNX feature should be writable offline. |
| TikTok official recommender explanation | Recommendations use interaction, content and user-context signals; users can influence recommendations with feedback, topic controls, keyword filters and feed refresh. | Provide meaningful personalization controls, “Not interested”, keyword/topic controls, freshness/diversity and clear feed preferences. | TikTok's proprietary weights are not public and must not be copied or represented as known. |
| WhatsApp privacy/service documentation | Messaging accounts for offline recipients, encrypted message delivery, delivery status, multi-device synchronization and audience-controlled Status. | Define durable send state, reconnect, device sync, privacy-aware presence and audience selection explicitly. | FYNX must choose and validate its own encryption and retention architecture; competitor policy is not our policy. |
| Telegram FAQ | Cloud synchronization across devices, message translation, scheduled/silent sending and media management are established user expectations in a mature messenger. | Consider cross-device continuity and useful message actions where release scope supports them. | Do not add features merely for parity; schedule/translation behavior needs explicit FYNX scope and privacy design. |
| Amazon and eBay buyer/seller support documentation | Buyers need clear order context, a seller-contact path, evidence-based escalation and defined resolution paths; sellers need clear action deadlines and order states. | Keep order facts authoritative, preserve message/order linkage, collect structured evidence and expose transparent case progress. | FYNX's seller-arranged delivery/pickup and financial model differ; do not copy another platform's guarantee or time limits. |
| OWASP GenAI Security Project (2025/2026) and NIST AI RMF | Prompt injection, sensitive-data disclosure, excessive agency, misinformation, privacy and accountability are material AI risks. | Keep tools least-privilege; validate every model-proposed action server-side; require explicit user approval for consequential actions; provide source/context and correction paths. | Risk controls must be tailored to each AI capability and provider. |

### 2.2 Product-wide behavioral principles

1. **Immediate but truthful feedback.** A tap should produce an immediate visual response, but the UI must distinguish local pending state from server-confirmed success.
2. **One source of truth.** The same post, product, seller, conversation, order, wallet ledger entry or notification refers to one canonical record. Cards and previews are not independent copies.
3. **Preserve user work.** Drafts, form input, selected filters, playback position and scroll context survive recoverable errors and navigation. Warn before discarding meaningful unsaved work.
4. **Undo where safe.** Likes, saves, follows, drafts and other reversible preferences should be reversible. Destructive or consequential actions need clear confirmation and, where possible, a recovery window.
5. **No deceptive affordances.** A control that looks active must work. If a feature is gated or unavailable, explain why and show a safe disabled state; never simulate completion.
6. **Progressive permission.** Ask for camera, microphone, photos, contacts, notifications or location only at the moment the user invokes a feature that needs them. Explain the purpose and provide a fallback where possible.
7. **Network-aware by design.** Distinguish offline, slow, timed-out, server-rejected and partially completed operations. Never turn all errors into “try again” if retry could duplicate an operation.
8. **Accessibility is a behavior contract.** Every action is reachable through accessible labels, focus order, screen reader, switch/keyboard where applicable and non-gesture alternatives. Motion is reducible.
9. **Privacy follows the object.** A private post, conversation, listing draft, media item or profile remains private when opened from search, notifications, profile pages, AI context, shared links or cached views.
10. **Explain consequential states.** Users can understand who can see an item, what happens next, why an action is disabled, whether a seller is verified, and whether an order/payment action is actually confirmed.
11. **Do not punish weak networks.** Use cached content, compact media, resumable uploads and safe retry. Show when displayed data is stale.
12. **One coherent interaction language.** Buttons, sheets, dialogs, menus, loading indicators, errors and confirmation patterns behave consistently across all domains.

## 3. Shared interaction and state model

### 3.1 Standard action lifecycle

Every server-backed action uses a lifecycle appropriate to its risk:

`idle → validating → pending → confirmed`

Alternative outcomes include `rejected`, `failed-retryable`, `failed-final`, `cancelled`, `requires-confirmation`, `offline-not-submitted` and `unknown-needs-reconciliation`.

- The client may optimistically preview a reversible action, but must label or otherwise represent it as pending until the server confirms.
- A retry uses the same idempotency key for the same logical operation.
- If the outcome is unknown after a timeout, query operation status before creating a second mutation.
- The server authorizes every object/action and calculates authoritative values.
- The UI never increments a balance, marks an order paid, claims a message delivered or reports a publish completed based only on a client callback.

### 3.2 Standard screen states

Every list/detail/form route must define, as applicable:
- first load / skeleton;
- populated / ready;
- empty with a useful next step;
- refreshing;
- stale cached data with a freshness cue;
- offline with cached access or an explicit unavailable state;
- submitting / upload or processing progress;
- partial success (e.g. text saved, media still uploading);
- recoverable failure with a specific retry action;
- final failure with a meaningful explanation and support path;
- permission denied;
- unauthorized/private/deleted/unavailable target;
- cancelled and restored state.

### 3.3 Retry and idempotency rules

- Retry safe reads freely with bounded backoff and cancellation when the user leaves.
- Retry safe idempotent writes with the original operation key.
- Do not automatically retry payment, refund, payout, account deletion, publishing to a public audience, or other consequential mutations unless the server contract proves idempotency and the user-visible state remains unambiguous.
- For unknown outcomes, reconcile against the server before allowing a second submission.
- Use deduplication for push notifications, jobs, message sends and webhook/event processing.
- Surface “pending” when the server has accepted work but downstream processing is incomplete.

### 3.4 Navigation, state and interruption

The canonical route registry controls route identity. Tab stacks preserve state as defined there; Create is a sheet over the previously selected tab. Back, system back, predictive back and close return to the exact logical origin. Deep links resolve through the same authorization-aware route registry. When an item has been deleted, made private or access revoked, show a safe unavailable state rather than stale private content.

On app background/termination, restore only explicitly supported state. Sensitive forms and credentials must not be exposed in screenshots/app switcher previews. Drafts and safe in-progress media work should be recoverable.

## 4. Domain behavior contracts

The following sections define the recommended behavior baseline. CORE/GATED/LATER placement always follows the release matrix. Where a policy remains open, the behavior is marked **OWNER DECISION REQUIRED**.

### 4.1 Identity, onboarding and profiles — ID-001–004

**Registration and sign-in**
1. Let users choose the supported identifier and clearly explain verification.
2. Validate locally for immediate feedback, then validate authoritatively on the server.
3. Verification codes are short-lived, single-use, rate-limited and never logged. Resend controls show cooldown and do not reveal whether an unrelated account exists.
4. A successful sign-in establishes a secure session; the UI shows the signed-in identity and a clear account-switch/logout path.
5. Expired/revoked sessions preserve safe drafts and return users to sign-in with a clear explanation; never loop silently.
6. Recovery responses avoid account enumeration. Account deletion explains consequences, retention exceptions and active-order/support dependencies before confirmation.

**Profiles and personal/business mode**
- Personal and business identities are distinct, linked to the same account only through explicit authorized relationships.
- Profile edits save with visible pending/success/failure states; failed saves retain input.
- Privacy and audience settings are enforced on the server across feed, profile, search, shared links, notifications and AI retrieval.
- Verification badges describe a specific verification tier and its scope; never imply a stronger check than was performed.
- Do not expose private contact details or raw identifiers by default.

**Acceptance:** test duplicate registration, expired/invalid code, resend throttling, session revocation, cross-account access, private profile deep links, deletion request, interrupted profile save and business-role revocation.

### 4.2 Home, social feed and post interactions — SOC-001, SOC-003, SOC-004

**Feed**
- Load a useful first page quickly from cache where safe, then refresh in the background. Clearly distinguish stale content from current content.
- Feed ranking is a product policy, not an opaque engineering default. Blend followed creators, relevant discovery and local/marketplace content only when consent and data quality justify it. Avoid repetitive creator streaks and low-quality engagement bait.
- Provide feed controls: following/favourites or equivalent, “Not interested”, hide/mute/block, topic/keyword preferences and a way to reset personalization. **Ranking weights and exact feed modes require Owner approval.**
- Do not rank solely on raw likes/views. Consider meaningful satisfaction signals, freshness, explicit negative feedback, safety eligibility, diversity and creator repetition.
- Sponsored content is visibly labelled and never disguised as organic posts.
- Pagination does not jump the user's position. Refresh and tab switching preserve scroll and relevant list state.

**Post creation and viewing**
- Post detail shows canonical author, audience, content, edit/moderation state and real engagement totals.
- Likes/reactions, saves and follows are reversible. Optimistic UI is reconciled with server response; on failure restore the true state and offer retry.
- Comments support loading older/newer pages, replies/threads according to release scope, edit/delete policy, report, block and moderation states. Deleted/hidden comments leave a clear placeholder only where needed for thread integrity.
- Share respects the original audience. Sharing a private post never makes it public.
- Mentions resolve to eligible accounts; blocked/private/unavailable targets are not leaked through autocomplete.
- Counts are server-authoritative and may update asynchronously; avoid flicker or double increments on duplicate taps.

**Acceptance:** duplicate tap, two-device reaction race, failed like rollback, deleted post notification, private post shared link, blocked author, moderation removal, pagination and feed refresh restoration.

### 4.3 Discover, search and short video — DISC / SRCH / SOC

**Search**
- Search starts with a clear query field, recent searches under user control and suggestions that do not expose private or sensitive data.
- Results are permission-filtered before ranking; private or blocked content must not leak through snippets, counts, thumbnails or autocomplete.
- Filters are relevant to result type. Active filters appear as removable chips with clear-all. A filter sheet applies on an explicit “Show results” action rather than changing results unpredictably while the user is choosing.
- Preserve query, filters, sort and scroll when opening a result and returning. Empty results suggest useful refinements; errors offer retry without clearing the query.

**Recommendations**
- Use explicit relevance, freshness, safety eligibility and diversity. Offer “Not interested”, topic controls and reset/manage personalization. Explain in plain language why a result may be recommended when that explanation is meaningful and safe.
- Never claim access to a user's contacts or precise location unless permission was granted and the feature needs it.

**Short video**
- Only the active/near-visible item should play; pause when offscreen, on route change, app background, incoming call or explicit pause. Respect mute/autoplay/data-saver settings.
- Captions are available or clearly identified as unavailable; sound is not required to understand essential information.
- Preload a small bounded amount based on network/data settings; degrade resolution before allowing buffering to dominate.
- Show creator, caption, hashtags, mentions and product tags without covering core controls. Like/comment/share/save controls use the same canonical post state as the feed.
- Provide report, not-interested, block and content controls. Safety-ineligible content is excluded from recommendations even if it remains accessible by direct link under policy.

**Acceptance:** poor bandwidth, data saver, muted playback, caption use, app background, rapid swipe, unavailable video, expired/private post, autoplay disabled, blocked creator and recommendation reset.

### 4.4 Create, camera, media and publishing — CRT-001–004

- Create opens the canonical Create sheet/flow; no second independent composer or camera system.
- Ask for camera/microphone/photo access only when the user chooses capture/import. Offer gallery/file selection or text-only creation where applicable.
- The user sees a preview before publishing. Crop/rotate/text adjustments are non-destructive until saved; original media is preserved where product requirements allow.
- Draft autosave is visible and recoverable. Show media upload progress, pause/cancel where safe, resumable chunks and per-item failure. Do not restart a large upload from zero without reason.
- Caption, mentions, hashtags, location, audience, product tagging and destination are retained from the approved original Create reference and mapped into the canonical editor/listing flow.
- Publish is enabled only when required fields/media and audience validation pass. Public publishing requires an explicit user action. The final state distinguishes uploaded, processing, published, rejected by moderation and failed.
- If media upload succeeds but post creation fails, retain the uploaded asset safely and offer retry; avoid orphaned public media. If post is created but processing is pending, show processing rather than success-with-no-content.
- Product Listing is a structured seller workflow, not an ordinary social post. Validate title, category, price, stock, variants, condition, description, media and fulfillment fields. Listing moderation status is explicit.

**Acceptance:** denied permissions, low storage, interrupted upload, app killed mid-upload, duplicate publish, unsupported media, moderation rejection, draft restoration and edit-before-publish.

### 4.5 Messaging — MSG-001, MSG-002, MSG-004, MSG-006

**Send and delivery**
- A message appears immediately in the sender's timeline as **Sending**, then **Sent/Server accepted**, then **Delivered** and **Read** only when the corresponding event is actually confirmed and the user's receipt/privacy settings permit it.
- A timeout with unknown outcome triggers reconciliation by message/client ID before resending. Never create duplicate messages because the user tapped Send twice or the network response was lost.
- Preserve chronological ordering using server sequence/time rules; reconcile out-of-order events and reconnect history.
- If offline, clearly label unsent messages. Queue text/media only under an approved encrypted/local-storage and retention design. User can retry or delete unsent items. Do not imply delivery.
- Message requests separate unknown senders from accepted conversations. Users can accept, decline, block or report without revealing unnecessary read/presence signals.
- Product/order context cards link to canonical product/order records. Chat content is not the source of truth for price, stock, payment or fulfillment.

**Conversation controls**
- Reply, react, copy, forward, edit/delete and attachment actions follow one consistent message menu and policy. Show edited/deleted state transparently where appropriate.
- Typing/presence/last-seen/read receipts obey privacy settings and may be unavailable; do not fake activity.
- Search covers only conversations the user is authorized to access. Shared media is indexed with the same access checks.
- Voice notes show recording state, cancel gesture plus visible cancel control, duration, upload progress, playback position and failure retry. Microphone permission is contextual.
- Multi-device sync uses server-authoritative message IDs and sequence; a linked device must not replay sends or expose a revoked session's history.

**Security decision required:** the exact end-to-end encryption scope, key management, backup, reporting/moderation interaction and multi-device model must be explicitly approved before claiming end-to-end encryption.

**Acceptance:** send on flaky network, response timeout after server acceptance, duplicate tap, recipient offline, reconnect gap fill, revoked device, read receipts disabled, block/report, attachment retry and cross-device ordering.

### 4.6 Marketplace and seller operations — MKT-001–016, BIZ-001–002

**Discovery and product identity**
- Every card, shop, product tag, feed post, search result and chat context points to one canonical listing ID. Current title, price, seller, variant and stock are fetched from authoritative data.
- Unlisting prevents new purchase actions but preserves valid historical order/review records according to retention rules.
- Filters are category-aware. Search state, sort, filters and scroll survive opening a product and returning.
- Cards prioritize clear product image, title, price, seller/shop context, meaningful availability and trustworthy rating evidence. Do not create duplicate cards for every variant when variants belong to one listing.
- Sponsored placement is clearly disclosed. Verification badges explain what was checked.

**Product detail**
- Show product media, title, current price/currency, condition, availability, variants, structured specs, seller identity, delivery/pickup choices, applicable fees, return/dispute summary and verified-purchase reviews.
- Variant selection updates stock/price/availability before Add to Cart. Out-of-stock variants cannot be selected.
- Message Seller opens a conversation with a canonical product context. The conversation may become stale; show a link to the current listing and never treat chat text as authoritative price or stock.
- Save/wishlist is reversible and syncs across devices.

**Cart and gated checkout**
- Add to Cart changes cart state only; it is not payment or an order confirmation.
- Revalidate price, stock, variants, seller status, delivery coverage and fees before checkout. If any changed, explain the difference and ask the buyer to accept before proceeding.
- Checkout/payment remains GATED. Disabled states come from server capability flags. No button should imply a live payment can be completed until provider/legal/Owner gates are passed.
- A payment callback alone is not proof of payment. Server verifies signed provider events, reference, amount, currency, order ownership and idempotency.
- Order, provider payment, protected-funds, inventory, fulfillment, dispute/refund and payout are separate state machines.

**Fulfillment and buyer protection**
- Seller-arranged local delivery and buyer/seller pickup are the initial product model; FYNX does not require its own fleet/carrier API.
- A seller/rider dispatch or delivery claim is not buyer receipt. Buyer receipt/inspection is a separate explicit event with timestamp and evidence policy.
- Active disputes freeze automatic completion and conflicting payout/refund.
- Do not release seller proceeds before the buyer's receipt and required inspection/completion conditions. Live custody/escrow/delayed settlement/payout remain disabled until written legal/provider approval.
- The legacy 48-hour inspection proposal is not final; **Owner approval required for duration and exact auto-completion policy**.
- Returns, refunds and disputes show eligibility, evidence requested, responsible party, deadlines from approved policy, status, next action and appeal/support path. Do not invent deadlines.

**Seller Centre**
- Role-aware workspace inside Marketplace. A non-seller sees a clear eligibility/onboarding path, not an empty seller dashboard.
- Overview prioritizes orders needing action, stock warnings and actionable exceptions.
- Listing creation/editing uses validation and moderation status; stock changes are audited. Reserved stock is distinct from available stock.
- Order timeline uses authoritative states. Seller cannot self-confirm buyer receipt or bypass a dispute.
- Payout display is never “successful” until provider verification and ledger reconciliation confirm it; currently real-money payout capability remains gated.

**Acceptance:** concurrent cart/stock update, price changed before checkout, seller unlists product with active order, duplicate provider webhook, out-of-order provider event, false delivery claim, buyer dispute, pickup handover evidence and role revoked mid-session.

### 4.7 AI Assistant, contextual AI and AI Studio — AI-001–005

- AI is an assistant, not an invisible operator. It should explain what it can do, ask concise clarifying questions only when needed and state uncertainty.
- Context is scoped to the user's authorized data and the current task. Private messages, contacts, private media and sensitive profile data are not sent to a model without explicit feature-level authorization and disclosure.
- Each tool is registered with least privilege and a declared capability: read/discover, prepare, execute, media or realtime. Model output is a proposal, never authorization.
- Read/search tools must enforce object-level authorization server-side. Tool arguments and outputs are schema-validated.
- Before consequential actions (send, publish, create listing, change settings, cancel order, move money or privileged admin change), show a clear summary of exact action, target and consequences; require explicit confirmation and fresh server authorization. Cancel leaves the underlying object unchanged.
- AI must not invent product availability, seller verification, order status, balances, citations or analytics. Ground claims in current authorized records and link to the source record where appropriate.
- If an answer is uncertain or data unavailable, say so and offer a safe next step rather than fabricating.
- Provide controls for conversation history, deletion, attachments, memory/context use, language and provider data-use disclosures. No hidden training/retention promises.
- AI Studio follows the approved practical editing scope. AI image generation and AI video generation remain excluded unless a new Owner decision approves them.

**Acceptance:** prompt injection in listing/chat content, cross-user retrieval attempt, tool argument tampering, revoked permission, hallucinated stock, user rejects confirmation, provider timeout, quota limit, history deletion and model/provider regression.

### 4.8 Wallet and payments — WAL / PAY

- Wallet overview/history/receipts are distinct from the ability to move money.
- Balance shown, if enabled, must be calculated from the authoritative ledger and clearly identify pending versus posted entries. A cached balance must show freshness and must not be treated as spendable if stale.
- Every transaction detail shows type, amount, currency, status, timestamp, reference and available receipt/support action.
- No client-side balance mutation. No optimistic “success” for deposits, withdrawals, transfers, refunds or payouts.
- Funding, withdrawals, transfers, bill payment, custody/escrow and payout are disabled until DEC-020 legal/provider gates and Owner approval are satisfied. Server-provided capability flags govern visibility/availability.
- Reconciliation handles delayed, duplicated and out-of-order provider events idempotently. Unknown status is “processing/verification pending”, not success or failure without evidence.
- Money Planner remains excluded.

### 4.9 Notifications and deep links — NTF-001–003 / GLO

- Notifications are generated from meaningful server-side events, deduplicated and grouped where noisy. Preferences control categories, quiet hours and device routing.
- A notification tap opens the exact authorized canonical destination and preserves a sensible back path. If content is deleted/private/expired, show a safe unavailable explanation.
- Read/unread state is synchronized; clearing a notification does not delete the underlying post/message/order.
- Push delivery is best-effort, not the source of truth. The in-app notification centre reconciles with server state.
- Do not expose private message content on lock-screen previews when the user's privacy preference disables it.
- Security events are not silently suppressed by marketing-notification preferences; define separate critical security controls.

### 4.10 Trust, safety, moderation, Admin and Owner Admin — SAF / ADM / CMP

- Report flows ask for a clear category and optional context/evidence, explain confidentiality and provide a case/reference state. Do not promise a specific outcome/time unless an operational policy supports it.
- Block/mute/restrict/hide have immediate understandable effects across feed, profile, search, comments, messages and recommendations as defined by the policy. Blocking is not merely hiding one card.
- Appeals show the decision being appealed, available evidence, submission status and final outcome. Staff actions are role-scoped and audited.
- Moderators see only the minimum data needed for their case; every sensitive access/action is logged.
- Owner Admin is separate from consumer Me, Seller Centre and delegated Staff Admin. Owner authority is server-enforced, step-up authenticated for sensitive actions and audited. Staff never inherit owner permissions.
- Financial Admin surfaces remain reporting/visibility only until the legal/provider gates open.

### 4.11 Settings, localization, accessibility and support — GLO / GLO-002 / CMP

- Settings changes save with a clear status and survive app restart; failed changes retain the previous effective value and explain how to retry.
- Language options include English, Nigerian Pidgin, Hausa, Igbo and Yorùbá as planned. Formatting uses locale-safe currency, date, number and time-zone rules; language choice does not silently change account country or currency.
- Translation must preserve meaning and indicate when machine-generated. User can view original text and choose when translation is applied.
- Text scaling, screen readers, captions, reduced motion, contrast and touch targets are supported across core journeys. Do not convey status by color alone.
- Data usage settings control video autoplay, preloading and media quality. Location is optional and contextual.
- Help/support links open real support paths and preserve context (e.g. order ID) without exposing unrelated private data.

## 5. Owner decisions that must remain open

Do not guess or silently close:
- Feed ranking policy, feed modes, personalization defaults and exact recommendation controls.
- Create flow reconciliation (DEC-034) and Home contextual shortcuts.
- Marketplace seller verification tiers and criteria.
- Exact inspection duration and auto-completion policy (DEC-033).
- Marketplace fee payer/rate/categories/refund treatment (DEC-036).
- Conventional voice/video calls and release placement (DEC-037).
- Advertising Centre scope and billing/targeting rules (DEC-038).
- Launch market/country sequencing and jurisdiction-dependent capabilities.
- Messaging encryption, key recovery, backups, linked devices and moderation/reporting interaction.
- AI provider/model selection, data retention/consent and approved AI Studio editing scope.
- Any real-money Wallet, checkout, custody/escrow, funding, withdrawal, transfer, refund or payout activation (DEC-020).

## 6. Traceability and completion standard

A feature is behaviorally specified only when it links:
`Feature ID → canonical route ID → screen/action → state transition → data/API/event contract → permission/privacy rule → notification/analytics effect → test case → release disposition → evidence/Owner decision`.

A route existing in the registry, a screenshot, a clickable mockup or a green compile does not prove behavioral completeness.

Each feature group must have:
- happy-path test;
- validation and permission-denial test;
- failure/retry/offline test where relevant;
- duplicate/concurrency/idempotency test where relevant;
- privacy/authorization test;
- navigation/deep-link/state-restoration test;
- accessibility/localization test;
- cross-feature regression test.

## 7. Research references

Primary references reviewed for this draft (accessed 2026-12-10):
- Apple HIG, Design principles: https://developer.apple.com/design/human-interface-guidelines/design-principles
- Apple HIG, Feedback: https://developer.apple.com/design/human-interface-guidelines/feedback
- Apple HIG, Gestures: https://developer.apple.com/design/human-interface-guidelines/gestures
- Android Developers, Layouts and navigation patterns: https://developer.android.com/design/ui/mobile/guides/layout-and-content/layout-and-nav-patterns
- Android Developers, Material components / Material 3: https://developer.android.com/design/ui/mobile/guides/components/material-overview
- Android Developers, Offline-first architecture: https://developer.android.com/topic/architecture/data-layer/offline-first
- TikTok Support, How TikTok recommends content: https://support.tiktok.com/en/using-tiktok/exploring-videos/how-tiktok-recommends-content
- WhatsApp, UK privacy policy / messaging and linked-device processing: https://www.whatsapp.com/legal/privacy-policy-uk/revisions/20260608/
- Telegram FAQ: https://telegram.org/faq
- Amazon, A-to-z Guarantee: https://digprjsurvey.amazon.com/csad/help/node/GQ37ZCNECJKTFYQV
- eBay, Ask eBay to step in and help for sellers: https://www.ebay.com/help/selling/managing-returns-refunds/ask-ebay-to-step-in?id=4702
- OWASP GenAI Security Project, LLM Top 10: https://genai.owasp.org/llm-top-10/
- OWASP, Excessive Agency: https://github.com/OWASP/www-project-top-10-for-large-language-model-applications/blob/main/2_0_vulns/LLM06_ExcessiveAgency.md
- NIST, AI RMF Generative AI Profile: https://www.nist.gov/publications/artificial-intelligence-risk-management-framework-generative-artificial-intelligence
- OpenAI, Understanding prompt injections: https://openai.com/safety/prompt-injections/
- OpenAI API, Guardrails and approvals: https://developers.openai.com/api/docs/guides/agents/guardrails-approvals
- Google Gemini Interactions API, security and access-control considerations: https://docs.cloud.google.com/gemini/platform/models/capabilities/interactions/developer-guide

## 8. Next specification pass

This v0.1 draft establishes cross-product behavior principles and the first domain behavior pass. The next pass must:
1. Map every one of the 81 Feature Register IDs and all 143 canonical route IDs to a behavior contract or explicit not-applicable/deferred classification.
2. Expand every CORE and GATED feature into individual action/state/acceptance tables, not just domain summaries.
3. Reconcile all P1-002 feature specifications and P1-005 API/event/data contracts.
4. Add a route-to-feature-to-test traceability matrix and a separate evidence ledger for Issue #23.
5. Present unresolved choices and proposed defaults to the Project Owner before marking this document approved.

**No implementation authorization is implied by this draft.**

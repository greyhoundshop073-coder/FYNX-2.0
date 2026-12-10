# FYNX 2.0 — Complete Feature Behaviour & Interaction Specification

**Version:** 0.2 — Project Lead research draft  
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


---

## 9. Feature-by-feature behaviour contracts — complete 81-ID register

Each row is a distinct behavior contract for an existing Feature Register ID. The route registry remains authoritative for exact paths, parentage, navigation and role gates. CORE/GATED/LATER placement is unchanged. These contracts specify behavior; they do not authorize implementation of GATED or LATER capabilities.

### 9.1 Identity and profiles

| ID / scope | Expected user behaviour | Authority, states and failure rules | Essential tests |
|---|---|---|---|
| ID-001 — registration, login, recovery | Welcome → sign up/sign in → verify → profile setup → Home. Offer configured identifiers and clear verification steps. Recovery returns access without revealing whether an account exists. | Server owns identity, credential policy, code expiry, rate limits and sessions. Show sent/cooldown/invalid/expired/locked/success states. Never log credentials or codes. | Duplicate account; expired/reused code; resend abuse; account enumeration; interrupted verification; recovery replay. |
| ID-002 — personal/business profiles, verification, privacy | Create/edit personal profile; eligible user creates/links business identity; public profile/shop opens canonical destination. | Server enforces ownership, role, field visibility and verification tier. Failed edits retain input. Badge explains exactly what was checked. | Private profile link; unauthorized edit; revoked role; badge scope; contact privacy; duplicate business link. |
| ID-003 — contact verification, devices, sessions, deletion | Security settings show verified contacts and active sessions. User revokes one/all devices, updates recovery methods and requests account deletion after reauthentication. | Revocation is immediate server-side. Deletion explains consequences, retention exceptions and active support/order dependencies. Step-up authentication for sensitive changes. | Revoked device reuse; logout all; lost recovery channel; deletion with open case; duplicate deletion; app-switcher privacy. |
| ID-004 — profile media, bio, links, privacy, mode | Me hub shows own identity/content. Edit avatar, cover, bio, links and visibility. Switch personal/business context without changing account owner. | Validate media/links; preserve input on failure. Confirm switch if unsaved work exists. Every request rechecks active identity and capability. | Switch during upload; role revoked; private content via public profile; failed avatar upload; unsafe link. |

### 9.2 Social, stories and communities

| ID / scope | Expected user behaviour | Authority, states and failure rules | Essential tests |
|---|---|---|---|
| SOC-001 — feed, posts, media, comments, reactions, follows | Home feed; open canonical post; react/comment/follow/save/share; author edits/deletes within policy; viewer reports/hides. | Server owns feed cursor, audience and post state. Reversible reactions may be optimistic but roll back on rejection. Preserve scroll/drafts. | Duplicate reaction; failed update; deleted/private post; two-device conflict; cursor refresh; blocked author. |
| SOC-002 — stories, groups, saves, sharing, discovery | Story rail opens viewer; saved content opens private saved area; group/story destinations obey release gates. | Expiry and audience are server-controlled. Expired/deleted content shows safe unavailable state. Saves are owner-private and reversible. | Expiry boundary; audience change; duplicate view; unsave offline; unauthorized deep link. |
| SOC-003 — feed ranking, follows, relationships, profile activity | Following/discovery feed modes only as approved. Follow/unfollow and relationship requests show pending/accepted/declined/blocked. | Ranking defaults remain Owner-controlled. Server applies privacy/safety eligibility before ranking. Mutations idempotent and reversible. | Follow race; private-account request; blocked relationship; ranking reset; stale activity. |
| SOC-004 — post detail, comments, mentions, hashtags, audience | Threaded comments/replies, reaction selector, mention/hashtag navigation and visible audience. | Server validates parent, mention visibility, author rights and moderation. Removed content does not leak through thread previews. | Reply to deleted parent; private mention; duplicate comment; block; moderation removal. |
| SOC-005 — stories/status lifecycle (LATER) | Planned: story rail → viewer → next/previous; composer selects text/photo/video/approved voice, previews, sets audience and expiry, publishes. | LATER in R1. Server controls audience/expiry/viewer visibility. Draft/upload recoverable; cache cannot revive expired story. | Expiry; private audience; interrupted upload; viewer privacy; blocked viewer. |
| SOC-006 — groups/communities (LATER) | Planned create/join flow explains public/private rules; group feed/chat share membership; owner/admin invites, approves, removes and moderates; member leaves/reports. | LATER in R1. Server authorizes membership and roles. Invite links expire/revoke and cannot bypass private approval. | Reused invite; removed member cached route; admin demotion; private group search leak; leave during send. |
| SOC-007 — social safety controls | Post/profile menus distinguish hide, mute, restrict, block and report. Manage blocked/muted accounts in settings; undo reversible hides. | Server applies effects across feed, search, profile, comments, mentions and messaging. Report is private; no unsupported outcome/time promise. | Cross-surface block; mute vs block; unblock; report retry/dedupe; blocked direct link. |

### 9.3 Marketplace and business

| ID / scope | Expected user behaviour | Authority, states and failure rules | Essential tests |
|---|---|---|---|
| MKT-001 — Marketplace home, shelves, categories | Discover → prominent Marketplace → curated shelves/categories/shops/products. Home cards link to same canonical objects. | Catalogue owns eligibility, price, stock and sponsored labels. Empty/error shelf does not blank whole page. | Duplicate identity; stale price; hidden listing; empty category; sponsored label. |
| MKT-002 — search, filters, sort, recommendations | Search Marketplace; category-aware filters/sort; optional location only with permission; active filters shown as removable chips. | Filter private/restricted/unavailable listings before ranking. Preserve query and cursor. No inferred precise location. | Filter reset; typo/no result; invalid cursor; location denied; unlisted item. |
| MKT-003 — product detail, variants, stock, specs | Show media, title, price/currency, condition, stock, variants, specs, seller, fulfillment, returns and reviews. Variant selection updates dependent values. | Listing service is authoritative. Disable unavailable variants/actions. Order-time snapshot remains distinct from current listing. | Variant race; stock zero; listing edited while open; seller suspended; stale price. |
| MKT-004 — shops, onboarding, seller verification | Seller setup collects required shop details and verification; public shopfront shows approved identity, catalogue, policies and contact path. | Verification tier/status is server-owned: pending, more-info, rejected, approved. KYC documents never public. | Incomplete onboarding; duplicate shop; revoked verification; staff access; document isolation. |
| MKT-005 — wishlist, collections, recently viewed, compare, alerts | Save/unsave; organize private collections; clear recently viewed; compare selected products; configure/remove price alert only if supported. | Saved state syncs across devices. Alerts opt-in and deduplicated; do not promise unsupported monitoring. | Save conflict; deleted listing; incompatible compare; duplicate alert; clear history. |
| MKT-006 — product-context messaging | Message Seller opens/reuses one conversation carrying canonical product context and current listing link. | Chat is not authority for price/stock/order. Stale/unlisted context is labelled and links to current record. | Reuse existing thread; stale card; seller blocked; nonparticipant link; listing removed. |
| MKT-007 — cart, checkout, payment (GATED) | Add/remove/change quantity; review seller grouping, availability, fulfillment and total. Checkout remains visibly unavailable until gates open. | Cart is not order/payment. Revalidate price/stock/fees before checkout. No live provider call or payment-success UI before legal/provider and Owner approval. | Stock race; price change; cart restore; disabled checkout bypass; duplicate submit; currency mismatch. |
| MKT-008 — fulfillment, tracking, returns, refunds, disputes (GATED financial actions) | Order detail separates preparation, dispatch/pickup, handover, buyer receipt/inspection and support/dispute. | Delivery claim is not buyer receipt. Dispute pauses conflicting completion/release. Refund movement remains gated. Never invent deadlines. | False delivery claim; pickup evidence; dispute; role loss; reordered event; return eligibility. |
| MKT-009 — reviews, Seller Centre, inventory, promotions, analytics | Eligible buyer submits review once. Seller Centre prioritizes orders needing action, listings, stock and support; promotions/analytics only when enabled. | Review eligibility server-checked; seller cannot review own listing or erase valid review. Stock changes audited; reserved differs from available. | Duplicate review; stock race; unauthorized staff; disabled promotions; analytics privacy. |
| MKT-010 — canonical product identity | Every card/tag/post/search/chat/notification/order/review resolves to one listing identity. | Canonical ID and immutable order snapshot prevent divergence. Merge/repair is privileged and audited. | Same item across surfaces; duplicate import; merge; historical snapshot. |
| MKT-011 — campaign advertising (LATER) | Future campaign flow: create → creative review → approved audience/budget/duration → run/pause/cancel → metrics. Sponsored label appears on every surface. | LATER. No campaign before creative, billing/store and targeting policy gates. Sensitive targeting prohibited. | Unapproved creative; budget race; pause propagation; missing ad label; prohibited targeting. |
| MKT-012 — fee breakdown/order fee snapshot (GATED) | Before gated checkout, buyer/seller see itemized fee/tax/delivery and exact accepted version. | Fee payer/rate unresolved; do not assume. Approved order stores immutable fee snapshot; changed total requires renewed acceptance. | Fee version change; rounding; partial refund; currency mismatch; seller net. |
| MKT-013 — protected order/escrow lifecycle (GATED) | Design-only state model may be documented; no custody/release control active. Future buyer sees milestones/dispute; seller sees fulfillment duties. | DEC-020 controls. No custody/escrow/release of funds without written legal/provider approval and Owner authorization. Dispute freezes release. | Gated endpoint attempt; illegal transition; dispute/release race; duplicate event. |
| MKT-014 — delivery/pickup handover and inspection | Seller selects approved delivery/pickup arrangement; both sides see method and evidence requirements. Buyer explicitly confirms actual receipt/condition. | Seller cannot self-confirm buyer receipt. Inspection duration/auto-completion remains open. Evidence is access-controlled and retained by policy. | Seller self-confirm; wrong recipient; pickup code replay; unresolved deadline; evidence upload failure. |
| MKT-015 — inventory reservation/concurrency | When order flow is enabled, available/reserved/sold are distinct; reservation expires/cancels once under policy. | Server transaction/locking is authoritative; client never decrements stock. R1 catalogue must not imply reservation when checkout is gated. | Two buyers last item; duplicate reservation; delayed expiry; cancellation replay; concurrent edit. |
| MKT-016 — provider webhook/reconciliation (GATED) | Admin/support sees verification/reconciliation state; user sees pending/verified/failed only from authoritative status. | Signed webhook, idempotency, amount/currency/reference/owner checks; reconcile out-of-order events. No live provider transactions now. | Invalid signature; duplicate/reordered webhook; amount mismatch; timeout; replay. |
| BIZ-001 — business identity, staff, settings | Owner edits shop identity/contact/settings and invites staff with scoped roles; public shopfront reflects approved fields. | Owner/staff capabilities distinct; invite expires/revokes; contact visibility enforced. | Expired invite; role downgrade; owner transfer; private contact leak; concurrent edits. |
| BIZ-002 — seller operations/support | Seller Centre guides listing, inventory, order action, shop health and support. Non-seller sees onboarding, not empty dashboard. | Seller capability checked per API action; suspension/read-only explains access. Payment controls remain gated. | Suspension mid-session; staff payout attempt; listing moderation; support authorization. |

### 9.4 Messaging and notifications

| ID / scope | Expected user behaviour | Authority, states and failure rules | Essential tests |
|---|---|---|---|
| MSG-001 — one-to-one/group chat, requests, attachments, voice notes | Inbox → conversation; composer sends text and approved attachment/voice types. Unknown senders enter requests where policy requires. | Server message IDs/sequence authoritative; offline items visibly unsent. Group capability follows LATER disposition. | Send timeout; duplicate send; offline queue; request accept/decline; permission denied. |
| MSG-002 — delivery/read, retries, reconnect, search | Show sending/sent/delivered/read/failed only when confirmed. Reconnect fills sequence gaps; search is participant-authorized. | Deduplicate by client operation ID; reconcile unknown sends before retry. Receipts obey privacy settings. | Recipient offline; receipts disabled; gap fill; reordered events; membership revoke. |
| MSG-003 — voice/video calling (LATER) | No live call affordance in R1. Future call shows permission preflight, ringing/connecting/active/reconnecting/ended/failed, participant and controls. | LATER; provider, abuse, consent, battery/data and privacy review required. Never show fake call UI. | Permission denied; incoming call interrupts playback; network handover; block/report. |
| MSG-004 — requests, inbox filters, media, voice notes | Filter inbox without losing position. Contextual picker; voice note has timer, cancel, preview, progress and retry. | Media scoped to participants; resumable/cancellable upload. Unknown sender preview does not leak read/presence. | Filter restore; revoked access; microphone denied; interrupted upload; oversized media. |
| MSG-005 — group membership/roles/controls (LATER) | Future group details: members, roles, invite, mute, pin, search, report, leave. | LATER and depends on SOC-006. Role change invalidates permissions immediately; retention follows policy. | Removed member cache; invite replay; admin demotion; leave while sending; private media leak. |
| MSG-006 — edit/delete, replies, reactions, forwarding, presence/receipts | Message menu offers only allowed actions; edited/deleted/forwarded state clear; reply anchors to source; presence follows privacy settings. | Server owns edit window, delete scope and receipt events. Forwarding rechecks source visibility. | Edit expiry; delete race; forward private content; receipt opt-out; stale typing event. |
| NTF-001 — notifications/device routing | Register device after contextual permission; manage devices/categories. In-app centre works when push denied. | Push is best-effort, not source of truth. Tokens scoped to account/device, rotated/revoked on logout. | Permission denied; token rotation; logout; duplicate push; multi-device. |
| NTF-002 — notification centre/unread/deep links | Group meaningful events, filters and quiet controls. Tap opens exact authorized destination and returns to notification context. | Server deduplicates/read state; payload carries opaque reference, not sensitive body. Deleted/private target shows safe unavailable state. | Duplicate event; read race; expired target; cold-start link; quiet hours. |
| NTF-003 — notification event types | Social/chat/market/order/wallet/security/AI event templates have priority, dedupe key and canonical target. Security alerts separate from optional engagement. | Emit after authoritative change; prevent loops and sensitive lock-screen previews. Wallet notices informational while movement gated. | Duplicate job; stale order event; wrong recipient; security suppression; expired auth. |

### 9.5 Search, AI and creation

| ID / scope | Expected user behaviour | Authority, states and failure rules | Essential tests |
|---|---|---|---|
| SRCH-001 — universal search | One entry searches permitted people, posts, shops, products and categories; result opens canonical destination. | Permission filtering before snippets/ranking; private, clearable history; no cross-tenant leakage. | Private result leak; deleted item; timeout; clear history; canonical route. |
| SRCH-002 — entity search | Type filters select people/posts/groups/products/shops/categories; cards show correct identity/metadata. | Index may lag, but detail rechecks access/existence. Groups are LATER; no false R1 results. | Stale index after block; hidden shop; group filter; duplicate entity; empty results. |
| SRCH-003 — suggestions, recents, filters, ranking, typo handling | Suggestions appear after deliberate input; dismiss/clear recents; filters; empty state offers refinements. | Cancel stale requests; avoid sensitive query logging; suggestions never disclose private entities. | Fast typing race; typo; empty result; history opt-out; malicious query. |
| AI-001 — Assistant/history/attachments | Open Assistant from approved global/contextual entry; ask, attach allowed context and resume history. Distinguish sourced facts from generated advice. | Context is user/task-scoped. History/attachments follow deletion/retention controls. Provider outage preserves prompt and offers safe fallback. | Cross-user retrieval; deleted history; unsupported attachment; timeout; unsupported language. |
| AI-002 — contextual writing/captions/descriptions | From composer/listing, request draft; preview/edit/regenerate/discard. Nothing publishes automatically. | AI output is untrusted draft; user explicitly publishes. Protect personal data/IP and label where required. | Prompt injection; fabricated product facts; cancel; publish without approval; language quality. |
| AI-003 — shopping/seller assistant (LATER) | Future assistant compares authorized catalogue and answers seller workflow questions with links to current records. | LATER; read-only first. Never invent stock/shipping/ratings. Mutation needs separate confirmation and authorization. | Stale stock; private seller data; fabricated comparison; cross-shop access; tool injection. |
| AI-004 — voice, AI search/recommendations (LATER) | Future voice is user-triggered and visibly recording; AI search returns typed results and refinement controls. | LATER. No always-on listening; microphone contextual; transcript use disclosed; personalization opt-out. | Mic denied; noisy transcript; wrong locale; accidental recording; injection. |
| AI-005 — AI Studio/history/privacy/usage/safety | Bounded approved editing tools; select input → preview proposal → accept/discard. History, privacy, usage and safety controls visible. | No image/video generation unless separately approved. Server enforces tool allowlist, quota and cost limits. | Unsafe output; quota; history delete; input rights; cost limit; tool escalation. |
| CRT-001 — composer/camera/gallery/drafts entry | Create tab opens one canonical Create Studio/sheet; Post or Marketplace listing → capture/import → preview/edit → details → explicit publish/save. | No parallel composer. Save draft before destructive navigation; request permission only at point of use. | Entry from all tabs; close with draft; denied permission; repeated tap; restart restore. |
| CRT-002 — camera/gallery permissions/photo editing | User chooses camera/gallery; crop/rotate/text preview before commit; original retained where allowed. | Use system picker where possible; permission denial gives settings guidance and alternative. | Limited photos; one-time permission; rotate metadata; low storage; edit cancel. |
| CRT-003 — video capture/upload/edit | Capture/import, trim, choose thumbnail, captions, preview and upload with progress/resume. | Validate codec/duration/size; transcode distinct from publish; data-saver quality change disclosed. | Unsupported codec; background interruption; chunk retry; thumbnail failure; caption accessibility. |
| CRT-004 — media library/reuse/transcode/storage | Reuse only authorized existing media; show upload/transcode/thumbnail/ready/failed. Delete/replace follows reference counts and retention. | DB references and object lifecycle stay consistent. Never delete shared media still referenced; orphan cleanup delayed/audited. | Reuse permissions; orphan cleanup; transcode failure; account deletion; shared media reference. |

### 9.6 Wallet, safety, administration and platform operations

| ID / scope | Expected user behaviour | Authority, states and failure rules | Essential tests |
|---|---|---|---|
| WAL-001 — Wallet home, ledger, receipts | Me → Wallet shows approved informational history/receipts; entry opens detail and receipt if supported. | Immutable authoritative ledger; distinguish pending/posted/reversed/failed. No movement implied. | Duplicate event; receipt authorization; stale balance; pending vs posted; retention. |
| WAL-002 — internal transfers/limits/risk (GATED) | No active transfer control in R1. Future flow previews recipient, amount, fee and limit before confirmation. | GATED; provider/legal/Owner approval. Server checks recipient, risk, limits and idempotency. | Gated endpoint bypass; recipient mismatch; duplicate transfer; limit race; risk hold. |
| WAL-003 — external funding/payouts/disputes/reconciliation (GATED) | No funding/withdrawal/payout control active. Future status clearly pending/failed/confirmed after provider verification. | GATED; no funds movement until approved. Unknown outcome remains pending pending reconciliation. | Provider timeout; duplicate webhook; payout reversal; KYC expiry; mismatch. |
| WAL-004 — onboarding, balance, currency, transaction detail/statements | If informational Wallet enabled, explain eligibility/source, show currency and transaction details; export only if supported/authorized. | Currency is explicit, not inferred from locale. Stale balance marked; no cross-account statement leakage. | Currency mismatch; stale cache; export access; identity switch; zero balance. |
| WAL-005 — deposits, withdrawals, transfers, bill pay, limits/fees (GATED) | All controls unavailable until approved; explain inactive capability without collecting payment credentials. | GATED; no live API/funds. Server flags and audit enforce disabled state; terms/limits/fees approved before activation. | Deep link; feature-flag bypass; stale config; unsupported country; disabled provider. |
| WAL-006 — payment status, reversals, fraud, disputes/support (GATED) | Detail distinguishes pending/confirmed/failed/reversed/review/disputed and provides case/support route. | GATED for financial activity. Status from ledger/provider reconciliation, never client redirect. | Redirect spoof; reversal; duplicate event; dispute freeze; support authorization. |
| SAF-001 — report, block, appeal, moderation | Report content/account/message/listing with category and optional evidence; block controls consistent; eligible decisions expose appeal. | Private deduplicated case; receipt is not takedown promise. Moderation and appeal authority separated. | Retry; malicious evidence; block propagation; late appeal; moderator conflict. |
| SAF-002 — complaints, evidence, queues, enforcement/escalation | User sees case reference, evidence request, status, next action and closure/appeal. Staff queue prioritizes severity/policy. | Evidence least-privilege; retention/legal hold; staff actions reason-coded and immutable audit. | Upload failure; duplicate case; unauthorized staff; missed escalation; appeal chain. |
| SAF-003 — spam, rate limits, device risk/account protection | Clear security alerts and recovery guidance; abusive actions rate-limited with retry guidance. | Risk signals protected from attackers. False positives have recovery/support path; no indefinite lock without review policy. | OTP abuse; spam burst; device change; false positive; recovery attack. |
| ADM-001 — admin console, roles, audit | Staff enter separate admin shell after authorization; see only permitted queues/actions. | Server-enforced scoped RBAC, revocable sessions, access/action audit. No shared superuser client role. | Role escalation; revoked token; missing audit; direct API access; minimization. |
| ADM-002 — user/profile/seller/listing/order moderation | Staff inspect case-relevant record, apply approved moderation, request info or escalate; user sees understandable outcome. | Mask sensitive data by default; no bypass of financial gates. Record actor/reason/time/evidence. | Wrong-target moderation; staff overreach; payout attempt; appeal; audit completeness. |
| ADM-003 — announcements/support/staff approvals | Staff draft, preview and publish scoped service notices; handle support cases; restricted actions require second approval. | Versioned audience scope; no impersonation. Separation of duties enforced where required. | Wrong audience; duplicate send; unapproved publish; self-approval; audit gap. |
| ADM-004 — private Project Owner console | Owner-only dashboard summarizes platform, users, sellers, marketplace, orders, AI and operations; gated finance is informational only. | Owner authority distinct from staff; step-up auth and access logs. Metrics show freshness/definitions; tile is not an action. | Staff denied; stale metric; step-up; sensitive export; gated action. |
| ADM-005 — owner authority, delegated RBAC, privileged approval | Owner grants/revokes narrow staff capabilities, reviews approvals and inspects immutable access/action history. | Only Owner can grant; step-up for privilege changes; staff cannot self-grant or grant Owner authority. | Privilege escalation; owner recovery; self-grant; approval replay; audit tamper. |
| GLO-001 — locale, language, currency, timezone | Settings choose language/region/timezone; format dates/numbers; show currency code where ambiguous. Language does not silently change legal/account country or price currency. | Locale is preference; server stores canonical values/timestamps. | Locale change; timezone edge; NGN format; language fallback; currency mismatch. |
| GLO-002 — multilingual, region, RTL readiness | English baseline; Hausa, Igbo and Yorùbá staged. View original and machine translation where offered; long strings and future RTL supported. | Translation quality labelled/reviewed; legal/financial copy requires approved translation. Stage order remains Owner decision. | Diacritics; long strings; mixed language; fallback; RTL; translation error. |
| REL-001 — weak network/offline/retry/degradation | Safe cached reads with freshness; resumable uploads; drafts persist. Each action says queued, not sent, pending or confirmed. | Classify cacheable/queueable/online-only. Never queue money movement, destructive action or public publish without approved protocol. | Offline launch; reconnect storm; duplicate retry; stale cache; app kill upload; conflict. |
| OBS-001 — logs, metrics, traces, crash and health | Dashboards show service health/correlated traces; support diagnoses failures without message contents/secrets. | Structured redacted logs, correlation IDs, bounded retention and access audit. Health/readiness truthful. | Secret/PII scan; trace correlation; DB-down readiness; retention expiry. |
| OBS-002 — crash/performance/alerting/incident audit | Capture crashes, startup/render/API latency and incidents; alerts have owner, severity and runbook. | Sampling/privacy filters; deduplicated alerts; incident actions recorded. | Offline crash upload; alert storm; missing owner; PII breadcrumb; closure evidence. |
| PAY-001 — provider abstraction, authorization, signed webhooks, settlement (GATED) | No provider payment live. Future adapter presents consistent status with provider reference/receipt. | GATED. Verify signature, amount, currency, merchant, reference and idempotency server-side. Redirect is not proof. | Invalid signature; duplicate webhook; amount mismatch; wrong account; replay; outage. |
| PAY-002 — refunds, chargebacks, reversals, payouts, audit (GATED) | No refund/payout live. Future case shows amount, reason, status and next action after approval. | GATED. Immutable ledger; reversal is a new event, never deletion of history. | Partial refund; chargeback after payout; duplicate reversal; reconciliation drift; unauthorized export. |
| CMP-001 — policy register/jurisdiction | User sees current applicable policy and version; staff tracks jurisdiction, owner and review date. | Policy applicability is explicit by country/storefront; stale acceptance triggers re-acceptance. | Version change; wrong jurisdiction; expired policy; acceptance audit. |
| CMP-002 — consent, data inventory, deletion/retention | Settings explain data purposes and allow applicable access/export/deletion requests and consent changes. | Purpose/version/time recorded; deletion orchestrated across systems/processors/backups subject to legal holds. | Withdrawal; partial deletion; processor failure; legal hold; duplicate request. |
| CMP-003 — UGC moderation/child-safety/prohibited content | Users can report/block; policy explains prohibited content and safety escalation. | Age and child-safety gates are server-enforced; specialist escalation and evidence access restricted. | Underage access; prohibited content; urgent report; escalation failure; evidence privacy. |
| CMP-004 — seller verification/restricted goods/terms/takedown | Seller accepts terms; listing category and restricted goods checked; takedown reason and appeal visible. | Marketplace policy engine enforces country/category eligibility; verification and takedown audited. | Prohibited listing; region restriction; seller appeal; repeated relisting; false badge. |
| CMP-005 — billing classification/provider/KYC/AML (GATED) | No financial capability enabled until store/provider/regulatory classification is approved. | GATED. Provider written approval, jurisdiction and compliance controls required; no real funds. | Gated route; unsupported store SKU; KYC expiry; provider rejection; audit. |
| CMP-006 — AI governance/provider/data consent | AI entry explains provider/data use; user controls history/attachments and confirms consequential actions. | Model/tool registry, consent, least privilege, safety evaluation and audit; model text never grants authority. | Provider change; prompt injection; data disclosure; confirmation bypass; retention. |
| CMP-007 — SDK/API/vendor governance | No user-facing screen required; staff/engineering maintain provider inventory, scopes, terms, DPA, SBOM and review status. | New SDK/provider blocked until privacy/security/terms/cost/exit review and Owner approval where required. | Unreviewed dependency; permission drift; expired DPA; SBOM gap; deletion test. |
| CMP-008 — incidents, breach/support/regulator requests | Support and staff can open incident/case, record severity, owner, containment, communications and closure. | Restricted access, retention, legal review and documented notification decisions. | Incident escalation; missed deadline; unauthorized disclosure; closure without evidence. |
| CMP-009 — accessibility | Core journeys work with screen reader, text scaling, contrast, reduced motion, keyboard/switch and captions. | Accessibility is a release gate, not optional polish; status never conveyed by color alone. | VoiceOver/TalkBack; 200% text; focus order; reduced motion; contrast; captions. |
| CMP-010 — copyright/IP/media licensing | Upload flow confirms rights; report/takedown and counter-notice route exists; licensed assets tracked. | Music/catalogue features remain disabled without rights. Preserve notice/evidence and repeat-infringer policy as legally approved. | Copyright report; counter-notice; unlicensed music; asset provenance; takedown propagation. |

### 9.7 Release integrity

The 81 rows above preserve the authoritative release composition: **62 CORE / 12 GATED / 7 LATER**. Stories (SOC-005), groups (SOC-006), group messaging (MSG-005), conventional calls (MSG-003), advertising (MKT-011), shopping assistant (AI-003) and AI voice/search/recommendations (AI-004) remain LATER. Checkout, custody, refunds, transfers, funding and payouts remain GATED. Wallet history is distinct from money movement. Money Planner remains excluded as a capability. A route existing does not make its feature live.

## 10. Route and screen coverage audit

### 10.1 Route-count discrepancy — must be reconciled

The canonical route tables in P1-003 contain **143 route entries**: AUTH 12, HOME 8, DISC 7, MKT 16, CRT 10, MSG 10, ME 30, BUS 13, GLO 12, SHR 6 and ADM 19. This confirms the previously reported 143-route count. A broader text-token scan found 181 distinct route-like IDs because it also counted IDs repeated in diagrams, aliases and cross-references (including RT-* references); those are not 181 canonical route rows. Do not count references as routes. RT-* references must be classified separately against their owning operational/test specification and are not added to the 143 canonical route count unless P1-003 formally adds them.

The separate route-to-feature inventory is now in docs/phase1/FYNX_ROUTE_BEHAVIOUR_TRACEABILITY_MATRIX.md. It enumerates all 143 canonical rows without changing P1-003.

### 10.2 First-pass route-family to behavior crosswalk

- AUTH-* → ID-001/003, ID-002, CMP-001/009: welcome, account creation, verification, recovery, profile setup, policy, re-acceptance, MFA and age gate.
- HOME-* → SOC-001–007: feed, post, comments, stories, saved content and groups. LATER surfaces stay disabled/hidden in R1.
- DISC-* → SRCH-001–003, SOC-003/004: Discover, universal search/results, trends, people, short video and creator discovery.
- MKT-* → MKT-001–016, SRCH-002/003: Marketplace, category, product, search, shop, reviews, wishlist, compare, cart, checkout, orders and dispute. GATED routes show safe disabled state.
- CRT-* → CRT-001–004 and MKT-004/009: Create sheet, composer, camera, editor, drafts, listing, inventory, shop creation and verification.
- MSG-* → MSG-001–006, MKT-006, SOC-006: inbox, conversation, details, media, requests, new message, groups, search and product context. Group routes follow LATER disposition.
- ME-* → ID-002/004, WAL-001–006, AI-001/005, notifications, safety and support: profile, businesses, identity switch, wallet, AI history, orders, settings, privacy, security, language, accessibility and appeals.
- BUS-* → BIZ-001/002, MKT-009, CMP-004: Seller Centre, shop settings, listings, inventory, orders, staff and seller support.
- GLO-* → SRCH-001, AI-001, NTF-001–003, sharing, settings and global overlays. Each overlay returns to its exact origin.
- SHR-* → public share landing for product/shop/profile/content; re-check authorization and redirect to canonical authenticated destination; never expose private content.
- ADM-* → ADM-001–005, SAF-002/003, CMP-001–008 and OBS-001/002: staff admin and private Owner Admin with separate authorization.
- RT-* → REL-001, OBS-001/002 and cross-cutting compliance/operations. Confirm each operational route's owning feature in the final matrix; do not treat it as a consumer tab.

### 10.3 Route-level acceptance

Every route ID must prove: canonical identity; authentication/role/object authorization before rendering; every declared entry origin; correct Back/close and state restoration; loading/populated/empty/stale/offline/permission-denied/unavailable/retry states as applicable; malformed/deleted/private/revoked target safety; accessibility/localization; privacy-minimized analytics; and server-side release disposition. A hidden button is not a security gate.

## 11. Source reconciliation and outstanding evidence

### 11.1 Sources checked on this branch

- FYNX_FEATURE_REGISTER.md — 81 feature IDs.
- phase1/P1-001-RELEASE-SCOPE-MATRIX.md — 62 CORE / 12 GATED / 7 LATER.
- phase1/P1-003-ROUTE-REGISTRY.md — route paths, parent, auth, role and feature mapping.
- FYNX_2.0_CONNECTED_PRODUCT_AND_SCREEN_SPECIFICATION.md — screen references and user journeys.
- FYNX_UI_NAVIGATION_INTERACTION_RULES.md and FYNX_DESIGN_SYSTEM.md — five-tab, Create and mirror-glass rules.
- FYNX_MARKETPLACE_PRODUCT_EXPERIENCE.md — buyer/seller and marketplace positioning.
- FYNX_SECURITY_PRIVACY_AI_RULES.md and FYNX_COMPLIANCE_AND_PLATFORM_RULES.md — security/privacy/legal boundaries.

### 11.2 P1-002 specification audit

The Phase 1 blueprint defines P1-002 as expanding every Feature Register entry into the Master Specification template (problem/persona, entry points, journeys, UI states, data/API, roles/privacy, analytics/notifications, abuse, dependencies, tests and release placement). It does not name seven separate files. P1-003, however, lists P1-002-* (all seven specification files) as a dependency, and individual route notes refer to P1-002-A/P1-002-B. Targeted repository searches on this branch did not locate those seven named artifacts. This is a governance/documentation inconsistency, not proof that the work was never done. The authoritative P1-002 deliverable location and its seven-file naming (if that was the intended format) must be confirmed from the original task/PR evidence. Until then, this document's 81 feature contracts are a Project Lead consolidation, not a substitute claim that the historical P1-002 package has been audited.

### 11.3 Confirmed feature-ID and dependency-map conflicts

The following source conflicts were found while comparing the Feature Register, P1-001 Release Dependency Map, P1-003 Route Registry and connected-product specification. These are not silently corrected here because the canonical owners/Project Owner must approve any ID remapping.

| Conflict | Canonical Feature Register meaning | Conflicting source evidence | Required resolution |
|---|---|---|---|
| SOC-005 / SOC-006 | SOC-005 = Stories/status; SOC-006 = Groups/communities | P1-001 Release Dependency Map §3 reverses these labels (SOC-005 groups, SOC-006 Status/Stories). P1-003 HOME-004 maps Stories to SOC-005 and HOME-006/007 maps groups to SOC-006, which agrees with the Feature Register. | Correct the P1-001 dependency-map labels; do not renumber features. |
| SOC-003 / SOC-004 | SOC-003 = feed ranking/following/relationships/profile activity; SOC-004 = post detail/comments/reactions/mentions/hashtags/audience | P1-001 dependency map describes SOC-003 as short video and SOC-004 as discovery/ranking; P1-003 DISC-006 short video is also mapped to SOC-003. | Confirm whether short-video behavior is part of SOC-001 or another existing feature group; correct the P1-001/P1-003 crosswalk or formally amend the Feature Register with Owner approval. |
| MSG-002 / MSG-005 | MSG-002 = delivery/read/retry/reconnect/search; MSG-005 = group membership/roles/invites and controls (LATER) | P1-001 dependency map labels MSG-002 as group messages (CORE). P1-003 route table also associates group routes with multiple feature IDs. | Keep group messaging under the LATER group dependency unless Owner explicitly changes scope; correct the mislabeled dependency text and route mapping. |
| MKT route-to-feature mappings | Feature Register: MKT-005 = wishlist/collections/compare/alerts; MKT-007 = cart/checkout; MKT-008 = fulfillment/tracking/returns/refunds/disputes; MKT-009 = verified reviews/Seller Centre/inventory; MKT-012 = fees; MKT-013 = protected lifecycle; MKT-014 = delivery/pickup; MKT-015 = inventory reservation; MKT-016 = provider webhooks/reconciliation. | P1-003 route rows MKT-006/MKT-007 (shop/product reviews) map to MKT-015; MKT-008/MKT-009/MKT-010 (saved/collection/compare) map to MKT-005; MKT-011/MKT-012 (cart/checkout) map to MKT-007; MKT-013/MKT-014/MKT-015 (confirmation/orders/order detail) mix MKT-008/MKT-013/MKT-014/WAL-005; MKT-016 dispute maps to MKT-012. Some are sensible broad links, but review routes should map to MKT-009 and dispute/return routes need MKT-008/MKT-013/MKT-016/PAY-002/WAL-006 as applicable, not only fee snapshots. | Re-audit every MKT route's Feature column against the Feature Register and P1-001 release map. Preserve route IDs; correct only the feature-owner crosswalk after review. |
| P1-002 artifact naming | Phase 1 blueprint says expand entries into Master Specification template. | P1-003 assumes seven P1-002 files and references P1-002-A/B. | Reconcile task deliverable history and publish one canonical artifact index. |

**Important:** the Feature Register IDs remain the feature authority. Route IDs are a separate namespace even when they share prefixes/numbers; do not assume route ID MKT-007 means feature ID MKT-007. The Route Registry's Feature column must be checked explicitly. The route matrix records current source mappings, not approval of their correctness.

### 11.4 P1-005 API/event/data-contract audit

The Phase 1 blueprint defines P1-005 deliverables as architecture overview/module map, ERD/data dictionary/data ownership matrix, API contract catalogue/event schemas, ADRs and environment/deployment/migration/recovery plan. The current Architecture Decisions document confirms DEC-043's starting baseline but explicitly says P1-005 remains PARTIAL and technical acceptance gates remain open. This pass has not established a complete inventory of those P1-005 artifacts. Therefore this document defines observable behavior and authority boundaries, not invented endpoint names or payload schemas. No endpoint, event, field, table or enum is approved solely because it appears here. The next pass must locate/fetch the actual P1-005 artifacts and map each behavior mutation/read to approved API/event/data contracts and contract-test references. Mismatches must be recorded, not guessed around.

## 12. Cross-feature test matrix

| Test family | Required scenario | Expected result |
|---|---|---|
| Happy path | Valid user performs action with correct role/network | One authoritative transition and clear confirmation |
| Validation | Missing, malformed, out-of-range or stale input | Inline explanation; no unintended partial mutation |
| Authorization | Wrong user/role/tenant, revoked session, private object | Server rejects; no sensitive data in UI/logs |
| Offline | Interrupted before/after server acceptance | Distinguish not submitted, pending and confirmed; no duplicate |
| Retry/idempotency | Double tap, timeout, restart, repeated event | One logical operation; status reconciliation |
| Concurrency | Two actors modify stock/profile/membership/state | Deterministic conflict; authoritative state preserved |
| Privacy | Private/deleted/blocked/expired object via cache/search/notification/share/AI | No leakage; safe unavailable/permission state |
| Accessibility | Screen reader, keyboard/switch, large text, contrast, reduced motion | Essential actions operable and understandable |
| Localization | English, Hausa, Igbo, Yorùbá; long strings/diacritics/currency/date/time | No clipping or meaning loss; approved legal/financial translation |
| Performance | Cold start, scroll, media decode, search, chat history, poor network | Agreed budgets; bounded preload and memory |
| Observability | Failure and sensitive action | Correlation/audit without secrets or content leakage |
| Release gate | GATED/LATER route invoked directly or with stale config | Server disposition enforced; no gated action executes |

## 13. Owner decisions — recommendations are not approvals

Feed ranking/defaults; Create/ Home shortcut reconciliation (DEC-034); seller verification tiers; inspection duration/auto-completion (DEC-033); fees (DEC-036); conventional calls (DEC-037); advertising (DEC-038); launch market/currency; messaging encryption/key recovery/backups; AI provider/data/retention/Studio scope; Wallet/payment activation (DEC-020); and Hausa/Igbo/Yorùbá rollout order remain open where the governing decision log says so. No recommendation in this document closes them.

## 14. People discovery, contact matching, QR identity, sharing and growth — PROPOSED EXTENSION

**Status:** Project Lead recommendation for Project Owner review. This section expands existing feature contracts; it does not create a new top-level product domain, authorize implementation, or change any release disposition.

### 14.1 Fit with the existing FYNX product

This capability belongs inside the existing connected product. Do not create a separate Friends app, contact-management system, referral platform, search engine, AI provider, notification provider or database.

| User outcome | Existing capability to extend | Boundary |
|---|---|---|
| Find a person by username or permitted phone lookup | SRCH-001/002/003; ID-002/003 | One permission-aware search/identity service; phone verification is not public discovery consent. |
| Discover suggested people | SOC-003; SRCH-002/003 | Suggestions are explainable, privacy-filtered and controllable; ranking remains subject to the existing Owner decision. |
| Open a profile and connect | ID-002/004; SOC-003; SOC-007; MSG-001 | Reuse canonical profile, relationship, block and conversation state. |
| Scan or show a personal QR | ID-002; SRCH-002; existing profile/share surfaces | QR resolves to a revocable opaque public profile token, never a database ID or credential. |
| Share FYNX, a profile, post, shop or product | SOC-002; GLO-003; existing SHR share surfaces | Reuse the native system Sharesheet and canonical share-link resolver. |
| Invite a new person | SOC-002 plus a proposed invitation sub-capability | Referral attribution is an extension of sharing; staff invitations remain separate. |
| Notify about a connection or invitation | NTF-001/002/003 | Emit only after an authoritative state transition; respect preferences and deduplicate. |
| Draft an invitation or explain discovery | AI-001/002; AI-004 only within its existing LATER disposition | AI drafts or explains; it does not search private contacts, send, follow or message autonomously. |
| Prevent abuse and enforce privacy | ID-003; SOC-007; SAF-001/002/003; CMP-002/006 | Central policy and server authorization apply across all entry points. |
| Review platform growth | ADM-004/005; OBS-001/002 | Owner-level aggregate metrics, access-controlled and privacy-minimized; no default access to raw private searches or conversations. |

**Canonical feature IDs remain unchanged.** SRCH-002 already covers permission-aware people search; SOC-002 already includes sharing; SOC-003 already includes relationships and suggested connections; MSG-001 already owns direct conversation entry; ID-002/003 own profile and verified contact controls. The Feature Register does not currently name a dedicated QR or referral feature. Treat QR identity and invitation attribution as proposed sub-capabilities of those existing IDs unless the Owner later approves a new feature ID.

### 14.2 Entry points and navigation

- Messages Inbox: an **Add People (+)** action opens the existing new-message/person picker (MSG-001 / route MSG-006) with tabs or filters for username, phone lookup, QR scan and selected contacts where supported.
- Discover: People suggestions and people search remain in Discover (DISC-005 and the existing search overlay/results routes). Do not add a sixth bottom tab.
- Me/Profile: **My QR** and **Share Profile** are contextual profile actions. They must not create a second profile route or duplicate profile identity.
- Global Share sheet (GLO-003): share FYNX, the user's profile, eligible posts, products, shops and eligible group invitations using one reusable share component.
- Existing public share landing/resolver routes (SHR-004 and SHR-006) should resolve canonical destinations. Referral links may use the generic resolver only after its token-purpose contract is explicitly extended and tested. SHR-005 is currently a staff-invite route and must not be repurposed for consumer referrals.
- Do not add a new canonical route ID for QR, contact matching or referrals without reconciling the P1-003 route registry and obtaining Owner approval. A screen/sheet can be specified as a subview of an existing route where appropriate.

### 14.3 Find people by username

1. User opens Add People or Discover People and enters a username.
2. Search normalizes only the documented username rules (case/Unicode/allowed characters); it must not silently rewrite a different person's handle.
3. Exact match is preferred. Suggestions are returned only when the account's discoverability and audience policy permit them.
4. Result cards expose only approved public profile fields and a canonical profile destination.
5. Follow, relationship request, message or profile actions are shown only when the viewer and target's settings, relationship state, age/safety policy and block state permit them.
6. A username change invalidates or redirects old handles according to a documented alias/retention policy; impersonation/lookalike reporting remains available.

Acceptance: exact and partial query; Unicode/lookalike handles; case normalization; private profile; blocked pair; deleted/suspended account; stale index; username change; rate limit; empty results; query cancellation and retry.

### 14.4 Find people by phone number

- Phone lookup is optional and separate from account verification. A verified phone number does **not** automatically mean the account owner consents to being found by phone.
- User may enter a number with country selection; the server canonicalizes valid numbers to E.164 using a maintained numbering library and returns generic outcomes where privacy requires.
- Lookup must use a keyed, server-side index (for example, a keyed HMAC of the canonical number with managed key rotation), not a plain hash that permits offline dictionary attacks. Never expose the index, canonical phone or matching account's private number.
- Before lookup, apply account discovery preference, viewer eligibility, block/restriction, age/safety and anti-abuse policy. A non-discoverable account must not be distinguishable from a non-member through response text, timing or metadata.
- Apply per-account, per-device, per-network and risk-based limits; detect distributed enumeration; use progressive friction and security monitoring without revealing thresholds to attackers.
- Do not use phone lookup as an authentication bypass, password recovery oracle or public profile identifier.
- A no-match result may offer a user-initiated invitation flow, but must not confirm whether a hidden/non-discoverable FYNX account exists.

Acceptance: country-code parsing; invalid/ambiguous numbers; verified-but-not-discoverable account; non-member; blocked pair; high-volume and distributed enumeration; timing comparison; key rotation; account deletion/number change; generic response consistency.

### 14.5 Selected contacts — minimum-scope design

**Default recommendation: user-selected contacts only; no automatic address-book upload and no broad READ_CONTACTS permission for an invite/referral-only use case.**

- On Android 17/API 37+, use the system Android Contact Picker and request only the fields needed (normally a selected phone number, not every contact field).
- On older Android versions, use the narrowest available system contact-selection intent/picker and process only the contact explicitly selected. Do not assume the Android 17 picker exists on older OS versions.
- Do not add READ_CONTACTS merely to make inviting friends easier. Google Play's current guidance says apps whose use case is only inviting/referring someone should not request broad contact access; broad READ_CONTACTS on apps targeting Android 17/API 37+ requires the picker to be insufficient for core functionality and a Play Console declaration/review.
- Explain what selected data will be used for before opening the picker. Declining or cancelling must not block username, phone-entry, QR or normal messaging features.
- Process the selected values ephemerally where possible. Do not upload, persist, hash, log or retain unrelated address-book entries. If matching is performed server-side, disclose that selected contact data is sent for matching, minimize fields, protect transport and define deletion/retention.
- No background contact sync, silent re-checking, contact graph building or invitations to people without the user's explicit choice.

Google Play policy reference and Android version compatibility must be rechecked immediately before release; policy dates and platform APIs can change.

### 14.6 QR identity

**My QR**
- Show a QR code for a public, revocable profile-sharing token; provide native share/save and copy-profile-link actions.
- Token must be random, high entropy, non-sequential, scoped to the intended share purpose, revocable and replaceable. It must not encode a database ID, phone, email, access token, session token or private profile fields.
- A QR refresh revokes the old token according to a clear user-visible warning. Rotation does not change the account's canonical identity.

**Scan QR**
- Ask for camera permission only after the user chooses Scan QR. Provide a manual link/username fallback.
- Parse a strict allowlist of FYNX link formats; reject arbitrary schemes, malformed payloads, oversized data and unexpected redirects.
- Resolve the token on the backend, then re-check account status, privacy, block relationship and current visibility before opening the canonical profile.
- Expired, revoked, malformed or unavailable tokens produce a safe explanation and retry path; they never reveal token ownership or private profile existence.
- Scanning a QR opens a profile; it does not automatically follow, message, add a contact or send an invitation.

Acceptance: valid token; revoked/expired token; replay; copied token; malformed/deep-link injection; account deletion/suspension; block after QR creation; privacy changed after QR creation; camera denied; manual fallback; token rotation and cache invalidation.

### 14.7 Share FYNX, profiles and content; invitation lifecycle

Use the native platform Sharesheet rather than building separate WhatsApp, Telegram, SMS or email integrations. FYNX creates a short-lived or appropriately scoped link and a neutral preview; the user chooses the destination app and confirms sending there.

Supported share targets are governed by the source object's permissions:
- FYNX app landing/invitation;
- the user's own profile;
- public or audience-authorized posts;
- public shop and product pages;
- group invitation only where the group feature is enabled and the inviter has permission (SOC-006 remains LATER in Release 1).

Invitation lifecycle:
1. User selects Invite Friends and sees what will be shared.
2. Backend creates or reuses an opaque invitation token with expiry, revocation and purpose scope.
3. OS Sharesheet opens; FYNX does not silently send SMS or messages.
4. Recipient opens a web/app landing page. Existing users resolve to the canonical in-app destination; new users see the appropriate store/web onboarding path.
5. Registration and attribution are recorded only after the recipient's own consent and successful qualifying event; opening a link is not a registration or connection.
6. The inviter sees a privacy-safe status such as shared/opened/joined only where policy permits. Do not expose the invitee's private activity or contact details.
7. Duplicate taps, link previews, crawlers and repeated opens do not create duplicate conversions or rewards.

Referral rewards, incentives, ranking boosts and financial benefits are **not** included by this proposal and require separate commercial, fraud, tax, store-policy and Owner approval. No monetary reward is implied.

### 14.8 Suggested people and relationship safety

- Suggestions may use permitted signals such as voluntarily selected contacts, mutual follows/connections, declared interests or public interactions only after purpose, consent and privacy review.
- Do not infer sensitive traits, expose hidden contact relationships, or suggest a blocked/restricted account to either party.
- Provide user controls to dismiss a suggestion, reduce a signal/source where feasible, manage discoverability and understand the broad reason for a suggestion.
- Apply privacy and safety eligibility before ranking, not after returning a result. Ranking remains Owner-controlled; this section does not approve a ranking formula.
- Follow/request/message actions reuse canonical relationship and messaging services and remain subject to idempotency, recipient settings and block rules.

### 14.9 AI assistance boundary

- AI-001 may explain how to find people and help navigate existing authorized discovery features.
- AI-002 may draft an invitation in English, Nigerian Pidgin, Hausa, Igbo or Yorùbá for the user to review and edit.
- AI-004 remains LATER for AI search/recommendations/voice; this proposal does not pull it into Release 1.
- AI may query only the existing authenticated FYNX search/capability registry with the current user's authorization. It cannot inspect the device address book, enumerate accounts, reveal hidden profiles, bypass blocks, or invent people.
- AI never sends an invitation, follow, relationship request or message without a separate user action and the same server-side authorization as the normal UI.
- No raw private prompts, contact lists or private message contents are exposed to administrators through growth analytics.

### 14.10 Notifications and privacy-safe growth measurement

- Connection/request/invitation notifications are emitted only after authoritative server events, carry opaque references and deep-link through the canonical route registry.
- Push is best-effort; in-app state remains authoritative. Respect notification preferences, quiet controls, blocked relationships and lock-screen privacy.
- Proposed aggregate measures: invitation tokens created; share-sheet launches (not proof of message sent); landing visits; completed registrations attributed under a defined consent model; QR profile opens; permitted phone/username lookup success; contact-picker selection completion; accepted connections; abuse/rate-limit events.
- Define denominators, attribution windows, bot/link-preview filtering, deduplication, retention and deletion. Avoid collecting the actual phone number, address-book contents or raw search text for analytics.
- ADM-004 may show aggregate and thresholded cohort metrics with freshness, definitions and minimum cohort sizes to reduce re-identification. Individual-level investigation requires a separate, case-based, least-privilege safety/support reason and audit trail; it is not a growth dashboard default.
- AI-generated summaries must use only these authorized aggregates and disclose limitations; small cohorts and sensitive categories are suppressed.

### 14.11 Proposed logical data concepts — not approved physical schema

These names describe concepts only and do not assert that tables already exist or authorize migrations:
- discovery preferences attached to the existing user/profile privacy model;
- keyed phone lookup index, separately protected from public profile data;
- revocable public profile/QR token;
- invitation token and its status/expiry/purpose;
- deduplicated invitation lifecycle events and consent-aware attribution;
- existing block/restriction and relationship records reused as the policy source.

Before P1-005/Phase 2 data-contract acceptance, inspect the actual ERD, data dictionary and API/event catalogue. Prefer extending existing user, privacy, relationship, share-link, notification and audit records. Do not create parallel block, relationship, profile, contact or notification tables. Define ownership, uniqueness, idempotency, key rotation, retention, deletion, export and backup behavior before any migration.

### 14.12 Failure and recovery contract

| Condition | Required behavior |
|---|---|
| Username/phone has no permitted result | Generic no-result state; preserve input; optional user-controlled invite action without account-existence disclosure. |
| Private/non-discoverable account | Omit or return the same safe unavailable response as policy requires; no profile metadata leak. |
| User blocked/restricted | No discovery, contact or notification path that bypasses the block. |
| Contact picker cancelled/permission unavailable | Continue with manual username/phone and QR; explain no penalty. |
| Camera denied or unavailable | Offer manual username/link entry. |
| QR malformed, expired or revoked | Safe error, no redirect to untrusted scheme, scan-again/manual fallback. |
| Invitation expired/revoked | Explain expiry and let the inviter create a new link; old token stays invalid. |
| App not installed | Safe web landing and official store destination; preserve intended public target without leaking private data. |
| Weak network / timeout | Preserve query and draft; distinguish not-submitted from unknown outcome; reconcile before retry. |
| Duplicate share/open/webhook/event | Idempotent processing; no duplicate conversion, notification or reward. |
| Abuse or enumeration suspected | Risk-based throttling/challenge and monitoring; avoid disclosing detection thresholds. |
| Account deleted/suspended or privacy changed | Re-check at resolution time; invalidate or restrict existing tokens as policy requires. |

### 14.13 Release and approval placement

- **Phase 2 foundation:** document contracts and security boundaries only; no new production implementation is authorized by this proposal. Reconcile existing search/profile/share/deep-link services and P1-005 contracts first.
- **Release 1 candidate, subject to Owner review:** username discovery, privacy-aware people suggestions, profile sharing, QR profile links, user-initiated native sharing, phone lookup only if privacy/legal review approves the design, and minimal invitation attribution. All must reuse existing IDs and services.
- **LATER/dependency-bound:** group invitations remain tied to SOC-006 LATER; AI search/recommendations remain AI-004 LATER; any broader contact-sync or social-graph feature requires separate review.
- **Never enabled by this proposal:** broad address-book harvesting, automated bulk invitations, undisclosed contact uploads, paid referral rewards, unrestricted admin access to individual discovery histories, or AI-initiated sends.
- Existing GATED financial capabilities remain unchanged.

### 14.14 Owner decisions required before blueprint lock

1. Should phone-number discovery be enabled by default, disabled by default, or offered as an explicit opt-in? Recommendation: explicit opt-in, separate from phone verification.
2. Should a user's public QR resolve to a public profile only, or offer a separate limited “connect” action after the profile opens? Recommendation: profile only; user chooses follow/message.
3. Should invitation attribution be one-level (direct inviter only) with no rewards? Recommendation: yes for initial release.
4. What minimum aggregate cohort threshold and retention window should Owner Admin use? Must be defined with privacy/legal review.
5. Should phone lookup be included in Release 1 after privacy review, or held until a later release? No implementation until decided.

### 14.15 External policy references checked 2026-12-10

- Google Play, [Understanding Restricted Permissions with minimum scope alternatives](https://support.google.com/googleplay/android-developer/answer/16935362?hl=en): broad READ_CONTACTS is restricted for apps targeting Android 17/API 37+ unless the Android Contact Picker is insufficient for core functionality and the required Play Console declaration is accepted. Google specifically lists invite/referral-only use cases among those that typically should not request broad contact access.
- Android Developers, [Android 17 Contact Picker](https://developer.android.com/about/versions/17/features/contact-picker): available on Android 17/API 37+; users select specific contact fields. It is not backported to earlier Android versions.
- Google Play, [User Data policy](https://support.google.com/googleplay/android-developer/answer/10144311): selected contact data remains personal and sensitive data; disclosure, consent, security and purpose limitation still apply.

## 15. Completion status


- [x] One behavior contract for each of the 81 Feature Register IDs.
- [x] Proposed People Discovery, QR, sharing, invitation and privacy-safe growth behavior mapped to existing Feature Register IDs.
- [x] Contact-picker/Google Play policy checked against current official guidance.
- [ ] Owner decisions in §14.14; no new Feature IDs or route IDs approved.
- [x] Preserve 62 CORE / 12 GATED / 7 LATER and capability exclusions.
- [x] Product-wide action, state, privacy, offline, retry and navigation rules.
- [x] First-pass crosswalk for all route families in P1-003.
- [x] Enumerate all 143 canonical P1-003 route rows in docs/phase1/FYNX_ROUTE_BEHAVIOUR_TRACEABILITY_MATRIX.md; RT-* cross-references remain separately classified.
- [ ] Identify and inspect all seven exact P1-002 artifacts.
- [ ] Inspect complete P1-005 API/event/data contracts and map behavior to approved schemas.
- [ ] Resolve source contradictions and update decision log only where authorized.
- [ ] Project Owner review of proposed defaults/open decisions.

**Status remains DRAFT / INCOMPLETE pending the unchecked reconciliation items.** This is a substantive 81-feature behavior specification, not a claim that route/API contracts are fully reconciled and not implementation authorization.

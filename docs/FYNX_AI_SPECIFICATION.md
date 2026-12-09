# FYNX 2.0 — AI Product Specification
AI is a core product domain. Capabilities and release placement require provider validation and detailed design.

## AI surfaces
1. FYNX Assistant with user-scoped conversation history.
2. Contextual writing in post composer, listings and approved message fields.
3. AI Shopping Assistant using real catalogue data and access controls.
4. AI Seller Assistant for listings, replies and authorized shop insights.
5. AI Search and recommendations, with clear sponsored-result labeling.
6. AI Voice: speech input/output and possible realtime conversation.
<<<<<<< HEAD
7. AI Studio: creative workspace; exact scope of writing, photo editing, video editing, generation and templates remains open.
=======
7. AI Studio: creative workspace for approved writing and editing assistance. AI image generation and AI video generation are excluded from the inherited FYNX roadmap and must not be reintroduced without an explicit new Project Owner decision. AI-assisted photo editing is separate and remains to be scoped/approved.
>>>>>>> refs/remotes/origin/main
8. AI History and Files with user controls and retention rules.
9. AI Settings for privacy, consent, usage, connected tools and capability availability.

## Integration examples
- Suggest captions; user reviews before publishing.
- Suggest product descriptions/attributes; seller verifies accuracy.
- Natural-language shopping search returns actual catalogue items.
- Draft message text but never send without confirmation.
- Summarize only analytics the seller is authorized to see.

See FYNX_SECURITY_PRIVACY_AI_RULES.md for the mandatory AI capability boundary, authorization, privacy, confirmation and security rules.

## Safety and privacy
Consequential actions (send, publish, list, change settings, initiate payment) require explicit confirmation. AI cannot bypass server authorization or access unrelated private data. Disclose provider processing, define retention/deletion, minimize sensitive context, validate tool schemas/output, rate-limit, audit actions and provide fallback when AI is unavailable.

## Technical building blocks
AI gateway/provider abstraction, task-based model routing, scoped conversation store, authorized retrieval, permissioned tool registry, streaming/cancellation, usage metering, safety evaluations and privacy-aware observability.

## Reusable capability evidence found in old FYNX source (not runtime-certified)
- Authenticated, user-scoped AI conversations with create/list/load/delete operations.
- Persistent user/assistant messages and image attachments linked to authenticated media ownership.
- Bounded conversation history and context hints that are explicitly non-authoritative.
- Text assistant provider integration with server-side credentials; provider credentials are not placed in Android client code.
- Realtime voice sessions through a server-side session endpoint and Android WebRTC transport.
- A shared allowlisted tool registry with strict JSON argument validation and authenticated user scope.
- Message sending is prepared as a pending action; the user must separately confirm, and the backend performs the send.
- The old security verifier asserts that payments, refunds, purchases, transfers, deletions and settings changes are unavailable as AI actions.
- Abuse limits exist for assistant, direct tool and realtime session endpoints in the old backend verification design.

These are source-level findings from inspected files and verifier assertions. They do not establish production safety, provider availability, cost, quality or on-device runtime reliability.

## Open decisions
<<<<<<< HEAD
AI Studio exact scope; image/video generation; Release 1 features; model/provider and fallback; voice provider/cost/latency; history defaults and retention; quotas/tiers; regional data processing.

## Old-plan conflict
Old FYNX build documentation excludes AI image/video generation while mentioning AI creation assistance and an AI photo editor. FYNX 2.0 must explicitly resolve what AI Studio means rather than silently include or exclude these capabilities.
=======
AI Studio's approved editing/writing scope; Release 1 capabilities; model/provider and fallback; voice provider/cost/latency; history defaults and retention; quotas/tiers; regional data processing. AI image and AI video generation remain excluded unless explicitly reopened by the Project Owner.

## Old-plan conflict
Old FYNX build documentation excludes AI image/video generation while mentioning AI creation assistance and an AI photo editor. FYNX 2.0 must explicitly resolve what AI Studio means rather than silently include or exclude these capabilities.


## Language and localization requirement
Plan English, Nigerian Pidgin, Hausa, Igbo and Yorùbá for relevant app and AI experiences. AI translation must preserve meaning, identify uncertainty and avoid claiming certified/legal translation. The app's core navigation, settings, Marketplace labels, notifications and support journeys must not depend on AI to render correctly in the selected language.
>>>>>>> refs/remotes/origin/main

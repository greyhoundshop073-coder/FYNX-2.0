# FYNX 2.0 — Decision Log

| ID | Topic | Decision/direction | Status |
|---|---|---|---|
| DEC-001 | Product identity | Connected platform for social, communication, discovery and commerce | Agreed |
| DEC-002 | Brand line | “Connect. Discover. Trade.” | Agreed |
| DEC-003 | Fresh start | Separate FYNX 2.0 project; preserve old FYNX as reference | Agreed |
| DEC-004 | Money Planner | Exclude from initial scope; Wallet remains separate | Agreed |
| DEC-005 | AI | Core product domain, not late add-on | Agreed |
| DEC-006 | Marketplace | Full buyer/seller ecosystem with distinctive experiences | Agreed |
| DEC-007 | Visual identity | Clean premium mirror-glass direction | Agreed |
| DEC-008 | Layout | Measured, responsive, no duplicate headings/clipping/misalignment; screenshot approval | Agreed |
| DEC-009 | Old UI | Do not use old layout as design template | Agreed |
| DEC-010 | Main navigation | Five tabs in exact order: Home, Discover, Create, Messages, Me. Marketplace is prominent inside Discover and linked from Home/shop profiles; Seller Centre is nested inside Marketplace, not a tab. | Agreed |
| DEC-011 | Mobile framework | Select Expo + React Native + TypeScript as the FYNX 2.0 mobile direction, subject to the focused acceptance gates recorded in DEC-041 and its ADR. | Approved direction — 2026-12-10; validation gates open |
| DEC-012 | Backend | Modular monolith provisional | Proposed |
| DEC-013 | Infrastructure | Railway API/workers; Neon PostgreSQL; R2 media; GitHub source/CI | Proposed |
| DEC-014 | Launch market | Nigeria-first versus multi-market sequence | Open |
| DEC-015 | AI Studio | Photo editing, image/video generation and creative scope | Open |
| DEC-016 | Calls | Voice/video call release placement | Open |
| DEC-017 | Checkout | Checkout/escrow/payment release scope depends on providers/compliance | Open |
| DEC-018 | Compliance baseline | Adopt a living compliance register covering app stores, payment providers, privacy/regulation, AI, APIs/SDKs, IP, marketplace, safety and operations | Agreed |
| DEC-019 | Store billing | Separate digital in-app purchases from physical Marketplace payments; classify every SKU by storefront | Agreed |
| DEC-020 | Regulated funds | No live Wallet, custody/escrow, transfer or payout until jurisdiction-specific legal review and written provider approval | Agreed |
| DEC-021 | Privacy/UGC | Consent, deletion, age/safety controls, reporting, blocking and moderation are architecture-level requirements | Agreed |
| DEC-022 | Vendor governance | Every SDK/provider requires terms, privacy, security, data-transfer and exit review before adoption | Agreed |
| DEC-023 | Multi-chat collaboration | One Project Lead chat controls the source of truth; use three chats during Phase 0 and up to six total during implementation, with explicit task/file ownership and verified handoffs | Agreed |
| DEC-024 | Old FYNX experience retention | Every relevant session/workstream must inspect old-project evidence and classify prior capabilities ADOPT/ADAPT/REJECT/INVESTIGATE, preserving valuable outcomes without blind copying | Agreed |
| DEC-025 | Isolated Phase 0 technical POC | Authorize Architecture/Security/Compliance to run isolated React Native+Expo and Flutter mobile spikes, NestJS API/worker spike and PostgreSQL queue vs Redis/BullMQ comparison under `docs/research/FYNX_PHASE0_POC_AUTHORIZATION.md`; no production services, live money, real user data or production merge | Approved with boundaries |
| DEC-026 | Professional engineering standard | Adopt `docs/FYNX_PROFESSIONAL_ENGINEERING_STANDARD.md` as the governing baseline for maintainability, modular architecture, backward-compatible evolution, testing, CI/CD, reliability, observability, recovery, security, performance and release readiness | Agreed |
| DEC-027 | Mandatory governing-document read gate | Require every FYNX chat, agent and contributor to read current governing rules and task-relevant source-of-truth documents before work; enforce through repository contributor instructions, task opening records and PR checklist | Agreed |
| DEC-028 | Mandatory FYNX READ FIRST protocol | Adopt root `FYNX_READ_FIRST.md` as the first required reading for every FYNX chat, agent and contributor; require full governing-document reading and a startup declaration before work; enforce through `AGENTS.md`, specialist assignment text and PR/work-log evidence. This is auditable process enforcement, not an automatic platform lock. | Agreed |
| DEC-029 | Numbered phase-gate delivery governance | Adopt one numbered Phase 0–12 lifecycle, stable phase/task IDs, phase-first GitHub/chat/workflow/dashboard reporting, mandatory evidence-based exit gates, formal earlier-phase reopening and Project Owner approval before phase transition; see `docs/FYNX_ROADMAP.md` and `docs/research/FYNX_PHASED_DELIVERY_STRUCTURE_AUDIT.md`. Project Owner approval received in this conversation on 2026-12-07; this approves the roadmap and governance structure, not Phase 0 exit or production implementation. | Approved |


| DEC-030 | Marketplace placement | Marketplace is a first-class destination within Discover and is also reachable from Home product cards and shop/profile links; it is not a sixth bottom tab. Seller Centre remains inside Marketplace. | Agreed |
| DEC-031 | Buyer-protection outcome | Seller proceeds must not be released before buyer receipt and the required inspection/completion conditions. Active disputes freeze automatic completion and conflicting payout/refund. Live implementation remains gated by DEC-020. | Agreed |
| DEC-032 | Initial fulfillment model | Seller-arranged local delivery and seller/customer pickup are the initial product model. FYNX does not require an owned delivery company or carrier API for launch. Seller/rider delivery evidence is distinct from buyer receipt confirmation. | Agreed |
| DEC-033 | Inspection duration | Old FYNX starts a 48-hour inspection window only after buyer-confirmed receipt; auto-completion is blocked by an active dispute. Preserve as the initial proposal, but confirm exact duration and policy before blueprint lock. | Requires Project Owner approval |
| DEC-034 | Create flow consolidation | Selected references include both the original single-step Create composer and the newer Create Studio → Edit & Compose flow. Reconcile unique capabilities and approve one canonical creation flow before implementation. | Open |
| DEC-035 | Demo personas | Treat Amara Nwachukwu as the signed-in buyer and Amina Bello/Amina's Atelier as the seller/creator unless the Project Owner chooses a different fixture model; they need not be the same person. | Recommended |
| DEC-036 | Marketplace fee | Historical old code used a configurable fee and a 5% default. The previously discussed 5% fee is a candidate; payer, rate, categories, refunds and fee treatment require explicit approval. | Open |
| DEC-037 | Conventional calls | Voice/video icons appear in the Open Chat reference, but feature release/operational placement remains open. Do not expose active controls until the call service, permissions, privacy and tests are ready. | Open |
| DEC-038 | Marketplace advertising | Advertising Centre, targeting, budget charging, billing classification and campaign analytics require separate commercial, store-policy and provider approval; do not treat them as core checkout prerequisites. | Open |


| DEC-039 | Owner Admin | Add a private Owner Admin console for the Project Owner, distinct from Me/Profile, Seller Centre and delegated staff Admin. It has platform-wide oversight and owner-level authority with least-privilege staff roles, strong authentication, step-up confirmation and audit logs; financial actions remain legally/provider gated. | Agreed |


| DEC-040 | Phase 0 exit and bounded Phase 1 transition | On 2026-12-09 the Project Owner directed the Project Lead to close the existing Phase 0 and commence Phase 1. Accept a bounded GO based on reviewed exact-head POC/backend/native-build evidence and the canonical Phase 0 exit register. Physical-device/OS accessibility and comparative journey limitations are NOT RUN/PARTIAL, not PASS; they transfer to Phase 1 screen/architecture acceptance and remain hard gates before Phase 2 UI acceptance/public pilot. Legal, provider, app-store, wallet/custody and real-money permissions are not granted. This decision activates Phase 1 Product Blueprint and Architecture Lock only; it does not authorize Phase 2 production implementation. | Approved by Project Owner — 2026-12-09 |


| DEC-041 | FYNX 2.0 mobile framework | The Project Owner approved the Project Lead's evidence-informed recommendation to use **Expo + React Native + TypeScript** for the production mobile direction. Use custom Expo development builds (not Expo Go as the production development runtime), the React Native New Architecture, and native modules/config plugins where required. This decision does not claim that the Phase 0 comparative POC completed all TASK-01–TASK-12 journeys or proved React Native performance superiority; the POC exit register still records comparative journey work as PARTIAL. Before Phase 2 implementation, close the acceptance gates in `docs/adr/ADR-041-mobile-framework-expo-react-native.md`, including dependency compatibility, native Android/iOS builds, navigation/back/deep links, media, messaging/reconnect, notifications, accessibility, localization and runtime evidence. Exact SDK and package versions are deferred until compatibility checks. Flutter is not selected for the production client. This decision does not itself authorize Phase 2 production implementation. | Approved by Project Owner — 2026-12-10; acceptance gates open |

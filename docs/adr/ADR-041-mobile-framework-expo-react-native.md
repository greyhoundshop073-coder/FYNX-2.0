# ADR-041 — FYNX 2.0 Mobile Framework: Expo + React Native + TypeScript

**Phase:** 1 — Product Blueprint and Architecture Lock  
**Task:** FYNX-P1-005  
**Status:** SELECTED BY PROJECT OWNER; ACCEPTANCE GATES OPEN  
**Decision date:** 2026-12-10  
**Decision authority:** Project Owner, following Project Lead recommendation  
**Supersedes:** DEC-011's open framework-selection question  
**Related:** DEC-025, DEC-040, DEC-041; Phase 0 POC authorization and exit register

## 1. Decision

Use **Expo + React Native + TypeScript** as the production mobile framework direction for FYNX 2.0.

Use custom Expo development builds for development and native-runtime validation. Do not use Expo Go as the app's production-development environment. Adopt the React Native New Architecture. Preserve the ability to add/configure native libraries, config plugins and custom native modules where a FYNX capability requires them.

This decision selects one production mobile stack. It does not authorize Phase 2 production implementation, paid infrastructure, live payment integration or any financial capability.

## 2. Why this is the best fit for FYNX

FYNX is a connected, feature-rich consumer platform: social feed and short video, camera/gallery and media processing, direct and group messaging, notifications, Discover/search, a substantial Marketplace buyer/seller experience, AI assistance, localization, accessibility and account/security flows.

The selection is based on the combined product and engineering fit:

- **One primary application language across mobile and the planned backend direction:** TypeScript reduces language/toolchain fragmentation and supports shared API types/contracts where safe. It does not mean sharing UI code or domain rules indiscriminately.
- **Native capability remains available:** Expo development builds and native projects support libraries requiring native code and configuration. The app is not restricted to the fixed native modules shipped in Expo Go.
- **Navigation and app lifecycle fit:** React Native/Expo can implement nested navigation, deep links, app links, state restoration and native back behavior; these still require explicit FYNX route-contract tests.
- **Media and communication:** camera, gallery, video, audio, notifications and realtime integration can use native-backed libraries. Every selected library must be checked for current New Architecture compatibility, maintenance, security, privacy, platform support and licensing.
- **Design flexibility:** React Native can implement the approved premium mirror-glass visual language using shared, measured components and native rendering primitives. The visual direction is not locked to a framework. Flutter has strong custom-rendering control, but that advantage is not sufficient to outweigh the TypeScript ecosystem and reduced language fragmentation for this project.
- **Long-term maintainability:** feature-oriented modules, typed contracts, explicit state boundaries and native escape hatches support the Professional Engineering Standard without committing FYNX to two separate production mobile stacks.

## 3. Honest reading of Phase 0 evidence

The Phase 0 authorization required equivalent React Native + Expo and Flutter experiments. The Phase 0 exit register records successful configured CI/native build evidence for both candidates, but marks the comparative mobile POC **PARTIAL**. In particular, it calls for a task-by-task TASK-01–TASK-12 matrix and honest recording of API-backed journey, media, deep-link, notification, accessibility and device coverage.

Therefore:

- We do **not** claim the existing POC proves React Native is faster than Flutter.
- We do **not** claim every FYNX journey has been proven end-to-end.
- We do **not** treat a successful compile or CI job as proof of runtime quality.
- Flutter was a credible candidate and is not being described as incapable.
- The Project Owner has approved the direction; the acceptance gates below remain mandatory before Phase 2 implementation.

## 4. Target implementation baseline

| Area | Selected direction | Constraint |
|---|---|---|
| Mobile framework | React Native managed through Expo | Use the native capabilities required by the product; do not constrain architecture to Expo Go. |
| Language | TypeScript, strict type checking | No `any` escape hatch without documented justification and narrow scope. |
| Runtime architecture | React Native New Architecture | Verify every native dependency against the chosen SDK/runtime. |
| Development runtime | Custom Expo development builds with `expo-dev-client` | Expo Go may be used only for disposable learning/prototype checks, not as the app's acceptance runtime. |
| Native integration | Expo SDK modules, compatible community libraries, config plugins and custom native modules as justified | Review ownership, maintenance, licensing, security, privacy, platform parity and New Architecture support. |
| Navigation | Expo Router is the leading candidate | Finalize only after mapping the canonical 143-route registry, nested flows, auth gates, deep links, tab retention and system-back behavior. |
| UI architecture | Feature-oriented modules; presentation, application/state, domain and data/integration boundaries | Keep design tokens/components centralized; avoid giant screens and duplicated business rules. |
| API integration | Typed, versioned contracts aligned with the NestJS API direction | Backend stack and final contract remain governed by their own ADR/approval. |
| Builds | Reproducible Android and iOS native builds from pinned lockfiles/toolchains | Do not pin versions by guess; select a compatible set and record exact versions and build environment. |

## 5. Design and product compatibility

The selected framework must implement—not redefine—the approved FYNX product:

- Five tabs, in order: Home | Discover | Create | Messages | Me.
- Marketplace is first-class inside Discover and reachable from Home product cards, shops/profiles, contextual chat and notifications. Seller Centre remains inside Marketplace.
- Premium clean mirror-glass / pearl-white visual direction, with restrained translucency and accessible opaque alternatives.
- Responsive compact/medium/expanded layouts; measured spacing, typography, safe areas and touch targets.
- No duplicate headings, clipped/off-screen controls, excessive whitespace or oversized Marketplace product cards.
- Explicit loading, empty, error, offline, permission-denied, retry, success and disabled states.
- Hausa, Igbo and Yoruba localization, long-string stress testing, dynamic text scaling and screen-reader semantics.
- Social feed/video, messaging, Marketplace, AI and trust/safety journeys remain connected and permission-aware.
- No fake success controls or client-only authority for server-owned state.

## 6. Acceptance gates before Phase 2 implementation

All evidence must identify the exact commit, toolchain versions, device/emulator profile, commands and result. Record PASS, FAIL, BLOCKED or NOT RUN; never convert untested behavior into PASS.

### A. Reconcile Phase 0 evidence
- Produce a TASK-01–TASK-12 matrix for the selected Expo/React Native candidate, mapping each task to source/test, exact SHA, CI job, runtime/device evidence and result.
- Identify which earlier results are mock/local-only, build-only, automated integration, emulator runtime or physical-device runtime.
- Carry unresolved comparative POC limitations as explicit gates; do not silently rewrite the Phase 0 exit register.

### B. Native/toolchain and dependency integrity
- Select and pin a mutually compatible Expo SDK, React Native, TypeScript, Node/package-manager and native toolchain set.
- Run Expo Doctor and dependency compatibility checks; review every native dependency for New Architecture support, maintenance, platform support, licensing, privacy/data collection and security advisories.
- Prove clean, reproducible Android and iOS development/release builds from lockfiles. Record platform-specific limitations and CI availability.
- Verify native configuration, permissions, app identifiers, deep-link schemes and config-plugin output are reproducible.

### C. Critical user journeys
- Authentication/session: sign-in, refresh, expiry, logout, revocation and protected-route behavior.
- Navigation: all five tabs, nested route stacks, system back/gesture back, deep links, cold/warm start, state restoration and return-to-context behavior.
- Profile: read/edit, validation, upload, loading/empty/error/offline/retry.
- Feed/media: representative long feed, image/video rendering, scrolling, camera/gallery selection, upload progress, retry and cancellation.
- Messaging: direct and group conversation persistence, send/receive, reconnect/catch-up, ordering, duplicate prevention, attachment and notification routing.
- Marketplace: Discover entry, category/search, compact product cards, product detail, shop profile and contextual seller chat; all checkout/money-movement gates remain truthful and disabled.
- AI: contextual entry, permission-scoped data, review/confirmation before consequential action; no real provider integration without separate approval.

### D. Accessibility, localization and responsive behavior
- Test screen-reader labels/roles/focus order, keyboard navigation where applicable, contrast and reduced motion.
- Test 200% text scaling, compact/medium/expanded widths, safe areas, keyboard appearance and system navigation.
- Stress long Hausa, Igbo and Yorùbá strings and mixed-language content; verify truncation/wrapping and no hidden actions.
- Automated/emulator evidence must be committed. The Project Owner retains physical OPPO A5 CPH2727 testing; no physical-device pass may be claimed until the Owner reports it.

### E. Performance and resilience
- Define repeatable representative workloads for feed scrolling, video playback, image loading, chat list/conversation and Marketplace browsing.
- Measure startup, frame/jank behavior, memory, network use and recovery under weak/interrupted connectivity on declared test profiles.
- Compare results to explicit, risk-based acceptance thresholds approved before measurement. Do not invent performance targets or claim superiority from anecdotal observation.
- Test background/resume, process death/relaunch, stale data, failed uploads, retry and duplicate action protection.

### F. Evidence and handoff
- CI must run formatting/lint, strict type checks, unit/component tests, contract/integration tests, native builds, dependency/security checks and relevant screenshot/E2E suites.
- Preserve build artifacts, screenshots and test reports with exact SHA.
- Report every failed, skipped, unavailable or flaky check and its owner; do not weaken tests to obtain a green result.
- Project Lead reviews the evidence and records acceptance before Phase 2 entry is recommended.

## 7. Risks and mitigations

| Risk | Mitigation |
|---|---|
| Native dependency incompatibility or abandoned package | Maintain a reviewed dependency register; verify New Architecture and both-platform support before adoption. |
| JavaScript/UI-thread performance under heavy feed/media workloads | Profile representative workloads; use optimized list/media libraries only after compatibility and measured need; move compute-heavy work to native/background paths where justified. |
| Expo assumptions become restrictive | Use development builds, config plugins and native modules; keep native project generation reproducible. |
| Navigation complexity across 143 routes | Centralize route IDs/contracts and test deep links, back behavior, auth gates and restoration. |
| Design becomes inconsistent across many screens | Use measured semantic tokens and shared components; screenshot and responsive regression tests. |
| TypeScript types drift from backend | Generate or validate types from versioned API contracts; enforce contract tests. |
| Framework choice is mistaken for proof of readiness | Keep the acceptance gates explicit; no Phase 2 entry until the evidence is reviewed. |

## 8. Consequences

**Positive**
- One selected production mobile stack and a consistent TypeScript development language.
- Native functionality remains available without abandoning Expo's build/configuration workflow.
- A clear basis for the mobile design system, feature module boundaries and API contract work.

**Costs and trade-offs**
- FYNX must manage React Native/Expo SDK upgrades and native dependency compatibility.
- Some capabilities may require native configuration, native modules or platform-specific implementation.
- UI performance must be measured and optimized; the framework does not guarantee smoothness automatically.
- Flutter POC work remains historical comparison evidence, not a second production client to maintain.

## 9. References

### FYNX source of truth
- [Phase 0 POC authorization](../research/FYNX_PHASE0_POC_AUTHORIZATION.md)
- [Phase 0 master deliverable and exit register](../research/FYNX_PHASE0_MASTER_DELIVERABLE_AND_EXIT_REGISTER.md)
- [Architecture Decisions](../FYNX_ARCHITECTURE_DECISIONS.md)
- [Decision Log](../FYNX_DECISION_LOG.md)
- [Navigation and Screen Map](../FYNX_NAVIGATION_AND_SCREEN_MAP.md)
- [Design System](../FYNX_DESIGN_SYSTEM.md)
- [Professional Engineering Standard](../FYNX_PROFESSIONAL_ENGINEERING_STANDARD.md)

### Official technical references (checked 2026-12-10)
- Expo development builds: https://docs.expo.dev/develop/development-builds/introduction/
- Expo development builds FAQ / Expo Go limitations: https://docs.expo.dev/develop/development-builds/faq/
- Expo native libraries and custom native code: https://docs.expo.dev/workflow/using-libraries/
- Expo New Architecture guidance: https://docs.expo.dev/guides/new-architecture/
- React Native New Architecture: https://reactnative.dev/architecture/landing-page
- Expo Router: https://docs.expo.dev/router/introduction/

---

**Decision record:** The Project Owner approved the framework direction in the 2026-12-10 conversation. The Project Lead is responsible for maintaining this ADR and ensuring every acceptance gate is evidenced. This ADR is not a production implementation authorization.

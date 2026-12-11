# FYNX 2.0

Fresh-start product foundation. The old FYNX repository is preserved as a reference and is not the development target.

## Planning documents
Use the [Canonical Documentation Index](docs/FYNX_DOCUMENTATION_INDEX.md) to find the one current source of truth for each subject and follow the document update/removal rules. The canonical product and governance baseline is maintained in this repository. The current screen-level source of truth is [FYNX 2.0 Connected Product, Screen and Interaction Specification](docs/FYNX_2.0_CONNECTED_PRODUCT_AND_SCREEN_SPECIFICATION.md); update it in place rather than creating another screen catalogue.

## Mandatory contributor gate
**Start here:** [FYNX_READ_FIRST.md](FYNX_READ_FIRST.md) is the required first reading for every chat, agent and contributor. No FYNX task begins until its governing-document reading and startup declaration are complete.
Every chat, agent and contributor must first read the root `AGENTS.md` and the full current governing documents listed there before any FYNX work. Record the documents read, branch/HEAD, task owner and applicable decisions in the task handoff. PRs must complete the governance checklist. A chat summary or filename is not a substitute for reading the current documents.

## Governing rules (read before implementation)
- docs/FYNX_PROFESSIONAL_ENGINEERING_STANDARD.md — architecture, code quality, testing, reliability, scaling, observability, recovery and long-term maintenance requirements.
- docs/FYNX_MULTI_CHAT_COLLABORATION_RULES.md — chat structure, work ownership, handoffs, integration and no-scattered-work rules.
- docs/FYNX_COMPLIANCE_AND_PLATFORM_RULES.md — app-store, payment-provider, privacy, regulatory, AI, marketplace, SDK and external-platform obligations.
- docs/FYNX_ROADMAP.md — dependency-aware delivery phases, parallel workstreams, release gates and open decisions.
- docs/FYNX_ENGINEERING_AND_DELIVERY_RULES.md — investigation, feature-complete implementation, research, push, verification and completion gates.
- docs/FYNX_UI_NAVIGATION_INTERACTION_RULES.md — positioning, navigation continuity, responsive layout and visual rules.
- docs/FYNX_SECURITY_PRIVACY_AI_RULES.md — privacy, authorization, AI capabilities, money and marketplace security.
- docs/FYNX_OLD_RULES_ADOPTION_REGISTER.md — what was adopted, adapted or deliberately not carried forward from the old repository.

## Non-negotiable engineering principles
- No unapproved reuse of old UI layouts.
- Every feature must have an end-to-end journey, clear screen placement, data/API contract, permissions and tests.
- Responsive layouts must be measured and validated on representative small, standard and large devices.
- No duplicated headings, misaligned controls, clipped content or unexplained whitespace.
- No fake interactions or unverified claims of completion.
- A green build is necessary but not sufficient; runtime behavior and visual evidence are required.

## Status
**Phase 0:** CLOSED — BOUNDED GO under DEC-040. **Phase 1:** ACTIVE — Product Blueprint and Architecture Lock. **Phase 2:** not authorized. FYNX's initial launch market is Nigeria with NGN as the initial currency (DEC-014). Paystack is the preferred first payment integration candidate, subject to account/provider eligibility and written approval for the exact flow (DEC-017). Money Planner is excluded; Wallet remains planned with regulated money movement gated. AI and Marketplace are core product domains.

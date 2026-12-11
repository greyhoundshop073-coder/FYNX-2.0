# FYNX 2.0

Fresh-start product foundation. The old FYNX repository is preserved as a reference and is not the development target.

## Planning documents
The full initial foundation pack is being committed in this repository. It covers the master product specification, feature register, navigation/screen map, AI ecosystem, mirror-glass responsive design rules, architecture decisions, old-project audit, roadmap and decision log.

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

## Current delivery status
**Phase 2 — Core Platform Foundation is active and Owner-authorized (DEC-044), subject to the reuse-first infrastructure rule (DEC-045).** Phase 1 is closed with P1-004/P1-005 carry-forward gates; see `docs/FYNX_ROADMAP.md` and `docs/phase2/FYNX_PHASE2_CORE_PLATFORM_FOUNDATION_EXECUTION_PLAN.md`.

The repository now contains a Phase 2 Expo + React Native + TypeScript mobile foundation under `platform/apps/mobile` and a NestJS 11 + Express + PostgreSQL backend foundation under `platform/apps/backend`, alongside the product specifications, governance checks and 59-screen browser preview. These are foundation implementations, not a production-ready complete app or a release approval.

Existing Railway, Neon/PostgreSQL, Cloudflare, Gemini and Firebase FCM resources must be audited and reused where suitable. Do not introduce duplicate providers or new paid resources without a documented gap, alternatives/cost review and explicit Project Owner approval. Redis remains optional. No live money movement, customer-fund custody/escrow or unapproved payment activation is authorized. Money Planner is excluded from initial scope; Wallet remains separately planned. AI and Marketplace are core product domains.

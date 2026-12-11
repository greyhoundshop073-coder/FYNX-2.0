# FYNX 2.0 — Canonical Documentation Index

**Document ID:** GOV-002  
**Version:** 1.0 · Updated 2026-12-11  
**Status:** Governing navigation index  
**Purpose:** Identify the one current source of truth for each subject so contributors do not follow obsolete, duplicate or conflicting documents.

> This index points to authoritative documents. It does not duplicate their requirements and does not override the Decision Log, Master Specification or Roadmap.

## 1. Which document controls each subject?

| Subject | Canonical current document | What it controls |
|---|---|---|
| Product scope and product promise | [Master Product Specification](FYNX_2.0_MASTER_SPECIFICATION.md) | What FYNX is, core product domains, exclusions and product-level rules. |
| Feature IDs and feature inventory | [Feature Register](FYNX_FEATURE_REGISTER.md) | Stable feature IDs and grouped feature inventory. Its status column is not release disposition or implementation proof. |
| Release placement and phase execution | [Master Numbered Roadmap](FYNX_ROADMAP.md) and [Phase 1 Blueprint Plan](research/FYNX_PHASE1_PRODUCT_BLUEPRINT_AND_ARCHITECTURE_LOCK_PLAN.md) | Phase/task sequence, CORE/GATED/LATER/EXCLUDED release proposal, dependencies and phase gates. Roadmap controls phase numbering/status. |
| Product decisions | [Decision Log](FYNX_DECISION_LOG.md) | Current decision, owner, status and rationale. A proposal in another document does not close a decision. |
| Navigation and route inventory | [Navigation and Screen Map](FYNX_NAVIGATION_AND_SCREEN_MAP.md) | Primary navigation, route hierarchy and route-entry/back relationships. |
| Screen layout, controls and interactions | [Connected Product, Screen and Interaction Specification](FYNX_2.0_CONNECTED_PRODUCT_AND_SCREEN_SPECIFICATION.md) | VIS-01–VIS-20, visual references, screen composition, placement, controls and supporting screen/route descriptions. |
| Visual tokens and responsive behavior | [Design System](FYNX_DESIGN_SYSTEM.md) and [UI Navigation/Interaction Rules](FYNX_UI_NAVIGATION_INTERACTION_RULES.md) | Palette, typography, spacing, touch targets, responsive layout, accessibility and interaction rules. |
| Marketplace domain journeys | [Marketplace Product Experience Specification](FYNX_MARKETPLACE_PRODUCT_EXPERIENCE.md) | Marketplace buyer/seller journeys, catalogue, order, fulfillment, fee and transaction-domain behavior. |
| AI product scope | [AI Product Specification](FYNX_AI_SPECIFICATION.md) | AI surfaces, capabilities, use cases and AI-specific open decisions. Security rules govern actual AI permissions. |
| Architecture | [Architecture Decisions](FYNX_ARCHITECTURE_DECISIONS.md) | Architecture options, boundaries, provisional choices and decision status. |
| Security, privacy and AI safety | [Security, Privacy and AI Rules](FYNX_SECURITY_PRIVACY_AI_RULES.md) | Authorization, data handling, AI tool boundaries, privacy and security requirements. |
| Legal, app-store and provider obligations | [Compliance and Platform Rules](FYNX_COMPLIANCE_AND_PLATFORM_RULES.md) | Jurisdiction, store, payment, privacy, IP, child-safety and vendor controls/gates. |
| Testable requirements and acceptance | [Software Requirements Specification](FYNX_SOFTWARE_REQUIREMENTS_SPECIFICATION.md) | Requirement IDs, normative language, functional/non-functional requirements and measurable acceptance. Feature Register IDs remain the product inventory. |
| Architecture and domain/data contracts | [System Architecture and Data Contracts](FYNX_SYSTEM_ARCHITECTURE_AND_DATA_CONTRACTS.md) | Context/container/component views, module ownership, canonical data ownership, ERD/data dictionary and state-machine contract requirements. |
| HTTP APIs and asynchronous events | [API and Event Contract Standard](FYNX_API_AND_EVENT_CONTRACTS.md) | OpenAPI-first interface rules, error envelope, pagination, idempotency, event schemas, webhook verification and compatibility. |
| Verification and traceability | [Requirements Traceability and Test Plan](FYNX_REQUIREMENTS_TRACEABILITY_AND_TEST_PLAN.md) | Requirement-to-feature-to-screen-to-API-to-test traceability, test levels, device/visual verification and release evidence. |
| Screen-to-implementation handoff | [Screen Implementation and Handoff Standard](FYNX_SCREEN_IMPLEMENTATION_AND_HANDOFF_STANDARD.md) | Reference mapping, exact component order/placement, responsive constraints, interactions, accessibility, UI states and visual comparison. |
| Operations and release procedures | [Operations and Release Runbook](FYNX_OPERATIONS_AND_RELEASE_RUNBOOK.md) | Environment separation, deployment/rollback, backup/restore, incident response, monitoring, support and operational readiness. |
| Engineering quality | [Professional Engineering Standard](FYNX_PROFESSIONAL_ENGINEERING_STANDARD.md) | Architecture, API/data integrity, testing, reliability, observability, recovery and release quality. |
| Delivery and verification | [Engineering and Delivery Rules](FYNX_ENGINEERING_AND_DELIVERY_RULES.md) | Feature-complete delivery, evidence, CI, handoffs and acceptance. |
| Multi-chat/workstream coordination | [Multi-Chat Collaboration Rules](FYNX_MULTI_CHAT_COLLABORATION_RULES.md) | Ownership, boundaries, handoffs, PRs and document lifecycle. |
| Mandatory contributor startup | [READ FIRST](../FYNX_READ_FIRST.md) and root [AGENTS.md](../AGENTS.md) | Mandatory reading, task startup and contributor conduct. |
| Phase 0 closure evidence | [Phase 0 Master Deliverable and Exit Register](research/FYNX_PHASE0_MASTER_DELIVERABLE_AND_EXIT_REGISTER.md) | Historical Phase 0 evidence, residual limitations and bounded transition record; not current Phase 1 instructions. |
| External UX research | [Research Notes](FYNX_RESEARCH_NOTES.md) | External research sources and how they inform FYNX decisions; research does not override approved product decisions. |
| Old FYNX lessons | [Old Rules Adoption Register](FYNX_OLD_RULES_ADOPTION_REGISTER.md) and [Old Repository Audit](FYNX_OLD_REPOSITORY_AUDIT.md) | Read-only legacy evidence classified ADOPT / ADAPT / REJECT / INVESTIGATE. |

## 2. Authority and conflict resolution

Apply this order:

1. Applicable law, platform policy, provider terms and security requirements are hard constraints.
2. The Project Owner's explicit, recorded decision in the Decision Log controls product decisions.
3. The Roadmap controls phase/task sequence and status.
4. The Master Specification controls product scope and exclusions.
5. The relevant domain specification controls its detailed feature behavior within the approved scope.
6. The screen specification and Design System control screen composition and visual behavior.
7. Research notes, generated images, historical documents and competitor examples are evidence, not approvals.

If two current canonical documents conflict, stop the affected work, identify the exact lines/sections and have the Project Lead reconcile them. Do not silently choose whichever wording is newer or more convenient. Record any material decision in the Decision Log and update every affected canonical document in the same coordinated change.

## 3. Document lifecycle — update, supersede or remove

FYNX uses one current source per subject.

1. **Update in place by default.** Improve the existing canonical file instead of creating a second Master Spec, screen catalogue, feature register, route map or domain specification.
2. **Remove obsolete duplicates when they have no audit value.** Delete the obsolete file and update every inbound link, read-first list, README, workflow, task assignment and PR template in the same change.
3. **Preserve only necessary history.** If a prior document is needed for audit/provenance, move it to the appropriate history/evidence location or retain it with a prominent HISTORICAL / SUPERSEDED — NOT CURRENT INSTRUCTION notice, date, reason and replacement link. Remove it from active reading/task lists.
4. **Do not leave stale active-looking sections.** Reconcile or remove obsolete instructions inside a current document. Do not rely on a small note elsewhere to correct contradictory active prose.
5. **Record the change.** Update version/date/status, Decision Log where a decision changes, inbound pointers and the documentation index.
6. **Verify before handoff.** Search for old filenames, old decision statuses, duplicate IDs, stale numbers, broken links and superseded wording. Report deleted/moved paths, replacement paths, search results, exact commit and CI evidence.
7. **Git history is the audit trail.** Do not keep an obsolete working copy merely because it once existed; Git retains its historical commits.

## 4. Status vocabulary

- **CANONICAL / ACTIVE:** current source of truth for its subject.
- **WORKING BASELINE:** current source being completed; not yet approved or implementation-ready.
- **PROPOSED:** recommendation pending the required owner decision.
- **HISTORICAL / SUPERSEDED — NOT CURRENT INSTRUCTION:** retained only for provenance/evidence.
- **ARCHIVED:** no longer active; kept only where audit retention requires it.

A PR branch is not the repository's permanent source of truth until the PR is merged. Contributors must inspect the latest main branch and open PRs, and must not treat an unmerged PR body as an approved repository decision.

## 5. Current project boundary

- Phase 0: CLOSED — BOUNDED GO under DEC-040.
- Phase 1: ACTIVE — Product Blueprint and Architecture Lock.
- Phase 2: not authorized for production implementation.
- Nigeria / NGN is the agreed first launch market under DEC-014.
- Paystack is a preferred first payment-integration candidate under DEC-017, not approval for escrow/custody/delayed settlement.
- DEC-020 gates live wallet money movement, custody/protected funds, escrow and payout.
- Money Planner is excluded under DEC-004.
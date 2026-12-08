# FYNX 2.0 — Engineering Tooling, Quality and Operations Strategy

**Phase:** 0 — Product Discovery and Technical Validation  
**Task:** FYNX-P0-003 / FYNX-P0-008 (cross-cutting engineering foundation)  
**Status:** PROPOSED — evaluation and adoption plan; not an implementation authorization  
**Prepared:** 2026-12-08  
**Authority:** Project Lead recommends; Project Owner approves product/architecture decisions and phase transitions.

> This document organizes the engineering tools discussed for FYNX 2.0 into a maintainable, cost-conscious strategy. It does not authorize production infrastructure, paid subscriptions, production deployment, real customer data, or live financial operations. DEC-025 remains controlling.

## 1. Purpose

FYNX combines identity, social feeds and media, messaging, discovery, a multi-vendor Marketplace, AI, notifications and future wallet/payment capabilities. The engineering system must be able to:

- prevent avoidable defects and secret exposure before changes are accepted;
- verify complete user journeys on web and mobile, not just compilation;
- detect security weaknesses and vulnerable dependencies;
- measure API, database, feed, media and messaging performance;
- trace failures across mobile clients, APIs, workers and data stores;
- recover data and services after failures;
- release changes gradually and disable faulty capabilities safely;
- maintain accessibility, privacy, compliance and operational evidence.

Tools support these outcomes; no tool alone proves a feature secure, compliant, reliable or complete.

## 2. Tool selection principles

1. Prefer tools already provided by GitHub, the selected hosting/database providers or the existing framework before adding another vendor.
2. Prefer open-source or usable free-tier options for early validation. Confirm current limits, pricing, data residency, retention and terms before adoption.
3. Assign one primary tool per capability. Avoid running overlapping scanners or monitoring products without a documented reason.
4. Keep credentials server-side and in approved secret stores. Never commit tokens, production keys or customer data.
5. Pin versions, review permissions, document owners and keep reproducible configuration in version control where safe.
6. Every adopted tool needs a purpose, owner, scope, data processed, configuration, alert/triage process, cost review, exit plan and acceptance evidence.
7. A tool's presence in CI is not proof it is configured correctly or that its findings are acted upon.
8. Do not add tools simply to make the stack look sophisticated. A smaller maintained set is safer than an oversized toolchain.

## 3. Recommended capability catalogue

### A. Source control, CI and supply-chain protection

| Capability | Preferred option | FYNX use | Adoption guidance |
|---|---|---|---|
| Source control and CI | GitHub + GitHub Actions | PR review, repeatable builds, tests, release evidence | Already in use; retain as the delivery backbone. Keep workflows least-privileged and pin third-party actions. |
| Secret detection | Gitleaks | Detect accidentally committed credentials and tokens | Add to PR and scheduled scans; rotate any confirmed exposed credential. A clean scan does not prove secrets are absent. |
| Dependency alerts and updates | Dependabot (GitHub-native) | Identify vulnerable/outdated supported packages and propose updates | Prefer before introducing a second dependency bot. Review updates, compatibility and lockfiles. |
| Code analysis | GitHub CodeQL where supported; SonarQube only if justified | Static analysis for supported languages and code-quality trends | Evaluate language coverage, free-tier limits and overlap. Do not require both without evidence. |
| Container/IaC/dependency scanning | Trivy | Scan container images, filesystems, dependencies and supported configuration | Use only for artifacts/configuration FYNX actually builds. Avoid duplicate scans that add noise. |
| Software inventory | CycloneDX or Syft-generated SBOM, if needed | Record direct/transitive components for release and vendor review | Generate at release/CI milestones; retain provenance and vulnerability review records. |

### B. Functional and API testing

| Capability | Preferred option | FYNX use | Adoption guidance |
|---|---|---|---|
| Web end-to-end testing | Playwright | Test supported web/admin/docs journeys and browser behavior | Use where FYNX has a browser interface; not a substitute for mobile testing. |
| Native mobile UI automation | Maestro | Automate Android/iOS flows such as login, profile, Marketplace and messaging | Evaluate against Expo/Flutter support and the actual CI device environment. |
| API contract and manual exploration | OpenAPI + Postman or Bruno | Inspect and validate auth, profile, feed, chat, catalogue and notification APIs | Keep versioned API contracts and automated assertions. Choose one primary client to avoid duplication. |
| Backend automated tests | Existing Jest/test runner and integration suites | Unit, contract, database, authorization and regression tests | Keep the current stack; prioritize exact-commit repeatability and real PostgreSQL integration where required. |
| Accessibility checks | axe for supported web surfaces plus native accessibility tooling/manual assistive-tech tests | Detect common web accessibility defects and validate mobile semantics | Automated scans are only a partial check; include screen readers, font scaling, focus and keyboard tests. |

### C. Security validation

| Capability | Preferred option | FYNX use | Adoption guidance |
|---|---|---|---|
| Dynamic web/API security testing | OWASP ZAP | Scan authorized test instances for common web/API weaknesses | Use isolated synthetic environments, authenticated test accounts and reviewed scan scope. No production scanning without approval. |
| Static/code and dependency security | CodeQL, Dependabot, Trivy, Gitleaks | Find classes of code, dependency, artifact and secret risks | Keep findings triaged with severity, owner, due date and resolution evidence. |
| Threat modelling | Structured threat model (STRIDE or equivalent) | Review identity, private data, media, chat, AI tools, seller roles, admin and financial boundaries | This is an engineering practice, not a scanner. Update when data flows/contracts change. |
| API authorization testing | Existing test framework + explicit authorization matrix | Verify owner/tenant/role boundaries for every private resource and action | Mandatory; scanners cannot replace object-level authorization tests. |

### D. Performance and reliability

| Capability | Preferred option | FYNX use | Adoption guidance |
|---|---|---|---|
| Load and stress testing | k6 | Simulate realistic feed, search, login, messaging and Marketplace traffic | Establish workload models and thresholds from measurements; avoid invented capacity claims. |
| Traces, metrics and logs instrumentation | OpenTelemetry | Correlate a request across mobile/API/worker/database boundaries | Instrument only useful, privacy-safe signals; never put message contents, tokens or personal data in telemetry. |
| Dashboards and metrics | Grafana | View service, database, queue and latency trends | Adopt after stable metrics exist; avoid dashboards without alert ownership. |
| Crash and application error reporting | Sentry (or one equivalent) | Capture mobile/backend crashes and actionable exceptions | Choose one primary error platform after reviewing SDK privacy, data region, cost and retention. Do not duplicate with multiple crash SDKs. |
| Uptime and incident alerting | Existing host health checks first; Better Stack or equivalent if gaps remain | Detect endpoint/service outages and notify an accountable owner | Avoid buying a second monitor if Railway/Neon/GitHub already provide adequate signals. |
| Queue and worker observability | OpenTelemetry + application metrics/logs | Track queue depth, age, retries, dead letters and worker failures | Define alerts, replay safety and operator runbooks. |

### E. Release and operational controls

| Capability | Preferred option | FYNX use | Adoption guidance |
|---|---|---|---|
| Feature flags | Small server-side feature-flag abstraction initially; Unleash if scale/needs justify it | Gradual rollout, cohort testing and emergency disable | Do not add a hosted dependency until ownership, privacy, availability and cost are justified. Flags must not bypass authorization. |
| Database backup and restore | Provider-native Neon backup/restore capabilities, verified by drills | Protect PostgreSQL data and prove recovery | Document retention, restore points, RPO/RTO targets and actual restore tests. A backup setting without a restore drill is insufficient. |
| Object/media recovery | Selected object-storage provider's versioning/retention/backup controls | Protect uploads, product media and attachments | Define deletion, lifecycle, access control and recovery; do not assume database backups include object files. |
| Deployment and rollback | Existing Railway/GitHub deployment path when approved | Reproducible deployment, health checks and rollback | Production deployment remains out of scope until separately authorized. |

### F. AI quality and governance

| Capability | Preferred option | FYNX use | Adoption guidance |
|---|---|---|---|
| LLM evaluation and red-team testing | Promptfoo or a small versioned internal evaluation harness | Test hallucination, prompt injection, unsafe outputs, privacy leakage, tool misuse and regressions | Use synthetic/non-sensitive fixtures; compare models/providers with repeatable cases. |
| AI observability | Privacy-filtered traces/metrics through OpenTelemetry and selected error platform | Track latency, failures, token/cost estimates and tool outcomes | Do not log private prompts or attachments by default. Apply consent, retention and access controls. |
| AI action permissions | FYNX server-side capability registry and authorization tests | Ensure AI cannot silently publish, message, alter accounts or perform financial actions | This is a FYNX architecture requirement, not something an external tool can enforce alone. |

## 4. Avoid unnecessary overlap

Use these defaults unless a measured requirement justifies a change:

- **Error monitoring:** Sentry OR a selected equivalent as the primary exception platform; Grafana is for metrics/dashboards, not a replacement for exception triage.
- **Telemetry:** OpenTelemetry as the instrumentation standard; export to the selected backend rather than binding business logic to a vendor.
- **Dependency updates:** Dependabot first; do not add Renovate as a second bot without a specific gap.
- **Static security:** choose GitHub CodeQL and/or SonarQube based on language coverage and value; do not blindly run every analyzer.
- **API testing:** OpenAPI contract plus the existing automated test framework; Postman/Bruno is a supporting client, not the sole test suite.
- **Uptime:** use provider-native health checks first; add a third-party monitor only for missing independent coverage.
- **Feature flags:** start with a minimal server-side abstraction; adopt Unleash only if rollout complexity warrants its operational cost.
- **Mobile crash reporting:** select one SDK/platform after comparing privacy, platform support and cost.

## 5. FYNX-specific coverage requirements

Tooling must be mapped to actual product risks:

| FYNX area | Required verification and monitoring |
|---|---|
| Identity and sessions | Login/recovery, expiry, refresh, revocation, device/session control, brute-force/rate limits and account deletion |
| Social feed and media | Feed latency, pagination, upload interruption/retry, media access control, moderation and content reporting |
| Messaging and groups | Membership authorization, message idempotency, reconnect/catch-up, delivery failures, attachment privacy and abuse controls |
| Marketplace | Product/seller authorization, mixed-currency safety, inventory contention, listing moderation, search latency and seller-role boundaries |
| Notifications | Deduplication, preferences, deep-link authorization, expired/deleted targets and delivery observability |
| AI | Prompt injection, grounded data access, privacy, output safety, tool permission boundaries, user confirmation, provider outage and cost limits |
| Wallet/payments (future gated scope) | Ledger invariants, signed provider events, idempotency, reconciliation, fraud/abuse and recovery; no live money under DEC-025 |
| Admin/support | MFA, least privilege, sensitive-action approval, immutable audit events and staff access review |
| Localization/accessibility | Hausa, Igbo and Yorùbá readiness; currency/time-zone correctness, font scaling, screen readers, keyboard/focus and compact screens |

## 6. Adoption sequence and phase boundaries

### Phase 0 — current phase: evaluate and prove the plan

Permitted within DEC-025 and existing repository permissions:

1. Inventory existing GitHub Actions, test suites, dependency alerts, secret scanning, code scanning, provider-native monitoring and backup capabilities.
2. Compare tool compatibility, licensing, free-tier limits, data processing, retention, regions and exit costs.
3. Run bounded local/CI experiments using synthetic fixtures and isolated POC services only.
4. Add missing low-risk repository checks only when they do not introduce paid services, production credentials, external data transfer or unauthorized scope.
5. Record tool owners, configurations, findings, exact run evidence and unresolved decisions.
6. Produce a proposed adoption decision for Project Owner review.

Not permitted by this document: production telemetry rollout, paid/cloud provisioning, live external security scans, real customer data, production database changes, live payments or moving into Phase 1.

### Later approved implementation phases

After separate Project Owner authorization:

1. Establish secret/dependency/code scanning and required CI gates.
2. Add reliable API/mobile end-to-end coverage.
3. Add privacy-safe telemetry, crash reporting, dashboards and alert ownership.
4. Add measured load/soak tests and accessibility regression.
5. Add security scanning against authorized staging targets and periodic threat-model review.
6. Establish tested backup/restore, rollback and incident runbooks.
7. Add AI evaluation gates before enabling consequential AI capabilities.
8. Review costs, vendors, permissions and operational ownership at each release gate.

## 7. Tool adoption record — required for every selected tool

Before adoption, create a record containing:

- Tool and capability ID;
- problem it solves and FYNX feature/task IDs affected;
- owner and backup owner;
- free/open-source/paid status and verified current pricing/limits;
- license, terms, privacy/data-processing and regional-processing review;
- data collected, retention, access controls and deletion behavior;
- integration location, version/pinning and required permissions;
- configuration and secrets-handling approach;
- exact test/scan/run evidence and known coverage limitations;
- alert thresholds, triage workflow and remediation SLA where applicable;
- cost owner, renewal/usage review and exit/migration plan;
- approval decision and date.

Do not mark a tool ADOPTED until the record and acceptance evidence are complete. Use PROPOSED, EVALUATING, ADOPTED, REJECTED or DEFERRED.

## 8. Initial recommended shortlist

Subject to Phase 0 compatibility and cost review, the initial shortlist is:

1. GitHub Actions — existing CI backbone.
2. Gitleaks — secret scanning.
3. Dependabot — dependency alerts/updates.
4. GitHub CodeQL — code scanning where supported and useful.
5. Playwright — browser journeys where a web surface exists.
6. Maestro — native mobile journey automation after device/runner compatibility proof.
7. Existing Jest/PostgreSQL integration tests plus OpenAPI contracts — backend correctness.
8. k6 — measured API/load tests.
9. OpenTelemetry — vendor-neutral instrumentation foundation.
10. Sentry OR one selected equivalent — crash/error reporting.
11. Grafana — dashboards once useful metrics exist.
12. OWASP ZAP — authorized isolated web/API security testing.
13. Promptfoo — synthetic AI evaluation.
14. Provider-native Neon/Railway backup, health and recovery capabilities — inventory and test before adding another vendor.

Trivy, SonarQube, Better Stack, Unleash, axe and a dedicated SBOM tool remain conditional options; adopt only where the inventory shows a real gap.

## 9. Acceptance criteria for this strategy

This strategy is ready for Project Owner review only when:

- Every current tool/capability is inventoried as existing, missing, overlapping or unsuitable.
- The shortlist is mapped to the actual FYNX stack and phase/task IDs.
- Current costs, limits, licenses, privacy and data-processing implications are verified from authoritative vendor sources before selection.
- Each selected tool has an owner, integration plan, evidence requirement and exit plan.
- No production or paid service is introduced under Phase 0.
- No tool is described as guaranteeing security, compliance, availability or scale.
- Open decisions and deferred tools are visible in the canonical decision process.

## 10. Decision requested

**Project Owner review requested:** approve, amend or reject this as the FYNX 2.0 engineering-tooling strategy. Until approved, it is a structured proposal for Phase 0 evaluation—not a binding architecture decision and not permission to install or activate all listed tools.

**Current recommendation:** retain the existing GitHub/CI and backend test foundation; evaluate the initial shortlist in Phase 0; defer production observability, hosted security services, feature-flag infrastructure and paid products until their need, cost, privacy impact and phase authorization are established.

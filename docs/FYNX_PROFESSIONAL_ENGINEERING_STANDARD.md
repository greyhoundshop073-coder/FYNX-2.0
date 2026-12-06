# FYNX 2.0 — Professional Engineering, Quality and Long-Term Maintainability Standard

**Status:** Governing engineering standard; implementation-specific thresholds are proposed until validated.
**Applies to:** Mobile clients, backend APIs, workers, databases, media, AI, integrations, CI/CD, operations and every workstream.
**Purpose:** Build a platform that remains correct, secure, observable, recoverable and economical as features, users, traffic and contributors grow.

This standard supplements (and does not replace) the Master Specification, Engineering and Delivery Rules, Security/Privacy/AI Rules, Architecture Decisions, Compliance Register and Multi-Chat Collaboration Rules. If requirements conflict, stop the affected work and have the Project Lead resolve the conflict.

## 1. Engineering principles

1. **Correctness before speed:** no feature is complete because its happy path works once.
2. **Simple architecture before distributed complexity:** prefer a modular monolith with explicit boundaries until measured scale, isolation, deployment or team needs justify service extraction.
3. **Explicit ownership:** every important datum, business rule, state transition and module has one authoritative owner.
4. **Secure by default:** authorization, validation, privacy and auditability are part of feature design, not a final polish phase.
5. **Observable and recoverable:** every critical operation must be diagnosable and have a documented recovery path.
6. **Backward-compatible evolution:** new releases must coexist safely with supported older app versions and old database schemas during rollout.
7. **Automate repeatable quality:** tests, static checks, builds, migrations and release checks run consistently in CI.
8. **Measure before optimizing:** establish workload models and baselines; do not add infrastructure because it is fashionable.
9. **No silent degradation:** failures must be visible to users and operators, never reported as success.
10. **Document decisions, not trivia:** record architecture decisions, operational procedures, data contracts and non-obvious constraints.

## 2. Architecture and module boundaries

- Keep the production backend a modular monolith initially, with independently runnable API and worker processes from one codebase where practical.
- Define modules by business capability and ownership, not by technical layer alone: identity/access, profiles/social graph, content/feed, media, messaging, Marketplace/catalogue/orders, wallet/ledger/payments, AI, notifications, trust/safety, administration/audit.
- Each module owns its domain rules, persistence access, events and public application interface. Other modules must not reach into its tables or internal classes to bypass that interface.
- Enforce dependency direction. Domain rules must not depend on HTTP, UI, cloud vendors or database implementation details. Adapters implement ports/interfaces at boundaries.
- Avoid circular dependencies, shared mutable global state, god services, giant controllers, giant UI screens, duplicated business rules and generic "common" packages that become dumping grounds.
- Shared libraries must contain stable cross-domain primitives only. Do not place feature-specific policy in a shared utility.
- Use dependency injection with explicit composition roots. Avoid service locator patterns and hidden runtime dependencies.
- Keep provider-specific integrations behind adapters so providers can be replaced without rewriting business logic.
- Extract a service only when evidence shows a need: independent scaling, reliability/isolation, security boundary, release cadence, team ownership or materially different runtime requirements. Document operational cost and data consistency implications first.
- Maintain current context/container/deployment diagrams and critical sequence/data-flow diagrams. Update them when boundaries or trust flows change.

## 3. API and contract evolution

- Define API contracts before parallel client/server implementation. Prefer an explicit versioned OpenAPI contract for HTTP and documented event schemas for asynchronous messages.
- Validate every request at the boundary: shape, size, type, allowed fields, identifiers, pagination bounds, content type and business invariants.
- Responses use consistent machine-readable error codes, safe human messages, correlation IDs and documented retryability. Never expose stack traces, SQL, secrets or internal topology.
- Use pagination for unbounded collections; set bounded page sizes, upload sizes, timeouts and request budgets.
- Design mutations for retries: idempotency keys or natural deduplication for payment callbacks, order actions, message sends, uploads and worker jobs.
- Distinguish authentication from authorization. Enforce object-level and function-level authorization on the server for every request and realtime subscription.
- Do not trust client-provided prices, seller ownership, role, wallet balance, inventory, moderation state or payment outcome.
- For breaking changes, use an expand-migrate-contract sequence: add compatible fields/behavior, deploy readers that accept old and new forms, backfill, switch writers/clients, observe, then remove obsolete forms only after the supported-client window.
- Keep a documented compatibility policy for mobile app versions, API versions, event schemas and third-party callbacks.
- Contract tests must detect client/server drift and event schema incompatibility before release.

## 4. Database and data integrity

- PostgreSQL is the authoritative source for durable business state unless a documented architecture decision says otherwise.
- Model constraints in the database as well as application code: foreign keys, unique constraints, check constraints, not-null rules and appropriate indexes.
- Use transactions for multi-row invariants. Keep transactions short; never hold database locks while waiting for a network/provider call.
- Define transaction isolation and concurrency behavior for inventory reservations, order transitions, message sequence/deduplication, wallet posting and other contested state.
- Use optimistic concurrency/version columns or explicit locking where appropriate; test simultaneous requests, not only sequential flows.
- Treat money as exact integer minor units or a carefully defined decimal representation with currency and scale. Never use binary floating point for financial values.
- Wallet/ledger postings are append-only, balanced, idempotent and server-authoritative. Corrections use compensating/reversal entries; do not edit posted history.
- Use immutable audit events for sensitive transitions with actor, action, target, timestamp, correlation and reason while minimizing sensitive payloads.
- Migrations are version-controlled, repeatable, reviewed and tested against realistic data volume. Destructive changes require a separate migration plan, backup/restore plan and rollback/forward-fix strategy.
- Prefer online-safe expand-and-contract migrations. Avoid table rewrites, long blocking locks, unbounded backfills and dropping columns in the same release that stops using them.
- Every migration has an owner, expected lock/runtime impact, preconditions, postconditions, rollback or forward-recovery plan and compatibility notes.
- Index from measured query patterns; verify query plans and detect N+1 queries. Avoid unbounded scans and loading entire feeds/conversations/catalogues into memory.
- Define retention, deletion, export, legal hold and backup treatment for every personal-data category. Deletion must propagate to derived stores and processors according to documented policy.

## 5. Mobile application engineering

- Separate presentation, application state/use cases, domain rules and data/repository/integration layers. Screens should orchestrate state, not own business rules.
- Use feature-oriented modules with clear public interfaces; avoid a single giant app module and avoid splitting into dozens of tiny packages prematurely.
- Keep navigation typed and centralized enough to audit. Deep links, back behavior, auth gates and restoration must be tested.
- Model UI as explicit states: initial/loading, content, empty, partial, error/retry, offline/stale, submitting/success and permission-denied where relevant.
- Do not create fake buttons, local-only success states or controls that do not reach authorized backend behavior.
- Use a single source of truth for server-owned state. Define cache invalidation, optimistic update rollback, pagination, stale data and conflict behavior.
- Handle lifecycle correctly: app background/foreground, process death, network changes, token expiry, interrupted uploads, duplicate taps, orientation/window resize and notification/deep-link launches.
- Background work must follow OS scheduling constraints; do not assume the app can run continuously in the background.
- Provide accessible labels/semantics, screen-reader order, sufficient contrast, dynamic font scaling, keyboard navigation, reduced motion and localization-safe layouts.
- Test compact Android devices, common iOS sizes, tablets/foldables as scope requires, safe areas, keyboard, long translations, 200% text scaling and low-memory/network conditions.
- Media pipelines must support permission denial, unsupported formats, size limits, upload progress, cancellation, retry, resumability where justified, processing status and deletion.
- Keep secrets and privileged provider credentials out of the client. Obfuscation is not a security boundary.

## 6. Testing strategy and quality gates

Use a test pyramid with fast deterministic tests first and realistic end-to-end tests for critical journeys.

- **Unit tests:** domain rules, validation, state machines, reducers/use cases, permission policies and formatting.
- **Integration tests:** database constraints/transactions, repositories, API authorization, storage adapters, queue retry/deduplication and provider adapters.
- **Contract tests:** OpenAPI compatibility, event schemas, mobile/backend versions and webhook contracts.
- **End-to-end tests:** critical journeys across UI, API, persistence, notifications and failure recovery.
- **Regression tests:** every fixed defect receives a test that would have failed before the fix.
- **Security tests:** role/object access matrix, abuse/rate limits, session revocation, injection, upload validation, secrets, privacy and dependency scanning.
- **Performance tests:** startup, scrolling, feed pagination, chat delivery, search, uploads, API latency, database query/connection pool and worker throughput under realistic workloads.
- **Resilience tests:** dependency timeouts, partial outages, worker crash/restart, queue backlog, database unavailable, network loss, duplicate/out-of-order events, backup restore and release rollback.
- **Accessibility and visual tests:** semantics, text scaling, contrast, focus order, layout overflow, screenshots on representative devices.
- Prefer real implementations for integration tests and fakes for isolated unit tests. Avoid brittle tests coupled to implementation details.
- Tests must assert business outcomes and data invariants, not merely that a function returned HTTP 200.
- Flaky tests are defects. Quarantine only with an owner, issue, reason and expiry; do not normalize permanent skips.
- Critical flows require deterministic test data and cleanup. Never run destructive tests against production data.
- CI gates: formatting, lint, type checks, unit tests, integration/contract tests, dependency/security scans, migration checks and reproducible builds. Add end-to-end suites at appropriate PR/nightly/release stages.
- A green build does not prove production readiness; a skipped, cancelled or not-run check is not a pass.

## 7. CI/CD, Git and supply-chain safety

- Keep main releasable. Use short-lived branches and small coherent pull requests; integrate frequently after review and passing checks.
- Protect main: required CI, review, no force-push, restricted bypass, CODEOWNERS for sensitive paths and signed/verified provenance where practical.
- Pin third-party GitHub Actions to verified full commit SHAs (or use supported immutable dependency lockfiles); review permissions and action source.
- Apply least-privilege workflow permissions. Never expose write tokens or production secrets to untrusted fork pull requests.
- Separate build, test, package, deploy and release promotion. Promote the same immutable artifact between environments rather than rebuilding different bytes.
- Use reproducible dependency lockfiles, supported runtimes, automated dependency updates and vulnerability review. Update deliberately; do not allow unreviewed major-version churn.
- Generate software bill of materials (SBOM) for release artifacts where feasible; track direct and transitive dependencies, licenses, known vulnerabilities and abandoned packages.
- Use feature flags for controlled rollout of risky functionality, with owner, default state, removal date and kill-switch behavior. Flags are not substitutes for authorization.
- Deploy with backward-compatible database changes. Use canary/percentage rollout or staged release where supported; monitor before widening.
- Define rollback and forward-fix procedures. Database changes may not be safely reversible; use compatible schema transitions and tested restore/recovery.
- CI workflow changes are security-sensitive code and require review. A cancelled or skipped workflow is not a successful validation.

## 8. Reliability, scaling and graceful degradation

- Define service-level indicators (SLIs) and service-level objectives (SLOs) from user-visible outcomes: successful sign-in, message delivery, feed availability, checkout correctness, media upload completion and API latency.
- Choose initial targets after workload, launch market, budget and provider capabilities are understood. Do not invent 99.99% promises before measuring.
- Use error budgets to balance feature delivery and reliability. If a critical SLO is breached, prioritize restoring reliability over non-critical feature work.
- Establish timeouts on all network calls; use bounded retries with exponential backoff and jitter, retry budgets and circuit breakers where appropriate. Do not retry non-idempotent operations blindly.
- Apply backpressure, bounded queues, worker concurrency limits, payload limits and dead-letter/reconciliation workflows.
- Cache only where ownership, freshness, invalidation and privacy are clear. Never make cache the sole source of truth for financial or permission state.
- Avoid synchronous dependency chains for non-critical work. Use outbox/inbox patterns or equivalent reliable event publication where database state and event delivery must stay consistent.
- Use rate limits and quotas per account, IP, device or resource according to abuse risk; avoid allowing one tenant to exhaust shared capacity.
- Plan for hot users/large groups, viral posts, feed fan-out, chat spikes, notification storms, large media, search load and seller inventory contention.
- Scale stateless API and worker capacity independently where appropriate; monitor database connection pools and storage/network bottlenecks before adding replicas or services.
- Design graceful degradation: if AI is unavailable, core social/chat/Marketplace functions should remain usable; if recommendations fail, provide a safe fallback; if notifications fail, durable in-app state remains available.
- Every external provider needs timeout, retry policy, circuit-breaker/fallback decision, quota/cost monitoring, reconciliation and an exit/replacement plan.

## 9. Observability and operational readiness

- Instrument structured logs, metrics and distributed traces with a shared correlation/trace ID across mobile, API, workers and provider calls. Prefer OpenTelemetry-compatible instrumentation.
- Record business-level events and state transitions without logging passwords, tokens, payment secrets, private message bodies or unnecessary personal data.
- Monitor availability, latency percentiles, error rates, saturation, queue age/depth, DB pool/slow queries, storage failures, push delivery, payment reconciliation and cost.
- Create actionable alerts with severity, owner, runbook and escalation path. Avoid alert floods and unowned dashboards.
- Every critical service has a service owner, dependency map, health/readiness checks, dashboard, SLO, runbook and incident contact.
- Distinguish liveness from readiness. A process can be alive but not ready to serve traffic.
- Provide operational dashboards for product health and technical health; include user-impact signals rather than infrastructure-only CPU graphs.
- Use privacy-aware crash reporting and analytics with sampling/retention controls and consent/legal review where applicable.

## 10. Backup, disaster recovery and incident response

- Define recovery point objective (RPO) and recovery time objective (RTO) for each critical data/system class before launch.
- Backups must be automated, encrypted, access-controlled, monitored and stored separately enough to resist accidental deletion or compromised credentials.
- A backup is not proven until a restore has been performed and data integrity verified. Schedule restore drills and record evidence.
- Define recovery procedures for database corruption/deletion, region/provider outage, lost credentials, compromised account, leaked secret, queue loss and bad release.
- Maintain incident severity levels, on-call/escalation ownership, communication templates, evidence preservation, containment and recovery steps.
- Run blameless post-incident reviews focused on system/process causes and tracked corrective actions, not individual blame.
- Conduct staged fault-injection and load tests in isolated/staging environments with safeguards. Never run uncontrolled chaos tests against production.
- Track RPO/RTO achieved in drills; unresolved gaps are explicit launch risks.

## 11. Data, privacy and tenant isolation

- Maintain data classification and data-flow maps for personal, sensitive, financial, public, private and operational data.
- Every feature documents purpose, collection, access roles, retention, deletion/export, processors, cross-border flows and analytics use.
- Enforce tenant, user, seller, group and conversation isolation at every query and subscription boundary.
- Define privacy defaults and test visibility using multiple accounts/roles. Test blocked users, private profiles, group membership changes and deleted accounts.
- Use data minimization, encryption in transit/at rest, secure device storage and controlled access to production data.
- Define data deletion as an orchestrated workflow across primary DB, search indexes, caches, object storage, analytics and providers, with legal exceptions documented.
- Never use production personal data in development/test fixtures. Use synthetic or irreversibly anonymized datasets.

## 12. Performance, capacity and cost engineering

- Create workload models for registered/active users, peak concurrent sessions, feed reads/writes, messages, media upload/download, search, notifications, AI requests and Marketplace transactions.
- Benchmark representative critical paths before launch and after material architecture changes.
- Set budgets for mobile startup, screen rendering, API latency, payload size, query time, memory, battery/network use and media transfer; derive thresholds from user research and device/network conditions.
- Profile before optimizing. Fix N+1 queries, unbounded lists, oversized payloads, excessive rerenders, duplicate network requests and inefficient media variants.
- Use image/video transformations, thumbnails, adaptive quality and CDN delivery where justified; enforce quotas and lifecycle policies.
- Track per-feature/provider unit costs: AI tokens, storage, egress, push/SMS/email, database compute and worker time. Alert on abnormal cost spikes.
- Load-test expected peak and burst traffic, then test graceful overload behavior. Do not claim scalability from a successful small demo.
- Keep capacity assumptions, benchmark scripts and results versioned.

## 13. Dependency and codebase health

- Adopt dependencies only with clear purpose, active maintenance, security posture, license compatibility, platform support and replacement plan.
- Avoid unnecessary packages, overlapping libraries, abandoned SDKs and dependencies that duplicate platform functionality.
- Pin versions with lockfiles; automate vulnerability and license checks; schedule upgrades and remove unused packages.
- Use consistent formatting, lint rules, strict type checking and naming conventions. Prefer readable explicit code over clever abstractions.
- Keep functions and classes focused; refactor duplication when it represents the same rule, but avoid premature abstraction.
- Document non-obvious invariants and security decisions near the code. Avoid comments that merely restate syntax.
- Require review for migrations, authorization, payments/ledger, cryptography, secrets, CI workflows, public APIs and privacy-sensitive changes.

## 14. Release and backward compatibility

- Maintain development, test/staging and production environments with separate credentials/data and least-privilege access.
- Use production-like staging for release candidates and migrations.
- Define supported minimum mobile app versions and a safe API compatibility window. Clients may remain installed while backend changes.
- Use remote config/feature flags to disable risky features without requiring an app-store release, while preserving server-side authorization.
- Release checklist includes migration compatibility, backup/restore status, observability, alerts, support readiness, privacy/compliance, app-store metadata, rollback/kill switches and known issues.
- Monitor crash-free sessions, startup, ANRs/app hangs, API latency/errors, user task completion and support complaints after release.
- Roll out progressively; pause or roll back when guardrails breach. Communicate incidents and material changes honestly.
- Maintain a deprecation policy for APIs, events, app versions and providers. Give clients a migration window and telemetry before removal.

## 15. Definition of done for every feature

A feature is not DONE until all applicable items are complete:
- Product purpose, user journey and acceptance criteria are recorded.
- Old FYNX evidence has been classified ADOPT/ADAPT/REJECT/INVESTIGATE where relevant.
- UI has loading, empty, error/retry, offline/stale, success and permission states as applicable.
- Client, API, domain rules, persistence, authorization, events, analytics and notifications are integrated.
- Data ownership, validation, privacy, retention/deletion and audit behavior are defined.
- Abuse, concurrency, retry, duplicate, timeout and provider-failure cases are handled.
- Automated unit/integration/contract/regression tests pass; critical E2E and accessibility/performance tests are provided where required.
- Documentation, API/event contracts, diagrams, migration notes and operational runbooks are updated.
- Monitoring, alerts, feature flags and recovery controls are ready for risk level.
- Review is complete; CI is green; release notes and known limitations are recorded.
- Runtime evidence matches the target platforms/devices and the tested commit.

## 16. Engineering anti-patterns to actively prevent

- Big-bang rewrites, giant PRs and long-lived unintegrated branches.
- Premature microservices, event sourcing, Redis, Kubernetes or multi-region complexity without evidence.
- Shared database/table access that bypasses module ownership.
- Business logic in screens/controllers, duplicated client/server rules or client-authoritative money/permissions.
- Unbounded queries, synchronous fan-out, unlimited queues, unbounded retries and missing timeouts.
- Non-idempotent payment/webhook/job/message handlers.
- Destructive schema changes coupled to app deployment.
- "Temporary" hardcoded test data, fake success, stub buttons or mock behavior shipped as real.
- Logging sensitive content, leaking secrets in client bundles or overbroad service credentials.
- Skipped/flaky tests treated as success; disabled checks to get a green badge.
- Untested backups, undocumented manual deployment, no rollback/restore drill.
- No SLOs, no owner, no runbook, no alerts, no capacity or cost model.
- Feature flags without expiry, abandoned migrations, dead code and undocumented compatibility exceptions.

## 17. Required engineering artifacts

Maintain these artifacts as the system evolves:
- Context, container, module and trust-boundary diagrams.
- Architecture Decision Records (ADRs) with context, options, decision, consequences, status and revisit trigger.
- API schemas, event schemas and compatibility policy.
- Data dictionary, ownership map, data-flow and retention/deletion map.
- Threat models and security verification matrix.
- Test strategy, critical journey catalogue and regression suite.
- Migration inventory and rollback/forward-fix plans.
- SLO/SLI catalogue, dashboards, alerts and runbooks.
- Workload/capacity model, benchmark results and cost model.
- Backup/restore and disaster-recovery plans with drill evidence.
- Dependency/SBOM/license inventory and upgrade policy.
- Release checklist, incident log and postmortem actions.

## 18. Phase gates

### Before implementation begins
- Product scope, complete journeys, navigation and shared contracts are agreed.
- Mobile/backend POC is reproducible and its results are reviewed.
- Module/data ownership, API boundaries and migration strategy are documented.
- Threat model, privacy/data map, compliance applicability and provider boundaries are established.
- CI, test strategy, code ownership and environment strategy are ready.

### Before external beta
- Critical journeys pass end-to-end on supported devices.
- Authorization/privacy/security regression suites pass.
- Load/performance targets are measured and capacity limits documented.
- Monitoring, incident response, support and rollback are operational.
- Backup restore and recovery objectives are tested.
- Accessibility and compliance release gates are satisfied.

### Before general availability
- Progressive release/rollback has been rehearsed.
- On-call/operational owners and vendor escalation paths are confirmed.
- SLOs, error budgets, dashboards, cost alerts and capacity reviews are active.
- Disaster recovery, data deletion/export and incident procedures have evidence.
- Known risks are accepted by the appropriate business/product owner; no critical unresolved security or data-integrity defect remains.

## 19. How this standard is applied

- Every workstream must map its task to the relevant sections and acceptance checks.
- Architecture/Security workstream owns the technical standards matrix and verifies POC coverage; QA/Release later owns ongoing independent verification.
- The Project Lead resolves trade-offs and records accepted changes in the decision log.
- Requirements are risk-based: apply proportionate controls, document exceptions and assign an owner/expiry. No exception may waive legal, platform, privacy, financial-integrity or critical security requirements.
- Thresholds such as SLO percentages, latency budgets, RPO/RTO, peak load and supported app versions are not invented here. Establish them from product needs, launch market, budget, provider limits and POC/load-test evidence before release.

## 20. Reference frameworks and primary sources

These are reference baselines, not claims of certification. Recheck current versions and adapt to FYNX's actual risks:

- Google SRE — Service Level Objectives: https://sre.google/sre-book/service-level-objectives/
- Google SRE — Service Best Practices: https://sre.google/sre-book/service-best-practices/
- Google SRE — Error Budget Policy: https://sre.google/workbook/error-budget-policy/
- DORA — Continuous Integration: https://dora.dev/capabilities/continuous-integration/
- DORA — Trunk-Based Development: https://dora.dev/capabilities/trunk-based-development/
- AWS Well-Architected Framework: https://docs.aws.amazon.com/wellarchitected/latest/userguide/waf.html
- Google Cloud Well-Architected Reliability: https://docs.cloud.google.com/architecture/framework/reliability
- Google Cloud Recovery Testing: https://docs.cloud.google.com/architecture/framework/reliability/perform-testing-for-recovery
- OWASP MASVS: https://mas.owasp.org/MASVS/
- OWASP Mobile Application Security Testing Guide: https://mas.owasp.org/MASTG/
- OWASP API Security Top 10: https://owasp.org/www-project-api-security/
- Android Architecture Recommendations: https://developer.android.com/topic/architecture/recommendations
- OpenTelemetry Documentation: https://opentelemetry.io/docs/
- GitHub Actions Secure Use: https://docs.github.com/en/actions/reference/security/secure-use

**Important:** Following this document does not guarantee defect-free software or certification. It establishes engineering controls and evidence practices to reduce risk, detect failures earlier and recover safely.

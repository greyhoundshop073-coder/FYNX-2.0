# POC run log

- Authorization: DEC-025 (2026-12-06)
- Branch: poc/phase0-technical-validation
- Base: fc89b6cf358b6eb7d48278ef8102dd9cb1e5bf6c
- Current implementation includes initial Expo/Flutter harnesses, NestJS synthetic session authorization and security/data-integrity unit cases.
- State: CI validation requested; evidence pending.

| Area | Version / environment | Evidence |
|---|---|---|
| Node / npm | GitHub Actions runner; exact versions captured in job output | Pending |
| Expo / React Native | Manifest pins; CI verification pending | Pending |
| Flutter / Dart | CI action configured to Flutter 3.38.1; runtime verification pending | Pending |
| NestJS | Manifest pins; CI verification pending | Pending |
| PostgreSQL / Redis | Local disposable compose; queue adapter/benchmark not implemented | Not run |

No test or build is marked passed. The first CI run on the initial scaffold was cancelled before dependency installation completed; the pull-request validation run is still pending. The later invariant-test commit must be validated at its own exact head SHA before any result is attributed to it.

Limitations: Product/UX shared task script pending; comparative UX scoring not started. No physical device/native app build, media, messaging, push, DB outage, webhook integration or queue performance evidence yet.

Append dated records with exact command, exit code, commit SHA, environment and log/artifact reference. Never overwrite failed runs.

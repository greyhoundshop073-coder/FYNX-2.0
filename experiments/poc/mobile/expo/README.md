# FYNX Expo Phase 0 POC — API-connected TASK-03 slice

This remains an isolated synthetic POC. The Expo harness now supports a real HTTP connection to the existing TASK-03 profile API; all other task cards remain deterministic local harnesses until their own API integrations are implemented.

## Run the app

```sh
npm ci
npm run typecheck
npx expo start
```

## Connect TASK-03 to the isolated backend

1. Start the backend using its documented POC-only configuration, with `POC_MODE=true`, a local PostgreSQL `DATABASE_URL`, and port `4100`.
2. In the TASK-03 card, enter the API base URL (without an endpoint path) and a valid synthetic bearer token. The token is held only in the current app process; it is not persisted, logged or included in error messages.
3. Select **Load profile from API**. The profile and saved bio should be populated from the authenticated server response.
4. Edit the bio and select **Save profile to API**. The app updates its authoritative saved state only after the API returns the committed server read-back.
5. Try a missing, expired or revoked token and confirm the app reports the API error without claiming the profile was saved.

The backend seeds synthetic demo sessions for the POC, including `demo-token-user-a` and `demo-token-user-b`. Use only synthetic identities and data.

## Local network addressing

- Android emulator: `http://10.0.2.2:4100` normally reaches the development host.
- iOS simulator: `http://127.0.0.1:4100` normally reaches the development host.
- Physical Android device: use a controlled USB/ADB reverse setup or a trusted HTTPS development endpoint. If a private-LAN bind is deliberately used, the backend requires `POC_BIND_HOST` plus `POC_ALLOW_REMOTE_BIND=true`; keep the firewall restrictive and never expose this synthetic backend to the public internet. Android cleartext-network policy may require a reviewed development-only network configuration; do not weaken production network security to make this POC work.

The backend defaults to loopback and refuses an unacknowledged remote bind. Native mobile requests use bearer authorization; browser CORS allowlists are not a substitute for network security.

## Evidence boundary

The API client is implemented for profile GET/PATCH only. Backend authorization, validation, PostgreSQL persistence and read-back are covered by the existing TASK-03 integration suite. The mobile code must still pass exact-head Expo typecheck/export CI, and an end-to-end device run must be recorded separately. No other task is upgraded from mock to API-connected by this change. This does not constitute production auth, secure token storage, or Phase 0 closure.


## Additional API-connected journeys

The shared POC API address and synthetic token fields in TASK-03 are reused by:

- **TASK-01:** validate the supplied synthetic session against the authenticated profile endpoint. The local sign-in/expiry/revocation buttons remain labelled simulations.
- **TASK-05:** publish a text-only post with an idempotency key, then read it back from the backend. Replaying the same key and same body returns the same canonical post. The local audience selector is not sent because audience is not part of the current POC post contract.
- **TASK-07:** resolve the synthetic recipient-scoped notification `notification-a-1`; the route returned by the server is displayed and mapped to the corresponding harness destination.

**TASK-04 boundary:** the existing backend supports synthetic media metadata registration/completion, but it does not transfer or persist actual image/video bytes to object storage. The Expo media picker, file permissions, binary upload, upload recovery and real media preview remain unimplemented. The harness must not present metadata completion as a real file upload.


- **TASK-06:** authenticated text-message send, idempotent replay and conversation history read are now wired to the existing PostgreSQL-backed HTTP messaging API. Product context is passed as the canonical `PRODUCT-A` reference when the product enquiry context is selected.

TASK-06 is still partial: this client slice does not implement WebSocket/live delivery, read receipts, typing/presence, offline outbox synchronization, attachments, voice/video, or reconnect/resubscription lifecycle. The existing local offline queue controls remain clearly marked as local mock behavior.

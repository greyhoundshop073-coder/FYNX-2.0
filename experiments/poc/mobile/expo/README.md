# FYNX Expo Phase 0 POC — API-connected TASK-03 slice

This remains an isolated synthetic POC. The Expo harness now supports a real HTTP connection to the existing TASK-03 profile API; all other task cards remain deterministic local harnesses until their own API integrations are implemented.

## Run the app

```sh
npm ci
npm run typecheck
npx expo start
```

## Connect TASK-03 to the isolated backend

1. In `experiments/poc/backend`, configure `POC_MODE=true` and a local PostgreSQL `DATABASE_URL`.
2. Create the synthetic mobile conversation/product fixtures once with the guarded command: `POC_MODE=true POC_ALLOW_DEMO_SEED=true DATABASE_URL=... npm run seed:mobile-demo`. The command refuses to run unless both POC flags and the database URL are present. It creates only `CONVO-A`, synthetic USER-A/USER-B membership, SHOP-A and PRODUCT-A.
3. Start the backend with `POC_MODE=true DATABASE_URL=... npm start`. It applies migrations and seeds the synthetic bearer sessions. The default listener is loopback on port `4100`.
4. In the TASK-03 card, enter the API base URL (without an endpoint path) and a valid synthetic bearer token. Use `demo-token-user-a` or `demo-token-user-b` only in this isolated POC. The token is held only in the current app process; it is not persisted, logged or included in error messages.
3. Select **Load profile from API**. The profile and saved bio should be populated from the authenticated server response.
4. Edit the bio and select **Save profile to API**. The app updates its authoritative saved state only after the API returns the committed server read-back.
5. Try a missing, expired or revoked token and confirm the app reports the API error without claiming the profile was saved.

The backend seeds synthetic demo sessions for the POC, including `demo-token-user-a` and `demo-token-user-b`. Use only synthetic identities and data.

## Local network addressing

- Android emulator: `http://10.0.2.2:4100` normally reaches the development host.
- iOS simulator: `http://127.0.0.1:4100` normally reaches the development host.
- Physical Android device: prefer USB/ADB reverse so the backend can remain bound to loopback: run `adb reverse tcp:4100 tcp:4100` and use `http://127.0.0.1:4100` in the app. If a private-LAN bind is deliberately used instead, the backend requires `POC_BIND_HOST` plus `POC_ALLOW_REMOTE_BIND=true`; keep the firewall restrictive and never expose this synthetic backend to the public internet. Android cleartext-network policy may require a reviewed development-only network configuration; do not weaken production network security to make this POC work.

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


## Further API-connected journeys

- **TASK-04:** register, complete and read back synthetic media metadata. This is deliberately not described as an upload: no file bytes are transferred, no object-storage bucket is written, and no media processing occurs.
- **TASK-08:** list server-authorized personal/shop identities, select personal or SHOP-A identity, and read owner-only settings. The server derives the actor and role from the session/membership; client role claims are not trusted.
- **TASK-09:** load canonical PRODUCT-A detail and its authoritative variants, prices and stock from the marketplace API. The guarded demo seed creates the synthetic listing and shop membership needed for the product-context chat.
- **TASK-11:** read an owner-shared private resource, run the subscription authorization check, and revoke USER-A's viewer grant using the USER-B owner token. The subscription endpoint explicitly reports `authorization-check-only`; it does not open a WebSocket or close a live connection.

For TASK-11 revocation testing, enter `demo-token-user-b` in the shared token field to revoke USER-A's grant, then switch back to `demo-token-user-a` and attempt the resource read again. Expect a server denial after revocation.

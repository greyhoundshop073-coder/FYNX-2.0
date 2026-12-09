# FYNX Flutter Phase 0 POC

This is the comparative Flutter candidate for the isolated Phase 0 task lab. It now has a small native HTTP API client using Dart's `dart:io` `HttpClient`; no additional network package is required.

## Run and test

```sh
flutter pub get
flutter analyze
flutter test
flutter run
```

## Connect to the synthetic backend

Use the same isolated backend and seed instructions as the Expo candidate:

1. Configure the backend with `POC_MODE=true` and a local PostgreSQL `DATABASE_URL`.
2. In `experiments/poc/backend`, run `POC_MODE=true POC_ALLOW_DEMO_SEED=true DATABASE_URL=... npm run seed:mobile-demo`.
3. Start the backend with `POC_MODE=true DATABASE_URL=... npm start`; the default listener is loopback port `4100`.
4. In Flutter TASK-03, keep the API address as `http://10.0.2.2:4100` for an Android emulator, or use `http://127.0.0.1:4100` after running `adb reverse tcp:4100 tcp:4100` for a USB-connected Android device. Enter `demo-token-user-a` or `demo-token-user-b` as the synthetic token.

The token is held only in the in-memory text controller for this POC. It is not persisted or logged. Never use real customer credentials.

## API-connected journeys

- TASK-01: validate the synthetic bearer session.
- TASK-03: load and update the authenticated profile.
- TASK-05: publish a text-only post, replay its idempotency key and read it back.
- TASK-06: send an authenticated text message, replay idempotently and load conversation history.
- TASK-07: resolve the recipient-scoped notification target.

TASK-04 is still local/mock on the client: actual media picker, permissions, binary upload and object storage are not implemented. TASK-06 is HTTP persistence/history only; live WebSocket delivery, receipts, typing/presence, attachments, voice/video and full offline resubscription remain open. TASK-05 audience selection remains local-only because the current POC post API does not accept audience. These slices do not represent production authentication or a complete production client.

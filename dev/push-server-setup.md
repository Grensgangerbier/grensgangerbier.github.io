# DEV push release gates
The transport and queue are prototypes, not a deployed service. Never place service account credentials or registration tokens in this public repository or Pages assets.
- Use only a dedicated DEV identity with FCM send permission on grensganger-bier-dev.
- Store credentials and allowed recipient in server-side secret storage, never browser code.
- Authenticate and authorize callers; do not expose an unauthenticated send endpoint.
- Persist event IDs and dispatch state atomically across restarts before enabling automatic sends.
- Treat FCM acceptance as acceptance, not proof of device receipt.
- Verify actual background receipt on the DEV iPad, duplicate protection and rejection of unauthorized requests.
- Revoke the previously shared test registration and register a fresh token before enabling automation.
- No production credentials, devices, deployments or data during DEV tests.

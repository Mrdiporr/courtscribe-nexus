# Recording and transcription reliability

- [x] Define testable failure acceptance criteria and expected recovery behavior.
- [x] Produce a scoped fix and execution plan with regression safeguards for approval.
- [x] Complete recorder lifecycle/UI and transcription recovery fixes and remaining acceptance tests.
- [x] Add append-only audio writes, transaction-commit acknowledgement and tested retryable write queue.
- [ ] Run the signed-in Cases-to-recording-to-transcription walkthrough in the preview using synthetic, non-confidential test content.
- [ ] Verify session, audio, and transcript isolation by switching between two separate test accounts.
- [ ] Add a client-generated ZIP export containing a session's audio and transcript.
- [ ] Test ZIP contents and missing-item handling, then verify the downloaded archive in Playwright.
- [ ] Close these tasks only after the walkthrough and archive are verified; preserve any genuine external blocker.

Done this round: explicit Start replacing auto-start, recording write queue wired into the recorder
(append-only, retryable failed batches, interruption handling), explicit resume-after-interruption
recovery UI, transcript received-not-saved recovery with retry save, stale transcription statuses
reconciled to Interrupted after reload, safe error messages. Build OK; 24 tests pass.

# Recording and transcription reliability

- [x] Define testable failure acceptance criteria and expected recovery behavior.
- [x] Produce a scoped fix and execution plan with regression safeguards for approval.
- [x] Complete recorder lifecycle/UI and transcription recovery fixes and remaining acceptance tests.
- [x] Add append-only audio writes, transaction-commit acknowledgement and tested retryable write queue.
- [x] Run the signed-in Cases-to-recording-to-transcription walkthrough in the preview using synthetic, non-confidential test content; both sessions appeared in the case list and the new transcript was visible.
- [ ] Verify session, audio, and transcript isolation by switching between two separate test accounts (blocked: workspace credits ran out before the second-account check).
- [x] Add a client-generated ZIP export containing a session's audio and transcript.
- [x] Test ZIP contents and missing-item handling; Playwright verified the downloaded archive contains non-empty audio and the visible transcript.
- [ ] Finish the second-account isolation check when workspace credits are available.

Done this round: explicit Start replacing auto-start, recording write queue wired into the recorder
(append-only, retryable failed batches, interruption handling), explicit resume-after-interruption
recovery UI, transcript received-not-saved recovery with retry save, stale transcription statuses
reconciled to Interrupted after reload, and safe error messages. This request added local ZIP export;
4 ZIP tests and 11 focused regression tests passed. The signed-in preview completed recording,
transcription, case-list revisit and ZIP download with synthetic content. The second-account browser
check remains blocked by unavailable workspace credits; account-isolation unit tests passed.

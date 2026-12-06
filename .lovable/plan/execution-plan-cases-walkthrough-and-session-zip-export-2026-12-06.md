# Execution Plan: Cases walkthrough and session ZIP export

## Goal
Verify the signed-in Cases-to-recording-to-transcription flow in the live preview, repair only gaps in that flow, and add a private, client-side ZIP download containing a session's audio and transcript.

## Execution
1. Track this work in `roadmap.md`. Use a disposable signed-in test account and synthetic case details plus a non-confidential spoken sample; do not touch existing legal records.
2. Walk through Cases → New session for an existing case → explicit Start → Stop → Review → explicit transcription consent. Confirm the new session is ordered beneath the earlier session, audio is saved and playable, the transcript is saved and visible, and the session remains in the case list.
3. Switch to a second isolated test account and confirm the first account's case, session, audio, and transcript are not visible or retrievable there. Return to the first account and confirm its test session remains available. Leave sync and consent settings unchanged; test cloud copies only if already explicitly enabled.
4. Fix only defects that block these flows or expose data across accounts. Preserve existing records, user-scoped local storage, explicit recording/transcription consent, and current sync behavior.
5. Add an “Audio + transcript ZIP” option to the existing session export menu. The browser will assemble the archive locally, with the audio recording and a readable transcript file containing available timestamps and speaker labels. Show a clear unavailable state if either item is missing; never report success for an incomplete archive.
6. Add focused tests for ZIP contents and missing-item handling, run the relevant account-isolation and export tests, then verify the real preview download opens as a valid ZIP containing non-empty audio and the expected transcript. Update `roadmap.md` with verified results.

## Acceptance criteria
- A real authenticated preview session can be created from a case, recorded through the app's normal recording controls, transcribed through the real service, revisited, and found beneath the earlier session.
- A separate account cannot see or retrieve that session's local or cloud-backed data; the first account can still retrieve its own session afterward.
- The exported ZIP contains exactly the session audio and readable transcript, downloads successfully, and is generated without uploading either file elsewhere.
- Existing recordings, transcripts, consent settings, and unrelated security findings remain unchanged.

## Technical details
- The current review page already loads audio from account-scoped IndexedDB and loads the saved transcript from the account-scoped offline transcript store. Reuse those values rather than introducing another storage path.
- No ZIP library is currently listed in `package.json`; use a browser ZIP library such as JSZip only if no existing transitive option is suitable. Keep all archive generation client-side and record the architecture rule in `AGENTS.md` when implemented.
- Use Playwright for the preview walkthrough and download verification. If the preview cannot provide microphone input or transcription service access, record the exact limitation and do not claim that part passed.
- No database migration or permission change is planned. Any unrelated findings remain out of scope.
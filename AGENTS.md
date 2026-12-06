# Reliability architecture
- Serialize audio writes through RecordingWriteQueue and acknowledge IndexedDB transaction completion; failed batches must remain retryable and committed audio must never be replaced.
- Partition IndexedDB databases by the authenticated user; keep unscoped legacy stores untouched rather than auto-assigning their private records to an account.
- Generate session audio-and-transcript ZIP exports in the browser from account-scoped local data; never upload export contents, to keep sensitive case material within the user's device until they explicitly share it.
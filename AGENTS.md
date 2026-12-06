# Reliability architecture
- Serialize audio writes through RecordingWriteQueue and acknowledge IndexedDB transaction completion; failed batches must remain retryable and committed audio must never be replaced.
- Partition IndexedDB databases by the authenticated user; keep unscoped legacy stores untouched rather than auto-assigning their private records to an account.
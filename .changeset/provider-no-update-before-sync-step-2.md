---
"@hocuspocus/provider": patch
---

Send no document update on a connection until the provider has sent its SyncStep2, and drop updates queued while the socket was down. Edits made before then reach the server in the SyncStep2. A server that refuses updates it cannot integrate no longer refuses an editor's typing on every reconnect.

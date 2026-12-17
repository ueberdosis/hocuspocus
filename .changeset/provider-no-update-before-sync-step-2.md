---
"@hocuspocus/provider": patch
---

Send no document update on a connection until the provider has sent its SyncStep2, and drop updates queued while the socket was down. The provider sends its SyncStep2 in reply to the server's SyncStep1, which the Hocuspocus server sends on every connection; edits made before then reach the server in that SyncStep2. A server that never sends SyncStep1 now receives no updates from the provider, and edits stay local. A server that refuses updates it cannot integrate no longer refuses an editor's typing on every reconnect.

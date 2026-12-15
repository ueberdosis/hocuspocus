---
"@hocuspocus/server": minor
---

Add `Hocuspocus.destroy()`, which closes all connections, stores pending changes, waits until all documents are unloaded and runs the `onDestroy` hooks. `Server.destroy()` now uses it, so Hocuspocus behind your own WebSocket server (e.g. Bun or Deno) shuts down the same way as `Server` (#1228).

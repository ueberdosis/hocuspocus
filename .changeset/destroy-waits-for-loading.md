---
"@hocuspocus/server": patch
---

Wait for documents that are still loading before `Server.destroy()` runs the `onDestroy` hooks, including loads that start during the shutdown. Before, `onDestroy` could release what a pending `onLoadDocument` was still using.

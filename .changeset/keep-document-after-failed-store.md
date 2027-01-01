---
"@hocuspocus/server": patch
---

Don't lose changes when `onStoreDocument` failed while a client was still connected. When the last connection closes, the document is now stored again instead of being unloaded with its unsaved changes. A direct connection whose store fails on `disconnect()` also keeps the document in memory.

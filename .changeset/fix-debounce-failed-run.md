---
"@hocuspocus/server": patch
---

Fix the debouncer getting stuck for a document after a debounced function threw, which blocked every later run for that id.

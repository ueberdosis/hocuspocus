---
"@hocuspocus/server": minor
"@hocuspocus/common": minor
---

Add `HttpFallback`, a web-standard `Request → Response` handler that serves the Hocuspocus protocol over server-sent events and long-polling, for clients whose network blocks WebSockets. Sessions run through the same hooks, authentication and close codes as WebSocket connections.

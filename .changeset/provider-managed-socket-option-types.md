---
"@hocuspocus/provider": patch
---

Allow the socket options `maxAttempts`, `delay`, `initialDelay`, `factor`, `minDelay`, `maxDelay`, `jitter`, `timeout`, `handleTimeout`, `messageReconnectTimeout`, `WebSocketPolyfill` and `onMaxAttemptsFailed` in the `HocuspocusProvider` configuration when you pass a `url`. They were already passed on to the socket the provider creates, but TypeScript rejected them.

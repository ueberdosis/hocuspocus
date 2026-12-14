# Change Log

> [!NOTE]
> This file ends with 4.10.0. Later releases are released with [Changesets](CONTRIBUTING.md#how-a-change-gets-released). Find their changes in
> each package's `CHANGELOG.md` and in the [GitHub releases](https://github.com/ueberdosis/hocuspocus/releases).

All notable changes to this project will be documented in this file.
See [Conventional Commits](https://conventionalcommits.org) for commit guidelines.

# [4.10.0](https://github.com/ueberdosis/hocuspocus/compare/v4.9.0...v4.10.0) (2026-12-07)


### Bug Fixes

* **extension-throttle:** skip connections without a client IP instead of throttling them under one shared key, and add a `getIp` option ([#1230](https://github.com/ueberdosis/hocuspocus/issues/1230)) ([722cad4](https://github.com/ueberdosis/hocuspocus/commit/722cad4a3bb12f10d36f8dce19f07fec26d05ac1)), closes [#1227](https://github.com/ueberdosis/hocuspocus/issues/1227)
* **provider:** don't detach the provider that replaced a failed one ([#1243](https://github.com/ueberdosis/hocuspocus/issues/1243)) ([97d9095](https://github.com/ueberdosis/hocuspocus/commit/97d909558dd2119ed65e1f72172f8b430d2403d2))
* resolve open dependency vulnerabilities (pnpm audit) ([#1238](https://github.com/ueberdosis/hocuspocus/issues/1238)) ([fd28183](https://github.com/ueberdosis/hocuspocus/commit/fd281831495a9eff8360d49b6ee44e3b655824d7))
* **server:** destroy the document and run afterUnloadDocument when afterLoadDocument throws ([#1186](https://github.com/ueberdosis/hocuspocus/issues/1186)) ([c5860d6](https://github.com/ueberdosis/hocuspocus/commit/c5860d669fdeb1b48e6ef2e3efd458ec11603144))
* **server:** handle rejected onDisconnect hooks ([#1232](https://github.com/ueberdosis/hocuspocus/issues/1232)) ([e4c890a](https://github.com/ueberdosis/hocuspocus/commit/e4c890a4fabe05bfb038f498cf181832b687d7de))
* **server:** let destroy() finish after a failed store ([#1194](https://github.com/ueberdosis/hocuspocus/issues/1194)) ([4c4ccad](https://github.com/ueberdosis/hocuspocus/commit/4c4ccad2c8a9907d7402257f848f2d18cb714027))


### Features

* **extension-redis:** add storeDelay to decouple the store wait from disconnectDelay ([#1233](https://github.com/ueberdosis/hocuspocus/issues/1233)) ([48d404e](https://github.com/ueberdosis/hocuspocus/commit/48d404e998577763efba987edb878ad06d3e3c0c)), closes [#1226](https://github.com/ueberdosis/hocuspocus/issues/1226)
* **provider:** add authenticate() to retry auth on the open socket ([#1214](https://github.com/ueberdosis/hocuspocus/issues/1214)) ([3eab8d7](https://github.com/ueberdosis/hocuspocus/commit/3eab8d7a3092b82a02843872ec858bbec6080627))


### Performance Improvements

* **extension-redis:** skip disconnectDelay when no other instance has the document ([#1197](https://github.com/ueberdosis/hocuspocus/issues/1197)) ([3c8120b](https://github.com/ueberdosis/hocuspocus/commit/3c8120bc8ef1bc18d07a12d6eba33bbce8c223cf))





# [4.9.0](https://github.com/ueberdosis/hocuspocus/compare/v4.8.0...v4.9.0) (2026-11-20)


### Bug Fixes

* **extension-redis:** resync loaded documents after a Redis reconnect ([#1217](https://github.com/ueberdosis/hocuspocus/issues/1217)) ([4c3d930](https://github.com/ueberdosis/hocuspocus/commit/4c3d9303808439ec9133adca7f5a93970beb129f))
* **playground:** reject invalid webhook signatures in the example receiver ([#1203](https://github.com/ueberdosis/hocuspocus/issues/1203)) ([576fa10](https://github.com/ueberdosis/hocuspocus/commit/576fa1064742cb18018b00e12da804285050ce84))
* **provider:** emit close on the forced 4408 close ([#1208](https://github.com/ueberdosis/hocuspocus/issues/1208)) ([9b73a00](https://github.com/ueberdosis/hocuspocus/commit/9b73a00435ac1c212a9353793b8e82fafe70fd1c))
* **server:** awareness clients leave with their connection, no scratch awareness without a hook ([#1198](https://github.com/ueberdosis/hocuspocus/issues/1198)) ([5b97c02](https://github.com/ueberdosis/hocuspocus/commit/5b97c02464426e6b9e930be92f62db72857ce47a))
* **server:** don't broadcast the state applied while a document is loading ([#1206](https://github.com/ueberdosis/hocuspocus/issues/1206)) ([265c11a](https://github.com/ueberdosis/hocuspocus/commit/265c11aa742cbb9bbe229211c15267261c91aec5)), closes [#1204](https://github.com/ueberdosis/hocuspocus/issues/1204)
* unloadDocument only deletes matching document instance ([#1174](https://github.com/ueberdosis/hocuspocus/issues/1174)) ([ccb097f](https://github.com/ueberdosis/hocuspocus/commit/ccb097f057a101816bbeeafa8834168b2281be7e)), closes [#1169](https://github.com/ueberdosis/hocuspocus/issues/1169)


### Performance Improvements

* **server:** decode awareness messages into one reused scratch Awareness ([#1215](https://github.com/ueberdosis/hocuspocus/issues/1215)) ([473bb7b](https://github.com/ueberdosis/hocuspocus/commit/473bb7bb426e1243ae66ba80c93a411a232a5b8e))





# [4.8.0](https://github.com/ueberdosis/hocuspocus/compare/v4.7.1...v4.8.0) (2026-10-28)


### Bug Fixes

* **extension-redis:** publish awareness removals on last connection close ([#1175](https://github.com/ueberdosis/hocuspocus/issues/1175)) ([0750fc5](https://github.com/ueberdosis/hocuspocus/commit/0750fc5673cd5bb579cb1549c6c61eb0fcce307d))
* **extension-redis:** retry reply-channel subscribe after startup failure ([#1177](https://github.com/ueberdosis/hocuspocus/issues/1177)) ([9ae1c6d](https://github.com/ueberdosis/hocuspocus/commit/9ae1c6d31133af58b0b21530d2693cfbfb941f80)), closes [#1170](https://github.com/ueberdosis/hocuspocus/issues/1170)
* **server:** bump crossws to 0.4.16 ([#1201](https://github.com/ueberdosis/hocuspocus/issues/1201)) ([31082b6](https://github.com/ueberdosis/hocuspocus/commit/31082b6fca3ae35f1398043d888e0b54521d9494))
* **server:** delete the connection before removing its awareness states ([#1200](https://github.com/ueberdosis/hocuspocus/issues/1200)) ([c065eba](https://github.com/ueberdosis/hocuspocus/commit/c065eba2d285e9464445179abcf8219ed0eab4fc)), closes [#1199](https://github.com/ueberdosis/hocuspocus/issues/1199)
* **server:** log the whole error when a hook fails ([#1195](https://github.com/ueberdosis/hocuspocus/issues/1195)) ([9def046](https://github.com/ueberdosis/hocuspocus/commit/9def0469c9cd6e9c09d3f51bd4ee282637929c9a))


### Features

* **extension-redis:** store without the lock when lockTimeout is 0 ([#1196](https://github.com/ueberdosis/hocuspocus/issues/1196)) ([0bb78a6](https://github.com/ueberdosis/hocuspocus/commit/0bb78a67271c7fd6295ec4bc42dc4d34555a2a3c))





## [4.7.1](https://github.com/ueberdosis/hocuspocus/compare/v4.7.0...v4.7.1) (2026-10-12)


### Bug Fixes

* correct the onLoadDocument callback type and skip the document self-apply ([#1155](https://github.com/ueberdosis/hocuspocus/issues/1155)) ([136816d](https://github.com/ueberdosis/hocuspocus/commit/136816d37ae4b5cb2c7e74dde96cb0c0a8452ee6)), closes [#849](https://github.com/ueberdosis/hocuspocus/issues/849) [#848](https://github.com/ueberdosis/hocuspocus/issues/848)
* destroy the document when onLoadDocument throws ([#1157](https://github.com/ueberdosis/hocuspocus/issues/1157)) ([cf3cfa3](https://github.com/ueberdosis/hocuspocus/commit/cf3cfa355b4d3bb61c6b6c80071f71783e32470e))
* **provider:** cancel the pending reconnect on disconnect() and destroy() ([#1183](https://github.com/ueberdosis/hocuspocus/issues/1183)) ([52dffba](https://github.com/ueberdosis/hocuspocus/commit/52dffbacdf1fbd94cded3c35c4c6ab10ccd09185)), closes [#1182](https://github.com/ueberdosis/hocuspocus/issues/1182)
* **provider:** keep retry cancel handle until the connection attempt resolves ([#1185](https://github.com/ueberdosis/hocuspocus/issues/1185)) ([f82939c](https://github.com/ueberdosis/hocuspocus/commit/f82939c6e1b6c7b4c60a66377502e23b9370b3d8))
* **provider:** send batched changes when the page is hidden ([#1163](https://github.com/ueberdosis/hocuspocus/issues/1163)) ([c7e372e](https://github.com/ueberdosis/hocuspocus/commit/c7e372e77d43c1bc6cf2d0d61252c9c815a5b327))
* **server:** apply awareness removals again ([#1162](https://github.com/ueberdosis/hocuspocus/issues/1162)) ([dda0015](https://github.com/ueberdosis/hocuspocus/commit/dda0015cfd5fa1824a76b8c1a27bc79d702cbd55)), closes [#1096](https://github.com/ueberdosis/hocuspocus/issues/1096)
* **server:** count websocket pongs as activity for the idle timeout ([#1179](https://github.com/ueberdosis/hocuspocus/issues/1179)) ([98d5f62](https://github.com/ueberdosis/hocuspocus/commit/98d5f62a71227fa3fd9a4d06fdb98fa1aeb1f267)), closes [#1171](https://github.com/ueberdosis/hocuspocus/issues/1171)
* **server:** don't set up a connection that closed during authentication ([#1188](https://github.com/ueberdosis/hocuspocus/issues/1188)) ([e6b1972](https://github.com/ueberdosis/hocuspocus/commit/e6b19722443ca2d7d960568f3fac5082bf8b1968))
* **server:** drop the scratch Awareness's own {} entry before beforeHandleAwareness hooks ([#1178](https://github.com/ueberdosis/hocuspocus/issues/1178)) ([f5707c5](https://github.com/ueberdosis/hocuspocus/commit/f5707c5376c87a9f2062ca40e70e4de6783b75f5)), closes [#1172](https://github.com/ueberdosis/hocuspocus/issues/1172)





# [4.7.0](https://github.com/ueberdosis/hocuspocus/compare/v4.6.0...v4.7.0) (2026-09-09)


### Bug Fixes

* emit maxAttemptsFailed instead of unhandled rejection ([#1149](https://github.com/ueberdosis/hocuspocus/issues/1149)) ([0218bc0](https://github.com/ueberdosis/hocuspocus/commit/0218bc04aebd050946da2542e8f648ccf4f93d30))
* **extension-redis:** publish sync replies to the requester only ([#1152](https://github.com/ueberdosis/hocuspocus/issues/1152)) ([7fb9086](https://github.com/ueberdosis/hocuspocus/commit/7fb9086597a12a9220826330eb83426e081f7eea)), closes [#1151](https://github.com/ueberdosis/hocuspocus/issues/1151)





# [4.6.0](https://github.com/ueberdosis/hocuspocus/compare/v4.5.0...v4.6.0) (2026-08-10)


### Bug Fixes

* encode stateless message once when received operation via Redis ; this is a performance fix. ([#1136](https://github.com/ueberdosis/hocuspocus/issues/1136)) ([b524b4b](https://github.com/ueberdosis/hocuspocus/commit/b524b4b30299a64ffa1309f70a0fd6e761103d4a))





# [4.5.0](https://github.com/ueberdosis/hocuspocus/compare/v4.4.0...v4.5.0) (2026-08-04)


### Bug Fixes

* audit ([141360c](https://github.com/ueberdosis/hocuspocus/commit/141360c256022deb5578c3902c3dfe0af8f6516e))
* flawky test relying on timings ([fe4a8e6](https://github.com/ueberdosis/hocuspocus/commit/fe4a8e68801f1659624f53da745e595ad9f11c63))
* ignore message in awarenessUpdateHandler if origin=this ([#1129](https://github.com/ueberdosis/hocuspocus/issues/1129)) ([08b25d4](https://github.com/ueberdosis/hocuspocus/commit/08b25d4b258d932c68c999c14edcb4efc65c7a9b))
* update packages via audit --fix ([1dc9ca0](https://github.com/ueberdosis/hocuspocus/commit/1dc9ca0ff35f1033136473d134cee8cb6b336281))
* when beforeHandleMessage throws, we don't want to process other messages that were already queued ([#1123](https://github.com/ueberdosis/hocuspocus/issues/1123)) ([ed5dc40](https://github.com/ueberdosis/hocuspocus/commit/ed5dc40581cc829a6d0b04040717a8ee89296140))


### Features

* pnpm11 ([#1133](https://github.com/ueberdosis/hocuspocus/issues/1133)) ([01c224a](https://github.com/ueberdosis/hocuspocus/commit/01c224ad9133340048c0e4f7bdce3981f4984d76))





# [4.4.0](https://github.com/ueberdosis/hocuspocus/compare/v4.3.0...v4.4.0) (2026-07-13)


### Bug Fixes

* allow binding the server to a specific address ([#1121](https://github.com/ueberdosis/hocuspocus/issues/1121)) ([408127b](https://github.com/ueberdosis/hocuspocus/commit/408127b1c090356cc9148a801f314a8e6f863b09))


### Features

* add `flushDelay` option for batching updates to reduce websocket traffic during heavy editing ([#1118](https://github.com/ueberdosis/hocuspocus/issues/1118)) ([75594c0](https://github.com/ueberdosis/hocuspocus/commit/75594c05d57d48f2f70d4c9440c28b8226bf95ac))
* add consistent state synchronization across Redis instances ([#1119](https://github.com/ueberdosis/hocuspocus/issues/1119)) ([0051a6c](https://github.com/ueberdosis/hocuspocus/commit/0051a6cb7618290d1f574da7ad61da2be77f839d))





# [4.3.0](https://github.com/ueberdosis/hocuspocus/compare/v4.2.0...v4.3.0) (2026-06-18)


### Features

* add `afterHandleMessage` hook to run after message handling completion ([#1112](https://github.com/ueberdosis/hocuspocus/issues/1112)) ([abec66d](https://github.com/ueberdosis/hocuspocus/commit/abec66db76ab43737e3e5baf8a461ea38637d5d6))
* enforce pre-auth resource limits to safeguard server stability ([#1113](https://github.com/ueberdosis/hocuspocus/issues/1113)) ([6e1a932](https://github.com/ueberdosis/hocuspocus/commit/6e1a932662f38074b732b5e51394461b91809570))





# [4.2.0](https://github.com/ueberdosis/hocuspocus/compare/v4.1.2...v4.2.0) (2026-06-12)


### Features

* add `unloadImmediately` option to `disconnect()` for configurable document persistence behavior ([#1111](https://github.com/ueberdosis/hocuspocus/issues/1111)) ([eeb4696](https://github.com/ueberdosis/hocuspocus/commit/eeb469630540b8aeb08d699ba130a86e50e7ee5e))





## [4.1.2](https://github.com/ueberdosis/hocuspocus/compare/v4.1.1...v4.1.2) (2026-06-11)


### Bug Fixes

* delete debouncer timer entry before awaiting the in-flight execution ([#1110](https://github.com/ueberdosis/hocuspocus/issues/1110)) ([f05f1d0](https://github.com/ueberdosis/hocuspocus/commit/f05f1d02f7890822e76d7b16f3cf3b3d9901ab02)), closes [#1014](https://github.com/ueberdosis/hocuspocus/issues/1014)





## [4.1.1](https://github.com/ueberdosis/hocuspocus/compare/v4.1.0...v4.1.1) (2026-06-10)


### Bug Fixes

* client-initiated broadcastStateless ([#1103](https://github.com/ueberdosis/hocuspocus/issues/1103)) ([6872d08](https://github.com/ueberdosis/hocuspocus/commit/6872d08bbb2ebe8175dcfb51953481b2f4988291))





# [4.1.0](https://github.com/ueberdosis/hocuspocus/compare/v4.0.0...v4.1.0) (2026-05-20)


### Bug Fixes

* **server:** wrap awareness origin as TransactionOrigin ([#1094](https://github.com/ueberdosis/hocuspocus/issues/1094)) ([bb24de0](https://github.com/ueberdosis/hocuspocus/commit/bb24de0ffb944e10845174e26971eaa95b2db675))


### Features

* **server:** add beforeHandleAwareness hook ([#1096](https://github.com/ueberdosis/hocuspocus/issues/1096)) ([1597da8](https://github.com/ueberdosis/hocuspocus/commit/1597da8217c4ed20b06d46052f1db7c7765d6153))





# [4.0.0](https://github.com/ueberdosis/hocuspocus/compare/v4.0.0-rc.7...v4.0.0) (2026-04-23)

**Note:** Version bump only for package hocuspocus





# [4.0.0-rc.7](https://github.com/ueberdosis/hocuspocus/compare/v4.0.0-rc.6...v4.0.0-rc.7) (2026-04-22)


### Bug Fixes

* provider-react ESM now emits a clean import { jsx } from "react/jsx-runtime" and zero CJS shims ([e40afd9](https://github.com/ueberdosis/hocuspocus/commit/e40afd94935eff7e3c607a379511cc83c67d72ac))





# [4.0.0-rc.6](https://github.com/ueberdosis/hocuspocus/compare/v4.0.0-rc.5...v4.0.0-rc.6) (2026-04-20)


### Bug Fixes

* react provider in strict mode ([4f27b7f](https://github.com/ueberdosis/hocuspocus/commit/4f27b7f0e57423b08fabb59cfa6d0a2cc67bc996))





# [4.0.0-rc.5](https://github.com/ueberdosis/hocuspocus/compare/v4.0.0-rc.4...v4.0.0-rc.5) (2026-04-16)


### Features

* adds package readmes ([c7d63f7](https://github.com/ueberdosis/hocuspocus/commit/c7d63f79980de3c34e63b60073f22774bf27ac13))





# [4.0.0-rc.4](https://github.com/ueberdosis/hocuspocus/compare/v4.0.0-rc.3...v4.0.0-rc.4) (2026-04-16)


### Bug Fixes

* publishConfig for provider-react ([376765f](https://github.com/ueberdosis/hocuspocus/commit/376765f6623259c79940da67a1f970ac9a1e84b1))





# [4.0.0-rc.3](https://github.com/ueberdosis/hocuspocus/compare/v4.0.0-rc.2...v4.0.0-rc.3) (2026-04-16)


### Bug Fixes

* remove unused packages ([#1090](https://github.com/ueberdosis/hocuspocus/issues/1090)) ([66fb35c](https://github.com/ueberdosis/hocuspocus/commit/66fb35cff71d986d671fe9a8118ce4da87507b44))


### Features

* first draft of @hocuspocus/provider-react package ([#1059](https://github.com/ueberdosis/hocuspocus/issues/1059)) ([cbc9977](https://github.com/ueberdosis/hocuspocus/commit/cbc99770096e8c674dae304c7e1a16e0fbec827b))
* remove axios ([#1089](https://github.com/ueberdosis/hocuspocus/issues/1089)) ([fe99d02](https://github.com/ueberdosis/hocuspocus/commit/fe99d02496cae65f9c3c4f1b37c0c6823f05f95a))





# [4.0.0-rc.2](https://github.com/ueberdosis/hocuspocus/compare/v4.0.0-rc.1...v4.0.0-rc.2) (2026-04-08)


### Bug Fixes

* turn off sessionAwareness by default to keep BC with old servers ([3a57071](https://github.com/ueberdosis/hocuspocus/commit/3a57071517adb5c9e037fb7c0ac169ffc330df90))





# [4.0.0-rc.1](https://github.com/ueberdosis/hocuspocus/compare/v4.0.0-rc.0...v4.0.0-rc.1) (2026-03-30)


### Bug Fixes

* reject whitespaces in documents ([3c19888](https://github.com/ueberdosis/hocuspocus/commit/3c198883b50cddf02141debbb74d5250948ee310))
* when storeDocumentHooks throw, retry until storing suceeds. ([99db64d](https://github.com/ueberdosis/hocuspocus/commit/99db64df234946f2492129e793298734c5e2c503))


### Features

* adds deduplication for queued awareness messages ([e0453f0](https://github.com/ueberdosis/hocuspocus/commit/e0453f0210a4a30f6f8b742629ed777724429df9))
* optimize retry logic ([302eb08](https://github.com/ueberdosis/hocuspocus/commit/302eb08d9a2a2b59d44424571fdc70d5790d8fd8))





# [4.0.0-rc.0](https://github.com/ueberdosis/hocuspocus/compare/v3.4.4...v4.0.0-rc.0) (2026-03-16)


### Bug Fixes

* adds @aws-sdk/client-s3 to devDependencies to fix possible test issues with pnpm ([d36773c](https://github.com/ueberdosis/hocuspocus/commit/d36773cc62d385c32e16e46b4b9a18079eed3e0e))
* adds override for vulnerable packages (mostly xml DDoS) ([de075ff](https://github.com/ueberdosis/hocuspocus/commit/de075ffd9a6958782d2ae8ea64286be2168b71dd))
* check code is type number ([#1062](https://github.com/ueberdosis/hocuspocus/issues/1062)) ([6dfa610](https://github.com/ueberdosis/hocuspocus/commit/6dfa610b35fa1aab7a7f0dd2f2a216cc3094612f))
* force-run debounced ops on server shutdown (even when unloadImmediately=false) ([dba9984](https://github.com/ueberdosis/hocuspocus/commit/dba99845a52e798884cda7e2c81d16e4dc462e9c))
* npm audit ([ba727ea](https://github.com/ueberdosis/hocuspocus/commit/ba727ea8a2a60c961d683116393291b43be3051d))
* onLoadDocument now accepts a yjs update (Uint8Array or Buffer) or a Y.Doc. fixes [#795](https://github.com/ueberdosis/hocuspocus/issues/795), [#271](https://github.com/ueberdosis/hocuspocus/issues/271) ([667e145](https://github.com/ueberdosis/hocuspocus/commit/667e14535d2da3986ecc731b18c976b3662552aa))
* optimize memory usage by creating message uint8arrays once, not per connection ([#1051](https://github.com/ueberdosis/hocuspocus/issues/1051)) ([ad398a8](https://github.com/ueberdosis/hocuspocus/commit/ad398a8304908068df8e11c87edf9962f416751a))
* reset auth state on failed auth, so a new auth message can run auth hooks again. fixes [#944](https://github.com/ueberdosis/hocuspocus/issues/944) ([#1065](https://github.com/ueberdosis/hocuspocus/issues/1065)) ([81ce838](https://github.com/ueberdosis/hocuspocus/commit/81ce8382a80509bad7d8c6581ff87e9d91b26179))
* trigger storeDocumentHooks on any change to the doc (except if incoming via redis). Before, it was easy to accidentally prevent changes from being saved by forgetting to include an origin in the Yjs update ([81975e7](https://github.com/ueberdosis/hocuspocus/commit/81975e7a38b4b594024863278e61ce5ecf318121))
* upgrade deps ([f3fc252](https://github.com/ueberdosis/hocuspocus/commit/f3fc252c3978df3229813f370d80ff3f2f0759d0))


### Features

* add generic `Context` support across server classes and hooks ([#1057](https://github.com/ueberdosis/hocuspocus/issues/1057)) ([67741a0](https://github.com/ueberdosis/hocuspocus/commit/67741a0661004f1d222795bb99e68d27a5a701aa))
* better type safety for yjs origin. Improve type safety and allow any yjs operation to skip store document hooks. ([5f480cd](https://github.com/ueberdosis/hocuspocus/commit/5f480cd07de378704a8b13780460e43ab7917655))
* cross-ws (bun, deno, cloudflare, node uwebsocket) ([#1056](https://github.com/ueberdosis/hocuspocus/issues/1056)) ([2666542](https://github.com/ueberdosis/hocuspocus/commit/2666542aafafb6b055c6ac7b22ba50a6f28d4e9a))
* make the server aware of the provider version, so future protocol changes are easier to make backward-compatible. ([2b47dc2](https://github.com/ueberdosis/hocuspocus/commit/2b47dc2ede1bf15ff90f1048352f103cea57f300))
* migrate from sqlite3 to better-sqlite3, as sqlite3 is now unmaintained. ([a247146](https://github.com/ueberdosis/hocuspocus/commit/a24714624c6effdb521e84352f0623d24be5d3f0))
* migrate to pnpm ([#1061](https://github.com/ueberdosis/hocuspocus/issues/1061)) ([dcaab57](https://github.com/ueberdosis/hocuspocus/commit/dcaab571bad694e48efd41bbb1d675855a7e2055))
* pass context when using DirectConnection. Do not run storeDocumentHooks on any transact, just on disconnect ([ffa32b7](https://github.com/ueberdosis/hocuspocus/commit/ffa32b7a96a15d953b031df1005df6cfe7624d51))
* process update message in the order that they are received ([#1058](https://github.com/ueberdosis/hocuspocus/issues/1058)) ([b6162ac](https://github.com/ueberdosis/hocuspocus/commit/b6162ac9154d0e56bca748917e4ebe1e3fb071cf))
* session awareness ([#1071](https://github.com/ueberdosis/hocuspocus/issues/1071)) ([00dd3eb](https://github.com/ueberdosis/hocuspocus/commit/00dd3ebf856c79443f7bf7e6ea8e7f42015bb3d4))
* upgrade ava ([#1075](https://github.com/ueberdosis/hocuspocus/issues/1075)) ([9a23823](https://github.com/ueberdosis/hocuspocus/commit/9a23823c5100b2e87d23a5cbeeafde45b847a970))





# [4.0.0-rc.5](https://github.com/ueberdosis/hocuspocus/compare/v4.0.0-rc.4...v4.0.0-rc.5) (2026-03-16)

**Note:** Version bump only for package hocuspocus





# [4.0.0-rc.4](https://github.com/ueberdosis/hocuspocus/compare/v4.0.0-rc.3...v4.0.0-rc.4) (2026-03-16)

**Note:** Version bump only for package hocuspocus





# [4.0.0-rc.3](https://github.com/ueberdosis/hocuspocus/compare/v4.0.0-rc.2...v4.0.0-rc.3) (2026-03-16)

**Note:** Version bump only for package hocuspocus





# [4.0.0-rc.2](https://github.com/ueberdosis/hocuspocus/compare/v4.0.0-rc.1...v4.0.0-rc.2) (2026-03-16)

**Note:** Version bump only for package hocuspocus





# [4.0.0-rc.1](https://github.com/ueberdosis/hocuspocus/compare/v4.0.0-rc.0...v4.0.0-rc.1) (2026-03-16)


### Bug Fixes

* adds @aws-sdk/client-s3 to devDependencies to fix possible test issues with pnpm ([d36773c](https://github.com/ueberdosis/hocuspocus/commit/d36773cc62d385c32e16e46b4b9a18079eed3e0e))
* adds override for vulnerable packages (mostly xml DDoS) ([de075ff](https://github.com/ueberdosis/hocuspocus/commit/de075ffd9a6958782d2ae8ea64286be2168b71dd))
* force-run debounced ops on server shutdown (even when unloadImmediately=false) ([dba9984](https://github.com/ueberdosis/hocuspocus/commit/dba99845a52e798884cda7e2c81d16e4dc462e9c))
* upgrade deps ([f3fc252](https://github.com/ueberdosis/hocuspocus/commit/f3fc252c3978df3229813f370d80ff3f2f0759d0))


### Features

* make the server aware of the provider version, so future protocol changes are easier to make backward-compatible. ([2b47dc2](https://github.com/ueberdosis/hocuspocus/commit/2b47dc2ede1bf15ff90f1048352f103cea57f300))
* session awareness ([#1071](https://github.com/ueberdosis/hocuspocus/issues/1071)) ([00dd3eb](https://github.com/ueberdosis/hocuspocus/commit/00dd3ebf856c79443f7bf7e6ea8e7f42015bb3d4))
* upgrade ava ([#1075](https://github.com/ueberdosis/hocuspocus/issues/1075)) ([9a23823](https://github.com/ueberdosis/hocuspocus/commit/9a23823c5100b2e87d23a5cbeeafde45b847a970))





# [4.0.0-rc.0](https://github.com/ueberdosis/hocuspocus/compare/v3.4.4...v4.0.0-rc.0) (2026-02-18)


### Bug Fixes

* check code is type number ([#1062](https://github.com/ueberdosis/hocuspocus/issues/1062)) ([6dfa610](https://github.com/ueberdosis/hocuspocus/commit/6dfa610b35fa1aab7a7f0dd2f2a216cc3094612f))
* npm audit ([ba727ea](https://github.com/ueberdosis/hocuspocus/commit/ba727ea8a2a60c961d683116393291b43be3051d))
* onLoadDocument now accepts a yjs update (Uint8Array or Buffer) or a Y.Doc. fixes [#795](https://github.com/ueberdosis/hocuspocus/issues/795), [#271](https://github.com/ueberdosis/hocuspocus/issues/271) ([667e145](https://github.com/ueberdosis/hocuspocus/commit/667e14535d2da3986ecc731b18c976b3662552aa))
* optimize memory usage by creating message uint8arrays once, not per connection ([#1051](https://github.com/ueberdosis/hocuspocus/issues/1051)) ([ad398a8](https://github.com/ueberdosis/hocuspocus/commit/ad398a8304908068df8e11c87edf9962f416751a))
* reset auth state on failed auth, so a new auth message can run auth hooks again. fixes [#944](https://github.com/ueberdosis/hocuspocus/issues/944) ([#1065](https://github.com/ueberdosis/hocuspocus/issues/1065)) ([81ce838](https://github.com/ueberdosis/hocuspocus/commit/81ce8382a80509bad7d8c6581ff87e9d91b26179))
* trigger storeDocumentHooks on any change to the doc (except if incoming via redis). Before, it was easy to accidentally prevent changes from being saved by forgetting to include an origin in the Yjs update ([81975e7](https://github.com/ueberdosis/hocuspocus/commit/81975e7a38b4b594024863278e61ce5ecf318121))


### Features

* add generic `Context` support across server classes and hooks ([#1057](https://github.com/ueberdosis/hocuspocus/issues/1057)) ([67741a0](https://github.com/ueberdosis/hocuspocus/commit/67741a0661004f1d222795bb99e68d27a5a701aa))
* better type safety for yjs origin. Improve type safety and allow any yjs operation to skip store document hooks. ([5f480cd](https://github.com/ueberdosis/hocuspocus/commit/5f480cd07de378704a8b13780460e43ab7917655))
* cross-ws (bun, deno, cloudflare, node uwebsocket) ([#1056](https://github.com/ueberdosis/hocuspocus/issues/1056)) ([2666542](https://github.com/ueberdosis/hocuspocus/commit/2666542aafafb6b055c6ac7b22ba50a6f28d4e9a))
* migrate from sqlite3 to better-sqlite3, as sqlite3 is now unmaintained. ([a247146](https://github.com/ueberdosis/hocuspocus/commit/a24714624c6effdb521e84352f0623d24be5d3f0))
* migrate to pnpm ([#1061](https://github.com/ueberdosis/hocuspocus/issues/1061)) ([dcaab57](https://github.com/ueberdosis/hocuspocus/commit/dcaab571bad694e48efd41bbb1d675855a7e2055))
* pass context when using DirectConnection. Do not run storeDocumentHooks on any transact, just on disconnect ([ffa32b7](https://github.com/ueberdosis/hocuspocus/commit/ffa32b7a96a15d953b031df1005df6cfe7624d51))
* process update message in the order that they are received ([#1058](https://github.com/ueberdosis/hocuspocus/issues/1058)) ([b6162ac](https://github.com/ueberdosis/hocuspocus/commit/b6162ac9154d0e56bca748917e4ebe1e3fb071cf))





## [3.4.6-rc.2](https://github.com/ueberdosis/hocuspocus/compare/v3.4.6-rc.1...v3.4.6-rc.2) (2026-02-03)


### Bug Fixes

* dev setup (use local packages instead of the released ones) ([0137da0](https://github.com/ueberdosis/hocuspocus/commit/0137da0a32d45002f37ed933f886e0fc737997bc))
* dont release demos ([148e12f](https://github.com/ueberdosis/hocuspocus/commit/148e12f6fdbd4982076b726afdc8d6c77edfb9a0))





## [3.4.6-rc.1](https://github.com/ueberdosis/hocuspocus/compare/v3.4.6-rc.0...v3.4.6-rc.1) (2026-02-03)

**Note:** Version bump only for package hocuspocus





## [3.4.6-rc.0](https://github.com/ueberdosis/hocuspocus/compare/v3.4.5-rc.0...v3.4.6-rc.0) (2026-02-03)


### Bug Fixes

* dont include all types in all packages ([4dade25](https://github.com/ueberdosis/hocuspocus/commit/4dade250371c641a23c8df1fd2814d56c00d8b59))





## [3.4.5-rc.0](https://github.com/ueberdosis/hocuspocus/compare/v3.4.4...v3.4.5-rc.0) (2026-02-03)

**Note:** Version bump only for package hocuspocus





## [3.4.4](https://github.com/ueberdosis/hocuspocus/compare/v3.4.3...v3.4.4) (2026-01-25)


### Bug Fixes

* fixes [#1041](https://github.com/ueberdosis/hocuspocus/issues/1041): websocket URL ending with / wont work ([#1046](https://github.com/ueberdosis/hocuspocus/issues/1046)) ([0df9b09](https://github.com/ueberdosis/hocuspocus/commit/0df9b095d47e7953a9dff090942e937894d8f7fc))
* fixes hono types in playground ([#1045](https://github.com/ueberdosis/hocuspocus/issues/1045)) ([163fbed](https://github.com/ueberdosis/hocuspocus/commit/163fbed167222eac8e89095cca09074bb7ddf6e2))
* fixes provider.forwardClose type error ([5438500](https://github.com/ueberdosis/hocuspocus/commit/543850064ba1cb18c13cb4211cec76a3ad05ddb4))
* fixes typings for onTokenSync ([b2ac132](https://github.com/ueberdosis/hocuspocus/commit/b2ac13250b2ddc6bb41ce456b56bac8db2a6e0d5))
* strict types for authorizedScope ([#1029](https://github.com/ueberdosis/hocuspocus/issues/1029)) ([44e1b5d](https://github.com/ueberdosis/hocuspocus/commit/44e1b5d19f632bf646b654efd2c2ba70587adf62))





## [3.4.3](https://github.com/ueberdosis/hocuspocus/compare/v3.4.2...v3.4.3) (2025-12-15)

**Note:** Version bump only for package hocuspocus





## [3.4.2](https://github.com/ueberdosis/hocuspocus/compare/v3.4.1...v3.4.2) (2025-12-15)


### Bug Fixes

* fixes memory leak under high load, replace nextTick by setTimeout ([1f0b5a4](https://github.com/ueberdosis/hocuspocus/commit/1f0b5a4f9084c0b6e01ddd19ec831d2e2664fc23))





## [3.4.1](https://github.com/ueberdosis/hocuspocus/compare/v3.4.0...v3.4.1) (2025-12-09)


### Bug Fixes

* on awareness craah prevention and memory leak onStoreDocument ([#1032](https://github.com/ueberdosis/hocuspocus/issues/1032)) ([67957ae](https://github.com/ueberdosis/hocuspocus/commit/67957ae4d114c07b8b63cf2900a7ae07f1300f72)), closes [#1](https://github.com/ueberdosis/hocuspocus/issues/1) [#3](https://github.com/ueberdosis/hocuspocus/issues/3) [#1027](https://github.com/ueberdosis/hocuspocus/issues/1027)





# [3.4.0](https://github.com/ueberdosis/hocuspocus/compare/v3.3.2...v3.4.0) (2025-10-24)


### Bug Fixes

* fixes timing issues with debouncer: new debounced functions may start before the previous had finished ([708bfdb](https://github.com/ueberdosis/hocuspocus/commit/708bfdb0197833d5d6371b4f2c930fe815a66d15))
* make beforeSync not async, as this may break message processing order (see https://github.com/yjs/yjs/issues/591) ([abeb298](https://github.com/ueberdosis/hocuspocus/commit/abeb2985d522539d30ea96217417a300569f77fd))
* make beforeSync not async, as this may break message processing order (see issue 591 of yjs) ([1d11bea](https://github.com/ueberdosis/hocuspocus/commit/1d11bea8f78572a4138442ee063b6fa02890248d))
* make handleUpdate sync to avoid timing issues ([9a6485b](https://github.com/ueberdosis/hocuspocus/commit/9a6485b9c0ee2f193e9ba68b39a8c93196a796bf))


### Features

* adds Document.lastChangeTime, which is set to Date.now() whenever a change on the documment has been detected ([9092efd](https://github.com/ueberdosis/hocuspocus/commit/9092efd604f20e1ec5228a93dd8b1ee9b48d5e98))





## [3.3.2](https://github.com/ueberdosis/hocuspocus/compare/v3.3.1...v3.3.2) (2025-10-23)


### Reverts

* Revert "fix: temporarily removes beforeSync callback (#919, partially reverts a6a7bcd0768378908ffb5d32096183280115631b). Making applySync async causes timing issues that leads to issues when using PermanentUserData. This can be reproduced by using the playground server with sqlite and a sleep(1000). Additionally, use Y.PermanentUserData, or try to read data from the ydoc in the onSynced event." ([e33dbe2](https://github.com/ueberdosis/hocuspocus/commit/e33dbe22d6ec98279699e11ef6d5bb224299e2d3)), closes [#919](https://github.com/ueberdosis/hocuspocus/issues/919)





## [3.3.1](https://github.com/ueberdosis/hocuspocus/compare/v3.3.0...v3.3.1) (2025-10-22)


### Bug Fixes

* temporarily removes beforeSync callback ([#919](https://github.com/ueberdosis/hocuspocus/issues/919), partially reverts a6a7bcd0768378908ffb5d32096183280115631b). Making applySync async causes timing issues that leads to issues when using PermanentUserData. This can be reproduced by using the playground server with sqlite and a sleep(1000). Additionally, use Y.PermanentUserData, or try to read data from the ydoc in the onSynced event. ([7192664](https://github.com/ueberdosis/hocuspocus/commit/719266443e13e0dab3f69cd8e10b29da547ceab1))





# [3.3.0](https://github.com/ueberdosis/hocuspocus/compare/v3.2.6...v3.3.0) (2025-10-22)


### Bug Fixes

* fixes timing issues when multiple users leave the same document together ([70e5955](https://github.com/ueberdosis/hocuspocus/commit/70e59553e95acbeaf170e0e5a13ea14cfd4ff152))


### Features

* add onTokenSync hook for auth token re-sync ([#1001](https://github.com/ueberdosis/hocuspocus/issues/1001)) ([ee252fb](https://github.com/ueberdosis/hocuspocus/commit/ee252fb99ea6faf80cc71d2e1ce51726e698b76b))





## [3.2.6](https://github.com/ueberdosis/hocuspocus/compare/v3.2.5...v3.2.6) (2025-10-17)


### Bug Fixes

* bind onUpdate before afterLoadDocument, as changes wont be saved otherwise ([bf8a6f9](https://github.com/ueberdosis/hocuspocus/commit/bf8a6f9b2902a81664bbbba8e8a34f7112570d2a))


### Features

* rewrite of redis unloading logic to utilize before/after-unloadDocument ([#1007](https://github.com/ueberdosis/hocuspocus/issues/1007)) ([8f86caf](https://github.com/ueberdosis/hocuspocus/commit/8f86caff4e74601ecc98fff293fc58584af27176))





## [3.2.5](https://github.com/ueberdosis/hocuspocus/compare/v3.2.4...v3.2.5) (2025-10-07)


### Bug Fixes

* delay adding document to instance until connection is about to be established ([#972](https://github.com/ueberdosis/hocuspocus/issues/972)) ([1e2917a](https://github.com/ueberdosis/hocuspocus/commit/1e2917aacb342c035645bb3c01af4910d699eaad))
* emit status event when status is updated to connected in onOpen, fixes [#1004](https://github.com/ueberdosis/hocuspocus/issues/1004) ([14829c1](https://github.com/ueberdosis/hocuspocus/commit/14829c1ee429359b3648c3021942fd581aa52f4d))
* **extension-redis:** avoid hard crashes of expected errors when acquiring a lock ([#983](https://github.com/ueberdosis/hocuspocus/issues/983)) ([38e58a4](https://github.com/ueberdosis/hocuspocus/commit/38e58a4d099cf0f5fba0f51cbd7be169de94b0bd))
* set max listeners to infinity to avoid warnings when using multiplexing ([21412aa](https://github.com/ueberdosis/hocuspocus/commit/21412aa3f4bc861fa4ece46c2e57d5a0a48be8af))


### Features

* remove uuid dependency and replace usages by crypto.randomUUID ([#1005](https://github.com/ueberdosis/hocuspocus/issues/1005)) ([393189f](https://github.com/ueberdosis/hocuspocus/commit/393189fe448c68cbd741642866be4b4b23546f17))





## [3.2.4](https://github.com/ueberdosis/hocuspocus/compare/v3.2.3...v3.2.4) (2025-09-30)

**Note:** Version bump only for package hocuspocus





## [3.2.3](https://github.com/ueberdosis/hocuspocus/compare/v3.2.2...v3.2.3) (2025-08-06)


### Bug Fixes

* fixes playground plug and play confg ([f9dff84](https://github.com/ueberdosis/hocuspocus/commit/f9dff843e5132fd858ce410e1774089e6b4c9692))
* unload document in catch block of storeDocumentHooks ([#955](https://github.com/ueberdosis/hocuspocus/issues/955)) ([1a3b5b8](https://github.com/ueberdosis/hocuspocus/commit/1a3b5b8b2057e11ea16068f17efadd5c93437276))


### Features

* adds configuration option autoConnect (default=true) which allows creating the provider without triggering a connection attempt (fixes [#938](https://github.com/ueberdosis/hocuspocus/issues/938)) ([adc315f](https://github.com/ueberdosis/hocuspocus/commit/adc315f0633f6fdad310384b5217fbe25e29108a))
* adds more error logging when a connection is closed due to an exception ([1c4090c](https://github.com/ueberdosis/hocuspocus/commit/1c4090cc464d724e74143296b6e05bde87f5f5bf))





## [3.2.2](https://github.com/ueberdosis/hocuspocus/compare/v3.2.1...v3.2.2) (2025-07-28)


### Bug Fixes

* **extension-redis:** redlock release race condition ([#958](https://github.com/ueberdosis/hocuspocus/issues/958)) ([5666a65](https://github.com/ueberdosis/hocuspocus/commit/5666a656f9bd2419fb8565c99a812698d1ff9dcf))





## [3.2.1](https://github.com/ueberdosis/hocuspocus/compare/v3.2.0...v3.2.1) (2025-07-20)


### Bug Fixes

* add catch on message receiver when handling message ([#967](https://github.com/ueberdosis/hocuspocus/issues/967)) ([f9ceb26](https://github.com/ueberdosis/hocuspocus/commit/f9ceb2626674d173037be8f8bf25179719ddf977))
* correct database link in redis.md ([#968](https://github.com/ueberdosis/hocuspocus/issues/968)) ([ec47b50](https://github.com/ueberdosis/hocuspocus/commit/ec47b505e8b5367ff59f7faa8588102ac4e4e58a))
* **extension-redis:** unsubscribe from pubsub ([#945](https://github.com/ueberdosis/hocuspocus/issues/945)) ([0812d48](https://github.com/ueberdosis/hocuspocus/commit/0812d4810c80ae6118c9376cced1d03c8f1f95dc))
* race condition when multiple providers connect to the same socket ; fixes [#964](https://github.com/ueberdosis/hocuspocus/issues/964) ([#966](https://github.com/ueberdosis/hocuspocus/issues/966)) ([4868bae](https://github.com/ueberdosis/hocuspocus/commit/4868bae54f7a82c5b0601edc325d42fd1f9420fd))





# [3.2.0](https://github.com/ueberdosis/hocuspocus/compare/v3.1.12...v3.2.0) (2025-07-12)


### Features

* adds hono example to backend playground ([bb2d390](https://github.com/ueberdosis/hocuspocus/commit/bb2d3902fc406e2964f422eda52b4fcc035f734e))
* playground ([ea54455](https://github.com/ueberdosis/hocuspocus/commit/ea544550b4b76f519a547008e3b77b76388996f2))





## [3.1.12](https://github.com/ueberdosis/hocuspocus/compare/v3.1.11...v3.1.12) (2025-07-09)

**Note:** Version bump only for package hocuspocus





## [3.1.11](https://github.com/ueberdosis/hocuspocus/compare/v3.1.9...v3.1.11) (2025-07-08)


### Features

* HocuspocusProviderWebsocket: adds handleTimeout callback that is called when the connection doesnt establish within the given timeout ([509e31b](https://github.com/ueberdosis/hocuspocus/commit/509e31bdcc23b625f8245c8c2d2ea320729dd8e7))





## [3.1.10](https://github.com/ueberdosis/hocuspocus/compare/v3.1.9...v3.1.10) (2025-07-08)

**Note:** Version bump only for package hocuspocus





## [3.1.9](https://github.com/ueberdosis/hocuspocus/compare/v3.1.8...v3.1.9) (2025-07-01)

**Note:** Version bump only for package hocuspocus





## [3.1.8](https://github.com/ueberdosis/hocuspocus/compare/v3.1.7...v3.1.8) (2025-07-01)


### Features

* adds `document` to `beforeUnloadDocumentPayload` ([f7d1e64](https://github.com/ueberdosis/hocuspocus/commit/f7d1e646342746b9228fe1a8df8a80ee35e2aea5))
* beforeUnloadDocument: allow passing in Hocuspocus constructor ; allow preventing unload by throwing an error in beforeUnloadDocument ([63b298e](https://github.com/ueberdosis/hocuspocus/commit/63b298eddf23b8f472a066dc8274b22d790176ea))





## [3.1.7](https://github.com/ueberdosis/hocuspocus/compare/v3.1.6...v3.1.7) (2025-06-22)

**Note:** Version bump only for package hocuspocus





## [3.1.6](https://github.com/ueberdosis/hocuspocus/compare/v3.1.5...v3.1.6) (2025-06-20)

**Note:** Version bump only for package hocuspocus





## [3.1.5](https://github.com/ueberdosis/hocuspocus/compare/v3.1.4...v3.1.5) (2025-06-19)

**Note:** Version bump only for package hocuspocus





## [3.1.4](https://github.com/ueberdosis/hocuspocus/compare/v3.1.3...v3.1.4) (2025-06-17)


### Bug Fixes

* playground: Cannot update a component (`CollaborationStatus`) while rendering a different component (`CollaborativeEditor`) ([9c6b87d](https://github.com/ueberdosis/hocuspocus/commit/9c6b87d882d2a1c00dca55cac1d71de2221a3a6d))
* playground: destroy instead of detach ([c8b60f8](https://github.com/ueberdosis/hocuspocus/commit/c8b60f84ea7b7df0d04a9aad71e92e8bba2c747c))
* playground: port 1234 ([62e45d4](https://github.com/ueberdosis/hocuspocus/commit/62e45d40fd7e044daa6b0eee0b96b0786d2c5a6b))
* playground: update styling of collaboration caret ([4a2506b](https://github.com/ueberdosis/hocuspocus/commit/4a2506ba0fe399280b7cd6cba31602c0660e7a36))


### Features

* playground: adds two editors for nicer testing ([b2332f2](https://github.com/ueberdosis/hocuspocus/commit/b2332f21c5369a6e980e19c1ef7842e8cf32b878))





## [3.1.3](https://github.com/ueberdosis/hocuspocus/compare/v3.1.2...v3.1.3) (2025-06-06)

**Note:** Version bump only for package hocuspocus





## [3.1.2](https://github.com/ueberdosis/hocuspocus/compare/v3.1.1...v3.1.2) (2025-06-05)


### Bug Fixes

* fixes koa example in playground ([1a73d14](https://github.com/ueberdosis/hocuspocus/commit/1a73d14221a006f38d07063d7001ae8f1e14deaf))





## [3.1.1](https://github.com/ueberdosis/hocuspocus/compare/v3.1.1-rc.1...v3.1.1) (2025-05-10)

**Note:** Version bump only for package hocuspocus





## [3.1.1-rc.1](https://github.com/ueberdosis/hocuspocus/compare/v3.1.1-rc.0...v3.1.1-rc.1) (2025-05-08)


### Bug Fixes

* fixes express/koa backend demo, fixes [#939](https://github.com/ueberdosis/hocuspocus/issues/939) ([ddec715](https://github.com/ueberdosis/hocuspocus/commit/ddec7153e7d40725d6551d7dfbc61aac1b2b042e))





## [3.1.1-rc.0](https://github.com/ueberdosis/hocuspocus/compare/v3.1.0...v3.1.1-rc.0) (2025-04-30)

**Note:** Version bump only for package hocuspocus





# [3.1.0](https://github.com/ueberdosis/hocuspocus/compare/v3.1.0-rc.0...v3.1.0) (2025-04-29)

**Note:** Version bump only for package hocuspocus





# [3.1.0-rc.0](https://github.com/ueberdosis/hocuspocus/compare/v3.0.8-rc.0...v3.1.0-rc.0) (2025-04-28)

**Note:** Version bump only for package hocuspocus





## [3.0.8-rc.0](https://github.com/ueberdosis/hocuspocus/compare/v3.0.7-rc.0...v3.0.8-rc.0) (2025-04-09)

**Note:** Version bump only for package hocuspocus





## [3.0.7-rc.0](https://github.com/ueberdosis/hocuspocus/compare/v3.0.6-rc.0...v3.0.7-rc.0) (2025-04-09)

**Note:** Version bump only for package hocuspocus





## [3.0.6-rc.0](https://github.com/ueberdosis/hocuspocus/compare/v3.0.5-rc.0...v3.0.6-rc.0) (2025-03-28)

**Note:** Version bump only for package hocuspocus





## [3.0.5-rc.0](https://github.com/ueberdosis/hocuspocus/compare/v3.0.4-rc.0...v3.0.5-rc.0) (2025-03-28)


### Features

* add beforeSync hook ([#919](https://github.com/ueberdosis/hocuspocus/issues/919)) ([a6a7bcd](https://github.com/ueberdosis/hocuspocus/commit/a6a7bcd0768378908ffb5d32096183280115631b))





## [3.0.4-rc.0](https://github.com/ueberdosis/hocuspocus/compare/v3.0.3-rc.0...v3.0.4-rc.0) (2025-03-20)

**Note:** Version bump only for package hocuspocus





## [3.0.3-rc.0](https://github.com/ueberdosis/hocuspocus/compare/v2.15.2...v3.0.3-rc.0) (2025-03-20)


### Bug Fixes

* Memory leak in Direct Connection ([#895](https://github.com/ueberdosis/hocuspocus/issues/895)) ([70ab0e2](https://github.com/ueberdosis/hocuspocus/commit/70ab0e20e645e2ddd358847569b7e670622bbcc9)), closes [#2](https://github.com/ueberdosis/hocuspocus/issues/2)
* **server:** fast ws disconnect handling during conn setup ([#900](https://github.com/ueberdosis/hocuspocus/issues/900)) ([6817b53](https://github.com/ueberdosis/hocuspocus/commit/6817b535f63309c5ffbe59e3818c1ceb4749d0a7))





## [3.0.2-rc.0](https://github.com/ueberdosis/hocuspocus/compare/v2.15.2...v3.0.2-rc.0) (2025-03-13)


### Bug Fixes

* Memory leak in Direct Connection ([#895](https://github.com/ueberdosis/hocuspocus/issues/895)) ([70ab0e2](https://github.com/ueberdosis/hocuspocus/commit/70ab0e20e645e2ddd358847569b7e670622bbcc9)), closes [#2](https://github.com/ueberdosis/hocuspocus/issues/2)
* **server:** fast ws disconnect handling during conn setup ([#900](https://github.com/ueberdosis/hocuspocus/issues/900)) ([6817b53](https://github.com/ueberdosis/hocuspocus/commit/6817b535f63309c5ffbe59e3818c1ceb4749d0a7))





## [3.0.1-rc.0](https://github.com/ueberdosis/hocuspocus/compare/v2.15.2...v3.0.1-rc.0) (2025-03-13)


### Bug Fixes

* Memory leak in Direct Connection ([#895](https://github.com/ueberdosis/hocuspocus/issues/895)) ([70ab0e2](https://github.com/ueberdosis/hocuspocus/commit/70ab0e20e645e2ddd358847569b7e670622bbcc9)), closes [#2](https://github.com/ueberdosis/hocuspocus/issues/2)
* **server:** fast ws disconnect handling during conn setup ([#900](https://github.com/ueberdosis/hocuspocus/issues/900)) ([6817b53](https://github.com/ueberdosis/hocuspocus/commit/6817b535f63309c5ffbe59e3818c1ceb4749d0a7))





# [3.0.0](https://github.com/ueberdosis/hocuspocus/compare/v2.15.2...v3.0.0) (2025-03-13)


### Bug Fixes

* Memory leak in Direct Connection ([#895](https://github.com/ueberdosis/hocuspocus/issues/895)) ([70ab0e2](https://github.com/ueberdosis/hocuspocus/commit/70ab0e20e645e2ddd358847569b7e670622bbcc9)), closes [#2](https://github.com/ueberdosis/hocuspocus/issues/2)
* **server:** fast ws disconnect handling during conn setup ([#900](https://github.com/ueberdosis/hocuspocus/issues/900)) ([6817b53](https://github.com/ueberdosis/hocuspocus/commit/6817b535f63309c5ffbe59e3818c1ceb4749d0a7))





## [2.15.2](https://github.com/ueberdosis/hocuspocus/compare/v2.15.1...v2.15.2) (2025-02-03)

**Note:** Version bump only for package hocuspocus





## [2.15.1](https://github.com/ueberdosis/hocuspocus/compare/v2.15.1-rc.0...v2.15.1) (2025-01-29)

**Note:** Version bump only for package hocuspocus





## [2.15.1-rc.0](https://github.com/ueberdosis/hocuspocus/compare/v2.15.0...v2.15.1-rc.0) (2025-01-29)


### Bug Fixes

* **comments:** fix error where deletedComments yArray does not exist ([#884](https://github.com/ueberdosis/hocuspocus/issues/884)) ([1e405ef](https://github.com/ueberdosis/hocuspocus/commit/1e405ef6da274c75c035131f7a2bf3eebad0fd4d))
* pass `WebSocket` instead of Connection to `applyAwarenessUpdate` ([#882](https://github.com/ueberdosis/hocuspocus/issues/882)) ([e359652](https://github.com/ueberdosis/hocuspocus/commit/e3596525072261a04f7c9e62888c06ea33f886dd))





# [2.15.0](https://github.com/ueberdosis/hocuspocus/compare/v2.14.0...v2.15.0) (2024-12-10)

**Note:** Version bump only for package hocuspocus





# [2.14.0](https://github.com/ueberdosis/hocuspocus/compare/v2.13.7...v2.14.0) (2024-11-20)


### Bug Fixes

* **provider:** allow deletion of first item ([3fe0b91](https://github.com/ueberdosis/hocuspocus/commit/3fe0b91cd5e13b53c6b2ffa9fdf6af3962c26b0b))
* **provider:** correct event handler binding for document updates and awareness ([e3c616c](https://github.com/ueberdosis/hocuspocus/commit/e3c616c2cd18a717cd3c36a093f4954a7cac39fc))
* **provider:** fix comment sorting ([e706537](https://github.com/ueberdosis/hocuspocus/commit/e7065378846260ed4ec59c3528a509b8239162c3))





## [2.13.7](https://github.com/ueberdosis/hocuspocus/compare/v2.13.6...v2.13.7) (2024-10-08)

**Note:** Version bump only for package hocuspocus





## [2.13.6](https://github.com/ueberdosis/hocuspocus/compare/v2.13.5...v2.13.6) (2024-09-19)

**Note:** Version bump only for package hocuspocus





## [2.13.5](https://github.com/ueberdosis/hocuspocus/compare/v2.13.5-rc.0...v2.13.5) (2024-07-02)

**Note:** Version bump only for package hocuspocus





## [2.13.5-rc.0](https://github.com/ueberdosis/hocuspocus/compare/v2.13.4-rc.0...v2.13.5-rc.0) (2024-07-01)

**Note:** Version bump only for package hocuspocus





## [2.13.4-rc.0](https://github.com/ueberdosis/hocuspocus/compare/v2.13.2...v2.13.4-rc.0) (2024-07-01)

**Note:** Version bump only for package hocuspocus





## [2.13.3-rc.0](https://github.com/ueberdosis/hocuspocus/compare/v2.13.2...v2.13.3-rc.0) (2024-07-01)

**Note:** Version bump only for package hocuspocus





## [2.13.2](https://github.com/ueberdosis/hocuspocus/compare/v2.13.1...v2.13.2) (2024-06-14)

**Note:** Version bump only for package hocuspocus





## [2.13.1](https://github.com/ueberdosis/hocuspocus/compare/v2.13.0...v2.13.1) (2024-06-06)

**Note:** Version bump only for package hocuspocus





# [2.13.0](https://github.com/ueberdosis/hocuspocus/compare/v2.12.3...v2.13.0) (2024-05-18)

**Note:** Version bump only for package hocuspocus





## [2.12.3](https://github.com/ueberdosis/hocuspocus/compare/v2.12.2...v2.12.3) (2024-05-16)


### Bug Fixes

* improve global window checks to enable react native support ([#823](https://github.com/ueberdosis/hocuspocus/issues/823)) ([5dd53d5](https://github.com/ueberdosis/hocuspocus/commit/5dd53d554f5e54984a0743d25dfd16224a95a0d0))





## [2.12.2](https://github.com/ueberdosis/hocuspocus/compare/v2.12.2-rc.0...v2.12.2) (2024-04-25)

**Note:** Version bump only for package hocuspocus





## [2.12.2-rc.0](https://github.com/ueberdosis/hocuspocus/compare/v2.12.1-rc.0...v2.12.2-rc.0) (2024-03-29)

**Note:** Version bump only for package hocuspocus





## [2.12.1-rc.0](https://github.com/ueberdosis/hocuspocus/compare/v2.12.0-rc.0...v2.12.1-rc.0) (2024-03-29)


### Reverts

* Revert "websocket: enable following redirects (#806)" (#807) ([930a61c](https://github.com/ueberdosis/hocuspocus/commit/930a61c81e111cda2b692bf1d89b38bfce5d721d)), closes [#806](https://github.com/ueberdosis/hocuspocus/issues/806) [#807](https://github.com/ueberdosis/hocuspocus/issues/807)





# [2.12.0-rc.0](https://github.com/ueberdosis/hocuspocus/compare/v2.11.3...v2.12.0-rc.0) (2024-03-24)

**Note:** Version bump only for package hocuspocus





## [2.11.3](https://github.com/ueberdosis/hocuspocus/compare/v2.11.2...v2.11.3) (2024-03-02)

**Note:** Version bump only for package hocuspocus





## [2.11.2](https://github.com/ueberdosis/hocuspocus/compare/v2.11.1...v2.11.2) (2024-02-16)


### Bug Fixes

* allow resolvedAt to be null on updateThread ([eac0bf9](https://github.com/ueberdosis/hocuspocus/commit/eac0bf994d37b072549fe446557efa0c4b2f1568))





## [2.11.1](https://github.com/ueberdosis/hocuspocus/compare/v2.11.0...v2.11.1) (2024-02-11)

**Note:** Version bump only for package hocuspocus





# [2.11.0](https://github.com/ueberdosis/hocuspocus/compare/v2.10.0...v2.11.0) (2024-02-05)

**Note:** Version bump only for package hocuspocus





# [2.10.0](https://github.com/ueberdosis/hocuspocus/compare/v2.9.2-rc.0...v2.10.0) (2024-01-31)

**Note:** Version bump only for package hocuspocus





## [2.9.2-rc.0](https://github.com/ueberdosis/hocuspocus/compare/v2.9.1-rc.0...v2.9.2-rc.0) (2024-01-22)

**Note:** Version bump only for package hocuspocus





## [2.9.1-rc.0](https://github.com/ueberdosis/hocuspocus/compare/v2.9.0...v2.9.1-rc.0) (2024-01-18)

**Note:** Version bump only for package hocuspocus





# [2.9.0](https://github.com/ueberdosis/hocuspocus/compare/v2.9.0-rc.0...v2.9.0) (2024-01-05)

**Note:** Version bump only for package hocuspocus





# [2.9.0-rc.0](https://github.com/ueberdosis/hocuspocus/compare/v2.8.1...v2.9.0-rc.0) (2024-01-04)

**Note:** Version bump only for package hocuspocus





## [2.8.1](https://github.com/ueberdosis/hocuspocus/compare/v2.8.0...v2.8.1) (2023-11-21)

**Note:** Version bump only for package hocuspocus





# [2.8.0](https://github.com/ueberdosis/hocuspocus/compare/v2.7.1...v2.8.0) (2023-11-15)

**Note:** Version bump only for package hocuspocus





## [2.7.1](https://github.com/ueberdosis/hocuspocus/compare/v2.7.0...v2.7.1) (2023-10-19)

**Note:** Version bump only for package hocuspocus





# [2.7.0](https://github.com/ueberdosis/hocuspocus/compare/v2.6.1...v2.7.0) (2023-10-16)

**Note:** Version bump only for package hocuspocus





## [2.6.1](https://github.com/ueberdosis/hocuspocus/compare/v2.6.0...v2.6.1) (2023-10-05)


### Bug Fixes

* add `documentName` into broadcast message ([#713](https://github.com/ueberdosis/hocuspocus/issues/713)) ([8400928](https://github.com/ueberdosis/hocuspocus/commit/840092861fa2801c62d5c12d5574bfe24e266c3f))





# [2.6.0](https://github.com/ueberdosis/hocuspocus/compare/v2.5.0...v2.6.0) (2023-10-04)

**Note:** Version bump only for package hocuspocus





# [2.5.0](https://github.com/ueberdosis/hocuspocus/compare/v2.5.0-rc.0...v2.5.0) (2023-09-06)

**Note:** Version bump only for package hocuspocus





# [2.5.0-rc.0](https://github.com/ueberdosis/hocuspocus/compare/v2.4.0...v2.5.0-rc.0) (2023-08-24)

**Note:** Version bump only for package hocuspocus





# [2.4.0](https://github.com/ueberdosis/hocuspocus/compare/v2.4.0-rc.1...v2.4.0) (2023-08-17)

**Note:** Version bump only for package hocuspocus





# [2.4.0-rc.1](https://github.com/ueberdosis/hocuspocus/compare/v2.4.0-rc.0...v2.4.0-rc.1) (2023-08-12)

**Note:** Version bump only for package hocuspocus





# [2.4.0-rc.0](https://github.com/ueberdosis/hocuspocus/compare/v2.3.1...v2.4.0-rc.0) (2023-08-12)


### Bug Fixes

* check if ymap is empty ([#666](https://github.com/ueberdosis/hocuspocus/issues/666)) ([4450372](https://github.com/ueberdosis/hocuspocus/commit/4450372e7bff40693d32aa6b6c425dcfdb868ded))





## [2.3.1](https://github.com/ueberdosis/hocuspocus/compare/v2.3.0...v2.3.1) (2023-08-01)

**Note:** Version bump only for package hocuspocus





# [2.3.0](https://github.com/ueberdosis/hocuspocus/compare/v2.2.3...v2.3.0) (2023-07-31)


### Bug Fixes

* hocuspocus provider auto connect and disconnect behavior ([#663](https://github.com/ueberdosis/hocuspocus/issues/663)) ([a035c09](https://github.com/ueberdosis/hocuspocus/commit/a035c09b0da4347b0de7cdbf4cfe7f59a14b76f3))
* remove awareness states on page unload instead of beforeunload ([#658](https://github.com/ueberdosis/hocuspocus/issues/658)) ([e1bd3f1](https://github.com/ueberdosis/hocuspocus/commit/e1bd3f1c9d9486382e1a856faac5118220a39087))





## [2.2.3](https://github.com/ueberdosis/hocuspocus/compare/v2.2.2...v2.2.3) (2023-07-14)

**Note:** Version bump only for package hocuspocus





## [2.2.2](https://github.com/ueberdosis/hocuspocus/compare/v2.2.1...v2.2.2) (2023-07-14)

**Note:** Version bump only for package hocuspocus





## [2.2.1](https://github.com/ueberdosis/hocuspocus/compare/v2.2.0...v2.2.1) (2023-07-04)

**Note:** Version bump only for package hocuspocus





# [2.2.0](https://github.com/ueberdosis/hocuspocus/compare/v2.1.0...v2.2.0) (2023-06-22)


### Bug Fixes

* docs/contributing.md ([#621](https://github.com/ueberdosis/hocuspocus/issues/621)) ([8dbe872](https://github.com/ueberdosis/hocuspocus/commit/8dbe872d2eb6a68361b4257728bf222ad60fa516))





# [2.1.0](https://github.com/ueberdosis/hocuspocus/compare/v2.0.6...v2.1.0) (2023-06-03)


### Bug Fixes

* export typings for recent typescript ([#602](https://github.com/ueberdosis/hocuspocus/issues/602)) ([551d27f](https://github.com/ueberdosis/hocuspocus/commit/551d27fa6de9c746c67bf0f1e3bb56167aebbca5)), closes [/github.com/artalar/reatom/issues/560#issuecomment-1528997739](https://github.com//github.com/artalar/reatom/issues/560/issues/issuecomment-1528997739)





## [2.0.6](https://github.com/ueberdosis/hocuspocus/compare/v2.0.5...v2.0.6) (2023-04-25)

**Note:** Version bump only for package hocuspocus





## [2.0.5](https://github.com/ueberdosis/hocuspocus/compare/v2.0.4...v2.0.5) (2023-04-24)

**Note:** Version bump only for package hocuspocus





## [2.0.4](https://github.com/ueberdosis/hocuspocus/compare/v2.0.3...v2.0.4) (2023-04-23)


### Bug Fixes

* Do not retry connection if data is too large ([#586](https://github.com/ueberdosis/hocuspocus/issues/586)) ([462a87f](https://github.com/ueberdosis/hocuspocus/commit/462a87f08bfdcaece4adb1ef8dca25ae42b3cb36))
* npm scripts for frontend playground ([#578](https://github.com/ueberdosis/hocuspocus/issues/578)) ([b4b61a0](https://github.com/ueberdosis/hocuspocus/commit/b4b61a0fc45524ed690d1b831c2d5ae67c6a5314))





## [2.0.3](https://github.com/ueberdosis/hocuspocus/compare/v2.0.2...v2.0.3) (2023-04-05)

**Note:** Version bump only for package hocuspocus





## [2.0.2](https://github.com/ueberdosis/hocuspocus/compare/v2.0.1...v2.0.2) (2023-04-04)

**Note:** Version bump only for package hocuspocus





## [2.0.1](https://github.com/ueberdosis/hocuspocus/compare/v2.0.0...v2.0.1) (2023-03-30)


### Bug Fixes

* connection.sendStateless error when connections more than one ([#556](https://github.com/ueberdosis/hocuspocus/issues/556)) ([9a9260f](https://github.com/ueberdosis/hocuspocus/commit/9a9260ffd5ee559bdc4f8ba4e7c1b1c12c2944d0))





# [2.0.0](https://github.com/ueberdosis/hocuspocus/compare/v1.1.3...v2.0.0) (2023-03-29)

**Note:** Version bump only for package hocuspocus





# [2.0.0-beta.0](https://github.com/ueberdosis/hocuspocus/compare/v1.1.1...v2.0.0-beta.0) (2023-03-28)

**Note:** Version bump only for package hocuspocus





# [2.0.0-alpha.1](https://github.com/ueberdosis/hocuspocus/compare/v2.0.0-alpha.0...v2.0.0-alpha.1) (2023-03-23)

**Note:** Version bump only for package hocuspocus





# [2.0.0-alpha.0](https://github.com/ueberdosis/hocuspocus/compare/v1.1.0...v2.0.0-alpha.0) (2023-02-28)

**Note:** Version bump only for package hocuspocus





# [1.1.0](https://github.com/ueberdosis/hocuspocus/compare/v1.0.2...v1.1.0) (2023-02-24)

**Note:** Version bump only for package hocuspocus





## [1.0.2](https://github.com/ueberdosis/hocuspocus/compare/v1.0.1...v1.0.2) (2023-02-16)


### Bug Fixes

* make `transformer` compatible with `@tiptap/core@^2.0.0-beta.210` ([#512](https://github.com/ueberdosis/hocuspocus/issues/512)) ([591103f](https://github.com/ueberdosis/hocuspocus/commit/591103fe15d3c3760b7e59e65785a34e1d736c16))





## [1.0.1](https://github.com/ueberdosis/hocuspocus/compare/v1.0.0...v1.0.1) (2023-01-30)

**Note:** Version bump only for package hocuspocus





# [1.0.0](https://github.com/ueberdosis/hocuspocus/compare/v1.0.0-beta.7...v1.0.0) (2023-01-18)

**Note:** Version bump only for package hocuspocus





# [1.0.0-beta.7](https://github.com/ueberdosis/hocuspocus/compare/v1.0.0-beta.6...v1.0.0-beta.7) (2023-01-11)

**Note:** Version bump only for package hocuspocus





# [1.0.0-beta.6](https://github.com/ueberdosis/hocuspocus/compare/v1.0.0-beta.5...v1.0.0-beta.6) (2022-12-03)

**Note:** Version bump only for package hocuspocus





# [1.0.0-beta.5](https://github.com/ueberdosis/hocuspocus/compare/v1.0.0-beta.3...v1.0.0-beta.5) (2022-11-25)


### Bug Fixes

* Crash when websocket receives out of bound characters pre-auth ([#444](https://github.com/ueberdosis/hocuspocus/issues/444)) ([73d8a48](https://github.com/ueberdosis/hocuspocus/commit/73d8a4812a4d9a851c97a52b6d62180a1fa4b56b))





# [1.0.0-beta.4](https://github.com/ueberdosis/hocuspocus/compare/v1.0.0-beta.3...v1.0.0-beta.4) (2022-11-25)


### Bug Fixes

* Crash when websocket receives out of bound characters pre-auth ([#444](https://github.com/ueberdosis/hocuspocus/issues/444)) ([73d8a48](https://github.com/ueberdosis/hocuspocus/commit/73d8a4812a4d9a851c97a52b6d62180a1fa4b56b))





# [1.0.0-beta.3](https://github.com/ueberdosis/hocuspocus/compare/v1.0.0-beta.2...v1.0.0-beta.3) (2022-11-03)

**Note:** Version bump only for package hocuspocus





# [1.0.0-beta.2](https://github.com/ueberdosis/hocuspocus/compare/v1.0.0-beta.1...v1.0.0-beta.2) (2022-09-28)

**Note:** Version bump only for package hocuspocus





# 1.0.0-beta.111 (2022-09-28)


### Bug Fixes

* Account for this.webSocket being null ([#235](https://github.com/ueberdosis/hocuspocus/issues/235)) ([b1476b6](https://github.com/ueberdosis/hocuspocus/commit/b1476b60f0eceb83d70c1ded2b3139e4f865a869))
* demos ([59b73de](https://github.com/ueberdosis/hocuspocus/commit/59b73de474f23b563995264f87a395e65ff73fee))
* Documentation fixes ([#138](https://github.com/ueberdosis/hocuspocus/issues/138)) ([8352196](https://github.com/ueberdosis/hocuspocus/commit/83521960dc47f063eb26a9a3162017da470ead54)), closes [#137](https://github.com/ueberdosis/hocuspocus/issues/137)
* Empty sync message causes error in client MessageReceiver ([#174](https://github.com/ueberdosis/hocuspocus/issues/174)) ([f9dca69](https://github.com/ueberdosis/hocuspocus/commit/f9dca69eb96d1ede37a0709bd3b7735bf1ff57ba))
* fix hook promise chaining ([ee5052d](https://github.com/ueberdosis/hocuspocus/commit/ee5052d236ba0b400880dc7ca1c90cefdd372003))
* fix playground build ([86bd9db](https://github.com/ueberdosis/hocuspocus/commit/86bd9db5f42370926b8b2027d679873b9c662b15))
* frontend demo packages are not installed on fresh clone ([7ead9e2](https://github.com/ueberdosis/hocuspocus/commit/7ead9e22d8e5227d0913f2d95a7578479e520b4c))
* og image domain ([5b78e3f](https://github.com/ueberdosis/hocuspocus/commit/5b78e3fa98bfc40dc109a1239297434a1af143d1))
* Potential onCreateDocument race condition ([#167](https://github.com/ueberdosis/hocuspocus/issues/167)) ([b3e3e4d](https://github.com/ueberdosis/hocuspocus/commit/b3e3e4dea74f9b833ccb0c6a6521f55c001411c1))
* Remote client awareness not immediately available ([37703f6](https://github.com/ueberdosis/hocuspocus/commit/37703f695f6bf3b0508c287294c5d26d2e888c37))
* Remove event listener once unused ([#220](https://github.com/ueberdosis/hocuspocus/issues/220)) ([0422196](https://github.com/ueberdosis/hocuspocus/commit/0422196f8a4e09af530c51419742b137b9ebbc69))
* typescript strings ([0dd5f12](https://github.com/ueberdosis/hocuspocus/commit/0dd5f1292616e426cdb4cc79e83ab8ced0895bfa))
* webhook docs ([f0faac2](https://github.com/ueberdosis/hocuspocus/commit/f0faac268dedabca8b0afa5b485bb02af8b5f399))


### Features

* add connect event to webhook extension ([d907354](https://github.com/ueberdosis/hocuspocus/commit/d907354561ca31130061b6393c240598d67259b1))
* Add connectionsCount and documentsCount methods to server ([8bdbcd8](https://github.com/ueberdosis/hocuspocus/commit/8bdbcd86b1f18462f6636b75a4cbd97ebefdb227))
* add create event to import documents from api ([240a032](https://github.com/ueberdosis/hocuspocus/commit/240a032a8d839144f9662c1ec947958823abfd45))
* add default schema to ProsemirrorTransformer and default extensions to TiptapTransformer, making both parameters in toYdoc optional ([e330ffd](https://github.com/ueberdosis/hocuspocus/commit/e330ffd81f8cbd98c1d57545d3ec9d51807f7db3))
* add disconnect event to webhook extension ([81679dd](https://github.com/ueberdosis/hocuspocus/commit/81679dd7828e96fc6e0a279880379eb16b28d788))
* add read only mode ([7b59d52](https://github.com/ueberdosis/hocuspocus/commit/7b59d522b966b51347db35ac6a4524211e44ae9c))
* add request headers and parameters to onCreateDocument ([47a8b95](https://github.com/ueberdosis/hocuspocus/commit/47a8b95baf8dd22ebd71c56565420179402cdaa4))
* add throttle extension ([b65de2a](https://github.com/ueberdosis/hocuspocus/commit/b65de2aa127c79fcad433d5e7353face7ad82d26))
* add transformations page to the guide ([81e0ddf](https://github.com/ueberdosis/hocuspocus/commit/81e0ddfefbfdf2095e477cca8d1eab7eac576c04))
* extension-redis should watch the ydoc for changes and notify other hocuspocus instances about it (via redis pub/sub) ([bacc535](https://github.com/ueberdosis/hocuspocus/commit/bacc53594550aa771765f8e123c9797a88071a20))
* improve wevhook docs ([3f774c4](https://github.com/ueberdosis/hocuspocus/commit/3f774c4aec6edea4428b6d3b12a24902f1abf383))
* Message Authentication ([#163](https://github.com/ueberdosis/hocuspocus/issues/163)) ([a1e68d5](https://github.com/ueberdosis/hocuspocus/commit/a1e68d5a272742bd17dd92522dfc908277343849))

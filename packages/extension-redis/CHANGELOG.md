# Change Log

All notable changes to this project will be documented in this file.
See [Conventional Commits](https://conventionalcommits.org) for commit guidelines.

## 4.11.0

### Patch Changes

- Updated dependencies [80f17f3]
- Updated dependencies [75cb25f]
  - @hocuspocus/server@4.11.0
  - @hocuspocus/common@4.11.0

# 4.10.0 (2026-12-07)

[Compare changes](https://github.com/ueberdosis/hocuspocus/compare/v4.9.0...v4.10.0)


### Features

* **extension-redis:** add storeDelay to decouple the store wait from disconnectDelay ([#1233](https://github.com/ueberdosis/hocuspocus/issues/1233)) ([48d404e](https://github.com/ueberdosis/hocuspocus/commit/48d404e998577763efba987edb878ad06d3e3c0c)), closes [#1226](https://github.com/ueberdosis/hocuspocus/issues/1226)


### Performance Improvements

* **extension-redis:** skip disconnectDelay when no other instance has the document ([#1197](https://github.com/ueberdosis/hocuspocus/issues/1197)) ([3c8120b](https://github.com/ueberdosis/hocuspocus/commit/3c8120bc8ef1bc18d07a12d6eba33bbce8c223cf))





# [4.9.0](https://github.com/ueberdosis/hocuspocus/compare/v4.8.0...v4.9.0) (2026-11-20)


### Bug Fixes

* **extension-redis:** resync loaded documents after a Redis reconnect ([#1217](https://github.com/ueberdosis/hocuspocus/issues/1217)) ([4c3d930](https://github.com/ueberdosis/hocuspocus/commit/4c3d9303808439ec9133adca7f5a93970beb129f))





# [4.8.0](https://github.com/ueberdosis/hocuspocus/compare/v4.7.1...v4.8.0) (2026-10-28)


### Bug Fixes

* **extension-redis:** publish awareness removals on last connection close ([#1175](https://github.com/ueberdosis/hocuspocus/issues/1175)) ([0750fc5](https://github.com/ueberdosis/hocuspocus/commit/0750fc5673cd5bb579cb1549c6c61eb0fcce307d))
* **extension-redis:** retry reply-channel subscribe after startup failure ([#1177](https://github.com/ueberdosis/hocuspocus/issues/1177)) ([9ae1c6d](https://github.com/ueberdosis/hocuspocus/commit/9ae1c6d31133af58b0b21530d2693cfbfb941f80)), closes [#1170](https://github.com/ueberdosis/hocuspocus/issues/1170)


### Features

* **extension-redis:** store without the lock when lockTimeout is 0 ([#1196](https://github.com/ueberdosis/hocuspocus/issues/1196)) ([0bb78a6](https://github.com/ueberdosis/hocuspocus/commit/0bb78a67271c7fd6295ec4bc42dc4d34555a2a3c))





## [4.7.1](https://github.com/ueberdosis/hocuspocus/compare/v4.7.0...v4.7.1) (2026-10-12)

**Note:** Version bump only for package @hocuspocus/extension-redis





# [4.7.0](https://github.com/ueberdosis/hocuspocus/compare/v4.6.0...v4.7.0) (2026-09-09)


### Bug Fixes

* **extension-redis:** publish sync replies to the requester only ([#1152](https://github.com/ueberdosis/hocuspocus/issues/1152)) ([7fb9086](https://github.com/ueberdosis/hocuspocus/commit/7fb9086597a12a9220826330eb83426e081f7eea)), closes [#1151](https://github.com/ueberdosis/hocuspocus/issues/1151)





# [4.6.0](https://github.com/ueberdosis/hocuspocus/compare/v4.5.0...v4.6.0) (2026-08-10)

**Note:** Version bump only for package @hocuspocus/extension-redis





# [4.5.0](https://github.com/ueberdosis/hocuspocus/compare/v4.4.0...v4.5.0) (2026-08-04)


### Bug Fixes

* update packages via audit --fix ([1dc9ca0](https://github.com/ueberdosis/hocuspocus/commit/1dc9ca0ff35f1033136473d134cee8cb6b336281))





# [4.4.0](https://github.com/ueberdosis/hocuspocus/compare/v4.3.0...v4.4.0) (2026-07-13)


### Features

* add consistent state synchronization across Redis instances ([#1119](https://github.com/ueberdosis/hocuspocus/issues/1119)) ([0051a6c](https://github.com/ueberdosis/hocuspocus/commit/0051a6cb7618290d1f574da7ad61da2be77f839d))





# [4.3.0](https://github.com/ueberdosis/hocuspocus/compare/v4.2.0...v4.3.0) (2026-06-18)

**Note:** Version bump only for package @hocuspocus/extension-redis





# [4.2.0](https://github.com/ueberdosis/hocuspocus/compare/v4.1.2...v4.2.0) (2026-06-12)

**Note:** Version bump only for package @hocuspocus/extension-redis





## [4.1.2](https://github.com/ueberdosis/hocuspocus/compare/v4.1.1...v4.1.2) (2026-06-11)

**Note:** Version bump only for package @hocuspocus/extension-redis





## [4.1.1](https://github.com/ueberdosis/hocuspocus/compare/v4.1.0...v4.1.1) (2026-06-10)

**Note:** Version bump only for package @hocuspocus/extension-redis





# [4.1.0](https://github.com/ueberdosis/hocuspocus/compare/v4.0.0...v4.1.0) (2026-05-20)

**Note:** Version bump only for package @hocuspocus/extension-redis





# [4.0.0](https://github.com/ueberdosis/hocuspocus/compare/v4.0.0-rc.7...v4.0.0) (2026-04-23)

**Note:** Version bump only for package @hocuspocus/extension-redis





# [4.0.0-rc.7](https://github.com/ueberdosis/hocuspocus/compare/v4.0.0-rc.6...v4.0.0-rc.7) (2026-04-22)

**Note:** Version bump only for package @hocuspocus/extension-redis





# [4.0.0-rc.6](https://github.com/ueberdosis/hocuspocus/compare/v4.0.0-rc.5...v4.0.0-rc.6) (2026-04-20)

**Note:** Version bump only for package @hocuspocus/extension-redis





# [4.0.0-rc.5](https://github.com/ueberdosis/hocuspocus/compare/v4.0.0-rc.4...v4.0.0-rc.5) (2026-04-16)


### Features

* adds package readmes ([c7d63f7](https://github.com/ueberdosis/hocuspocus/commit/c7d63f79980de3c34e63b60073f22774bf27ac13))





# [4.0.0-rc.4](https://github.com/ueberdosis/hocuspocus/compare/v4.0.0-rc.3...v4.0.0-rc.4) (2026-04-16)

**Note:** Version bump only for package @hocuspocus/extension-redis





# [4.0.0-rc.3](https://github.com/ueberdosis/hocuspocus/compare/v4.0.0-rc.2...v4.0.0-rc.3) (2026-04-16)


### Bug Fixes

* remove unused packages ([#1090](https://github.com/ueberdosis/hocuspocus/issues/1090)) ([66fb35c](https://github.com/ueberdosis/hocuspocus/commit/66fb35cff71d986d671fe9a8118ce4da87507b44))





# [4.0.0-rc.2](https://github.com/ueberdosis/hocuspocus/compare/v4.0.0-rc.1...v4.0.0-rc.2) (2026-04-08)

**Note:** Version bump only for package @hocuspocus/extension-redis





# [4.0.0-rc.1](https://github.com/ueberdosis/hocuspocus/compare/v4.0.0-rc.0...v4.0.0-rc.1) (2026-03-30)


### Features

* optimize retry logic ([302eb08](https://github.com/ueberdosis/hocuspocus/commit/302eb08d9a2a2b59d44424571fdc70d5790d8fd8))





# [4.0.0-rc.0](https://github.com/ueberdosis/hocuspocus/compare/v3.4.4...v4.0.0-rc.0) (2026-03-16)


### Features

* better type safety for yjs origin. Improve type safety and allow any yjs operation to skip store document hooks. ([5f480cd](https://github.com/ueberdosis/hocuspocus/commit/5f480cd07de378704a8b13780460e43ab7917655))
* cross-ws (bun, deno, cloudflare, node uwebsocket) ([#1056](https://github.com/ueberdosis/hocuspocus/issues/1056)) ([2666542](https://github.com/ueberdosis/hocuspocus/commit/2666542aafafb6b055c6ac7b22ba50a6f28d4e9a))
* migrate to pnpm ([#1061](https://github.com/ueberdosis/hocuspocus/issues/1061)) ([dcaab57](https://github.com/ueberdosis/hocuspocus/commit/dcaab571bad694e48efd41bbb1d675855a7e2055))
* process update message in the order that they are received ([#1058](https://github.com/ueberdosis/hocuspocus/issues/1058)) ([b6162ac](https://github.com/ueberdosis/hocuspocus/commit/b6162ac9154d0e56bca748917e4ebe1e3fb071cf))





# [4.0.0-rc.5](https://github.com/ueberdosis/hocuspocus/compare/v4.0.0-rc.4...v4.0.0-rc.5) (2026-03-16)

**Note:** Version bump only for package @hocuspocus/extension-redis





# [4.0.0-rc.4](https://github.com/ueberdosis/hocuspocus/compare/v4.0.0-rc.3...v4.0.0-rc.4) (2026-03-16)

**Note:** Version bump only for package @hocuspocus/extension-redis





# [4.0.0-rc.3](https://github.com/ueberdosis/hocuspocus/compare/v4.0.0-rc.2...v4.0.0-rc.3) (2026-03-16)

**Note:** Version bump only for package @hocuspocus/extension-redis





# [4.0.0-rc.2](https://github.com/ueberdosis/hocuspocus/compare/v4.0.0-rc.1...v4.0.0-rc.2) (2026-03-16)

**Note:** Version bump only for package @hocuspocus/extension-redis





# [4.0.0-rc.1](https://github.com/ueberdosis/hocuspocus/compare/v4.0.0-rc.0...v4.0.0-rc.1) (2026-03-16)

**Note:** Version bump only for package @hocuspocus/extension-redis





# [4.0.0-rc.0](https://github.com/ueberdosis/hocuspocus/compare/v3.4.4...v4.0.0-rc.0) (2026-02-18)


### Features

* better type safety for yjs origin. Improve type safety and allow any yjs operation to skip store document hooks. ([5f480cd](https://github.com/ueberdosis/hocuspocus/commit/5f480cd07de378704a8b13780460e43ab7917655))
* cross-ws (bun, deno, cloudflare, node uwebsocket) ([#1056](https://github.com/ueberdosis/hocuspocus/issues/1056)) ([2666542](https://github.com/ueberdosis/hocuspocus/commit/2666542aafafb6b055c6ac7b22ba50a6f28d4e9a))
* migrate to pnpm ([#1061](https://github.com/ueberdosis/hocuspocus/issues/1061)) ([dcaab57](https://github.com/ueberdosis/hocuspocus/commit/dcaab571bad694e48efd41bbb1d675855a7e2055))
* process update message in the order that they are received ([#1058](https://github.com/ueberdosis/hocuspocus/issues/1058)) ([b6162ac](https://github.com/ueberdosis/hocuspocus/commit/b6162ac9154d0e56bca748917e4ebe1e3fb071cf))





## [3.4.6-rc.2](https://github.com/ueberdosis/hocuspocus/compare/v3.4.6-rc.1...v3.4.6-rc.2) (2026-02-03)

**Note:** Version bump only for package @hocuspocus/extension-redis





## [3.4.6-rc.1](https://github.com/ueberdosis/hocuspocus/compare/v3.4.6-rc.0...v3.4.6-rc.1) (2026-02-03)

**Note:** Version bump only for package @hocuspocus/extension-redis





## [3.4.6-rc.0](https://github.com/ueberdosis/hocuspocus/compare/v3.4.5-rc.0...v3.4.6-rc.0) (2026-02-03)

**Note:** Version bump only for package @hocuspocus/extension-redis





## [3.4.5-rc.0](https://github.com/ueberdosis/hocuspocus/compare/v3.4.4...v3.4.5-rc.0) (2026-02-03)

**Note:** Version bump only for package @hocuspocus/extension-redis





## [3.4.4](https://github.com/ueberdosis/hocuspocus/compare/v3.4.3...v3.4.4) (2026-01-25)

**Note:** Version bump only for package @hocuspocus/extension-redis





## [3.4.3](https://github.com/ueberdosis/hocuspocus/compare/v3.4.2...v3.4.3) (2025-12-15)

**Note:** Version bump only for package @hocuspocus/extension-redis





## [3.4.2](https://github.com/ueberdosis/hocuspocus/compare/v3.4.1...v3.4.2) (2025-12-15)

**Note:** Version bump only for package @hocuspocus/extension-redis





## [3.4.1](https://github.com/ueberdosis/hocuspocus/compare/v3.4.0...v3.4.1) (2025-12-09)


### Bug Fixes

* on awareness craah prevention and memory leak onStoreDocument ([#1032](https://github.com/ueberdosis/hocuspocus/issues/1032)) ([67957ae](https://github.com/ueberdosis/hocuspocus/commit/67957ae4d114c07b8b63cf2900a7ae07f1300f72)), closes [#1](https://github.com/ueberdosis/hocuspocus/issues/1) [#3](https://github.com/ueberdosis/hocuspocus/issues/3) [#1027](https://github.com/ueberdosis/hocuspocus/issues/1027)





# [3.4.0](https://github.com/ueberdosis/hocuspocus/compare/v3.3.2...v3.4.0) (2025-10-24)

**Note:** Version bump only for package @hocuspocus/extension-redis





## [3.3.2](https://github.com/ueberdosis/hocuspocus/compare/v3.3.1...v3.3.2) (2025-10-23)

**Note:** Version bump only for package @hocuspocus/extension-redis





## [3.3.1](https://github.com/ueberdosis/hocuspocus/compare/v3.3.0...v3.3.1) (2025-10-22)

**Note:** Version bump only for package @hocuspocus/extension-redis





# [3.3.0](https://github.com/ueberdosis/hocuspocus/compare/v3.2.6...v3.3.0) (2025-10-22)

**Note:** Version bump only for package @hocuspocus/extension-redis





## [3.2.6](https://github.com/ueberdosis/hocuspocus/compare/v3.2.5...v3.2.6) (2025-10-17)


### Features

* rewrite of redis unloading logic to utilize before/after-unloadDocument ([#1007](https://github.com/ueberdosis/hocuspocus/issues/1007)) ([8f86caf](https://github.com/ueberdosis/hocuspocus/commit/8f86caff4e74601ecc98fff293fc58584af27176))





## [3.2.5](https://github.com/ueberdosis/hocuspocus/compare/v3.2.4...v3.2.5) (2025-10-07)


### Bug Fixes

* **extension-redis:** avoid hard crashes of expected errors when acquiring a lock ([#983](https://github.com/ueberdosis/hocuspocus/issues/983)) ([38e58a4](https://github.com/ueberdosis/hocuspocus/commit/38e58a4d099cf0f5fba0f51cbd7be169de94b0bd))


### Features

* remove uuid dependency and replace usages by crypto.randomUUID ([#1005](https://github.com/ueberdosis/hocuspocus/issues/1005)) ([393189f](https://github.com/ueberdosis/hocuspocus/commit/393189fe448c68cbd741642866be4b4b23546f17))





## [3.2.4](https://github.com/ueberdosis/hocuspocus/compare/v3.2.3...v3.2.4) (2025-09-30)

**Note:** Version bump only for package @hocuspocus/extension-redis





## [3.2.3](https://github.com/ueberdosis/hocuspocus/compare/v3.2.2...v3.2.3) (2025-08-06)

**Note:** Version bump only for package @hocuspocus/extension-redis





## [3.2.2](https://github.com/ueberdosis/hocuspocus/compare/v3.2.1...v3.2.2) (2025-07-28)


### Bug Fixes

* **extension-redis:** redlock release race condition ([#958](https://github.com/ueberdosis/hocuspocus/issues/958)) ([5666a65](https://github.com/ueberdosis/hocuspocus/commit/5666a656f9bd2419fb8565c99a812698d1ff9dcf))





## [3.2.1](https://github.com/ueberdosis/hocuspocus/compare/v3.2.0...v3.2.1) (2025-07-20)


### Bug Fixes

* **extension-redis:** unsubscribe from pubsub ([#945](https://github.com/ueberdosis/hocuspocus/issues/945)) ([0812d48](https://github.com/ueberdosis/hocuspocus/commit/0812d4810c80ae6118c9376cced1d03c8f1f95dc))





# [3.2.0](https://github.com/ueberdosis/hocuspocus/compare/v3.1.12...v3.2.0) (2025-07-12)

**Note:** Version bump only for package @hocuspocus/extension-redis





## [3.1.12](https://github.com/ueberdosis/hocuspocus/compare/v3.1.11...v3.1.12) (2025-07-09)

**Note:** Version bump only for package @hocuspocus/extension-redis





## [3.1.11](https://github.com/ueberdosis/hocuspocus/compare/v3.1.9...v3.1.11) (2025-07-08)

**Note:** Version bump only for package @hocuspocus/extension-redis





## [3.1.10](https://github.com/ueberdosis/hocuspocus/compare/v3.1.9...v3.1.10) (2025-07-08)

**Note:** Version bump only for package @hocuspocus/extension-redis





## [3.1.9](https://github.com/ueberdosis/hocuspocus/compare/v3.1.8...v3.1.9) (2025-07-01)

**Note:** Version bump only for package @hocuspocus/extension-redis





## [3.1.8](https://github.com/ueberdosis/hocuspocus/compare/v3.1.7...v3.1.8) (2025-07-01)

**Note:** Version bump only for package @hocuspocus/extension-redis





## [3.1.7](https://github.com/ueberdosis/hocuspocus/compare/v3.1.6...v3.1.7) (2025-06-22)

**Note:** Version bump only for package @hocuspocus/extension-redis





## [3.1.6](https://github.com/ueberdosis/hocuspocus/compare/v3.1.5...v3.1.6) (2025-06-20)

**Note:** Version bump only for package @hocuspocus/extension-redis





## [3.1.5](https://github.com/ueberdosis/hocuspocus/compare/v3.1.4...v3.1.5) (2025-06-19)

**Note:** Version bump only for package @hocuspocus/extension-redis





## [3.1.4](https://github.com/ueberdosis/hocuspocus/compare/v3.1.3...v3.1.4) (2025-06-17)

**Note:** Version bump only for package @hocuspocus/extension-redis





## [3.1.3](https://github.com/ueberdosis/hocuspocus/compare/v3.1.2...v3.1.3) (2025-06-06)

**Note:** Version bump only for package @hocuspocus/extension-redis





## [3.1.2](https://github.com/ueberdosis/hocuspocus/compare/v3.1.1...v3.1.2) (2025-06-05)

**Note:** Version bump only for package @hocuspocus/extension-redis





## [3.1.1](https://github.com/ueberdosis/hocuspocus/compare/v3.1.1-rc.1...v3.1.1) (2025-05-10)

**Note:** Version bump only for package @hocuspocus/extension-redis





## [3.1.1-rc.1](https://github.com/ueberdosis/hocuspocus/compare/v3.1.1-rc.0...v3.1.1-rc.1) (2025-05-08)

**Note:** Version bump only for package @hocuspocus/extension-redis





## [3.1.1-rc.0](https://github.com/ueberdosis/hocuspocus/compare/v3.1.0...v3.1.1-rc.0) (2025-04-30)

**Note:** Version bump only for package @hocuspocus/extension-redis





# [3.1.0](https://github.com/ueberdosis/hocuspocus/compare/v3.1.0-rc.0...v3.1.0) (2025-04-29)

**Note:** Version bump only for package @hocuspocus/extension-redis





# [3.1.0-rc.0](https://github.com/ueberdosis/hocuspocus/compare/v3.0.8-rc.0...v3.1.0-rc.0) (2025-04-28)

**Note:** Version bump only for package @hocuspocus/extension-redis





## [3.0.8-rc.0](https://github.com/ueberdosis/hocuspocus/compare/v3.0.7-rc.0...v3.0.8-rc.0) (2025-04-09)

**Note:** Version bump only for package @hocuspocus/extension-redis





## [3.0.7-rc.0](https://github.com/ueberdosis/hocuspocus/compare/v3.0.6-rc.0...v3.0.7-rc.0) (2025-04-09)

**Note:** Version bump only for package @hocuspocus/extension-redis





## [3.0.6-rc.0](https://github.com/ueberdosis/hocuspocus/compare/v3.0.5-rc.0...v3.0.6-rc.0) (2025-03-28)

**Note:** Version bump only for package @hocuspocus/extension-redis





## [3.0.5-rc.0](https://github.com/ueberdosis/hocuspocus/compare/v3.0.4-rc.0...v3.0.5-rc.0) (2025-03-28)

**Note:** Version bump only for package @hocuspocus/extension-redis





## [3.0.4-rc.0](https://github.com/ueberdosis/hocuspocus/compare/v3.0.3-rc.0...v3.0.4-rc.0) (2025-03-20)

**Note:** Version bump only for package @hocuspocus/extension-redis





## [3.0.3-rc.0](https://github.com/ueberdosis/hocuspocus/compare/v2.15.2...v3.0.3-rc.0) (2025-03-20)

**Note:** Version bump only for package @hocuspocus/extension-redis





## [3.0.2-rc.0](https://github.com/ueberdosis/hocuspocus/compare/v2.15.2...v3.0.2-rc.0) (2025-03-13)

**Note:** Version bump only for package @hocuspocus/extension-redis





## [3.0.1-rc.0](https://github.com/ueberdosis/hocuspocus/compare/v2.15.2...v3.0.1-rc.0) (2025-03-13)

**Note:** Version bump only for package @hocuspocus/extension-redis





# [3.0.0](https://github.com/ueberdosis/hocuspocus/compare/v2.15.2...v3.0.0) (2025-03-13)

**Note:** Version bump only for package @hocuspocus/extension-redis





## [2.15.2](https://github.com/ueberdosis/hocuspocus/compare/v2.15.1...v2.15.2) (2025-02-03)

**Note:** Version bump only for package @hocuspocus/extension-redis





## [2.15.1](https://github.com/ueberdosis/hocuspocus/compare/v2.15.1-rc.0...v2.15.1) (2025-01-29)

**Note:** Version bump only for package @hocuspocus/extension-redis





## [2.15.1-rc.0](https://github.com/ueberdosis/hocuspocus/compare/v2.15.0...v2.15.1-rc.0) (2025-01-29)

**Note:** Version bump only for package @hocuspocus/extension-redis





# [2.15.0](https://github.com/ueberdosis/hocuspocus/compare/v2.14.0...v2.15.0) (2024-12-10)

**Note:** Version bump only for package @hocuspocus/extension-redis





# [2.14.0](https://github.com/ueberdosis/hocuspocus/compare/v2.13.7...v2.14.0) (2024-11-20)

**Note:** Version bump only for package @hocuspocus/extension-redis





## [2.13.7](https://github.com/ueberdosis/hocuspocus/compare/v2.13.6...v2.13.7) (2024-10-08)

**Note:** Version bump only for package @hocuspocus/extension-redis





## [2.13.6](https://github.com/ueberdosis/hocuspocus/compare/v2.13.5...v2.13.6) (2024-09-19)

**Note:** Version bump only for package @hocuspocus/extension-redis





## [2.13.5](https://github.com/ueberdosis/hocuspocus/compare/v2.13.5-rc.0...v2.13.5) (2024-07-02)

**Note:** Version bump only for package @hocuspocus/extension-redis





## [2.13.5-rc.0](https://github.com/ueberdosis/hocuspocus/compare/v2.13.4-rc.0...v2.13.5-rc.0) (2024-07-01)

**Note:** Version bump only for package @hocuspocus/extension-redis





## [2.13.4-rc.0](https://github.com/ueberdosis/hocuspocus/compare/v2.13.2...v2.13.4-rc.0) (2024-07-01)

**Note:** Version bump only for package @hocuspocus/extension-redis





## [2.13.3-rc.0](https://github.com/ueberdosis/hocuspocus/compare/v2.13.2...v2.13.3-rc.0) (2024-07-01)

**Note:** Version bump only for package @hocuspocus/extension-redis





## [2.13.2](https://github.com/ueberdosis/hocuspocus/compare/v2.13.1...v2.13.2) (2024-06-14)

**Note:** Version bump only for package @hocuspocus/extension-redis





## [2.13.1](https://github.com/ueberdosis/hocuspocus/compare/v2.13.0...v2.13.1) (2024-06-06)

**Note:** Version bump only for package @hocuspocus/extension-redis





# [2.13.0](https://github.com/ueberdosis/hocuspocus/compare/v2.12.3...v2.13.0) (2024-05-18)

**Note:** Version bump only for package @hocuspocus/extension-redis





## [2.12.3](https://github.com/ueberdosis/hocuspocus/compare/v2.12.2...v2.12.3) (2024-05-16)

**Note:** Version bump only for package @hocuspocus/extension-redis





## [2.12.2](https://github.com/ueberdosis/hocuspocus/compare/v2.12.2-rc.0...v2.12.2) (2024-04-25)

**Note:** Version bump only for package @hocuspocus/extension-redis





## [2.12.2-rc.0](https://github.com/ueberdosis/hocuspocus/compare/v2.12.1-rc.0...v2.12.2-rc.0) (2024-03-29)

**Note:** Version bump only for package @hocuspocus/extension-redis





## [2.12.1-rc.0](https://github.com/ueberdosis/hocuspocus/compare/v2.12.0-rc.0...v2.12.1-rc.0) (2024-03-29)

**Note:** Version bump only for package @hocuspocus/extension-redis





# [2.12.0-rc.0](https://github.com/ueberdosis/hocuspocus/compare/v2.11.3...v2.12.0-rc.0) (2024-03-24)

**Note:** Version bump only for package @hocuspocus/extension-redis





## [2.11.3](https://github.com/ueberdosis/hocuspocus/compare/v2.11.2...v2.11.3) (2024-03-02)

**Note:** Version bump only for package @hocuspocus/extension-redis





## [2.11.2](https://github.com/ueberdosis/hocuspocus/compare/v2.11.1...v2.11.2) (2024-02-16)

**Note:** Version bump only for package @hocuspocus/extension-redis





## [2.11.1](https://github.com/ueberdosis/hocuspocus/compare/v2.11.0...v2.11.1) (2024-02-11)

**Note:** Version bump only for package @hocuspocus/extension-redis





# [2.11.0](https://github.com/ueberdosis/hocuspocus/compare/v2.10.0...v2.11.0) (2024-02-05)

**Note:** Version bump only for package @hocuspocus/extension-redis





# [2.10.0](https://github.com/ueberdosis/hocuspocus/compare/v2.9.2-rc.0...v2.10.0) (2024-01-31)

**Note:** Version bump only for package @hocuspocus/extension-redis





## [2.9.2-rc.0](https://github.com/ueberdosis/hocuspocus/compare/v2.9.1-rc.0...v2.9.2-rc.0) (2024-01-22)

**Note:** Version bump only for package @hocuspocus/extension-redis





## [2.9.1-rc.0](https://github.com/ueberdosis/hocuspocus/compare/v2.9.0...v2.9.1-rc.0) (2024-01-18)

**Note:** Version bump only for package @hocuspocus/extension-redis





# [2.9.0](https://github.com/ueberdosis/hocuspocus/compare/v2.9.0-rc.0...v2.9.0) (2024-01-05)

**Note:** Version bump only for package @hocuspocus/extension-redis





# [2.9.0-rc.0](https://github.com/ueberdosis/hocuspocus/compare/v2.8.1...v2.9.0-rc.0) (2024-01-04)

**Note:** Version bump only for package @hocuspocus/extension-redis





## [2.8.1](https://github.com/ueberdosis/hocuspocus/compare/v2.8.0...v2.8.1) (2023-11-21)

**Note:** Version bump only for package @hocuspocus/extension-redis





# [2.8.0](https://github.com/ueberdosis/hocuspocus/compare/v2.7.1...v2.8.0) (2023-11-15)

**Note:** Version bump only for package @hocuspocus/extension-redis





## [2.7.1](https://github.com/ueberdosis/hocuspocus/compare/v2.7.0...v2.7.1) (2023-10-19)

**Note:** Version bump only for package @hocuspocus/extension-redis





# [2.7.0](https://github.com/ueberdosis/hocuspocus/compare/v2.6.1...v2.7.0) (2023-10-16)

**Note:** Version bump only for package @hocuspocus/extension-redis





## [2.6.1](https://github.com/ueberdosis/hocuspocus/compare/v2.6.0...v2.6.1) (2023-10-05)

**Note:** Version bump only for package @hocuspocus/extension-redis





# [2.6.0](https://github.com/ueberdosis/hocuspocus/compare/v2.5.0...v2.6.0) (2023-10-04)

**Note:** Version bump only for package @hocuspocus/extension-redis





# [2.5.0](https://github.com/ueberdosis/hocuspocus/compare/v2.5.0-rc.0...v2.5.0) (2023-09-06)

**Note:** Version bump only for package @hocuspocus/extension-redis





# [2.5.0-rc.0](https://github.com/ueberdosis/hocuspocus/compare/v2.4.0...v2.5.0-rc.0) (2023-08-24)

**Note:** Version bump only for package @hocuspocus/extension-redis





# [2.4.0](https://github.com/ueberdosis/hocuspocus/compare/v2.4.0-rc.1...v2.4.0) (2023-08-17)

**Note:** Version bump only for package @hocuspocus/extension-redis





# [2.4.0-rc.1](https://github.com/ueberdosis/hocuspocus/compare/v2.4.0-rc.0...v2.4.0-rc.1) (2023-08-12)

**Note:** Version bump only for package @hocuspocus/extension-redis





# [2.4.0-rc.0](https://github.com/ueberdosis/hocuspocus/compare/v2.3.1...v2.4.0-rc.0) (2023-08-12)

**Note:** Version bump only for package @hocuspocus/extension-redis





## [2.3.1](https://github.com/ueberdosis/hocuspocus/compare/v2.3.0...v2.3.1) (2023-08-01)

**Note:** Version bump only for package @hocuspocus/extension-redis





# [2.3.0](https://github.com/ueberdosis/hocuspocus/compare/v2.2.3...v2.3.0) (2023-07-31)

**Note:** Version bump only for package @hocuspocus/extension-redis





## [2.2.3](https://github.com/ueberdosis/hocuspocus/compare/v2.2.2...v2.2.3) (2023-07-14)

**Note:** Version bump only for package @hocuspocus/extension-redis





## [2.2.2](https://github.com/ueberdosis/hocuspocus/compare/v2.2.1...v2.2.2) (2023-07-14)

**Note:** Version bump only for package @hocuspocus/extension-redis





## [2.2.1](https://github.com/ueberdosis/hocuspocus/compare/v2.2.0...v2.2.1) (2023-07-04)

**Note:** Version bump only for package @hocuspocus/extension-redis





# [2.2.0](https://github.com/ueberdosis/hocuspocus/compare/v2.1.0...v2.2.0) (2023-06-22)

**Note:** Version bump only for package @hocuspocus/extension-redis





# [2.1.0](https://github.com/ueberdosis/hocuspocus/compare/v2.0.6...v2.1.0) (2023-06-03)


### Bug Fixes

* export typings for recent typescript ([#602](https://github.com/ueberdosis/hocuspocus/issues/602)) ([551d27f](https://github.com/ueberdosis/hocuspocus/commit/551d27fa6de9c746c67bf0f1e3bb56167aebbca5)), closes [/github.com/artalar/reatom/issues/560#issuecomment-1528997739](https://github.com//github.com/artalar/reatom/issues/560/issues/issuecomment-1528997739)





## [2.0.6](https://github.com/ueberdosis/hocuspocus/compare/v2.0.5...v2.0.6) (2023-04-25)

**Note:** Version bump only for package @hocuspocus/extension-redis





## [2.0.5](https://github.com/ueberdosis/hocuspocus/compare/v2.0.4...v2.0.5) (2023-04-24)

**Note:** Version bump only for package @hocuspocus/extension-redis





## [2.0.4](https://github.com/ueberdosis/hocuspocus/compare/v2.0.3...v2.0.4) (2023-04-23)

**Note:** Version bump only for package @hocuspocus/extension-redis





## [2.0.3](https://github.com/ueberdosis/hocuspocus/compare/v2.0.2...v2.0.3) (2023-04-05)

**Note:** Version bump only for package @hocuspocus/extension-redis





## [2.0.2](https://github.com/ueberdosis/hocuspocus/compare/v2.0.1...v2.0.2) (2023-04-04)

**Note:** Version bump only for package @hocuspocus/extension-redis





## [2.0.1](https://github.com/ueberdosis/hocuspocus/compare/v2.0.0...v2.0.1) (2023-03-30)

**Note:** Version bump only for package @hocuspocus/extension-redis





# [2.0.0](https://github.com/ueberdosis/hocuspocus/compare/v1.1.3...v2.0.0) (2023-03-29)

**Note:** Version bump only for package @hocuspocus/extension-redis





# [2.0.0-beta.0](https://github.com/ueberdosis/hocuspocus/compare/v1.1.1...v2.0.0-beta.0) (2023-03-28)

**Note:** Version bump only for package @hocuspocus/extension-redis





# [2.0.0-alpha.1](https://github.com/ueberdosis/hocuspocus/compare/v2.0.0-alpha.0...v2.0.0-alpha.1) (2023-03-23)

**Note:** Version bump only for package @hocuspocus/extension-redis





# [2.0.0-alpha.0](https://github.com/ueberdosis/hocuspocus/compare/v1.1.0...v2.0.0-alpha.0) (2023-02-28)

**Note:** Version bump only for package @hocuspocus/extension-redis





# [1.1.0](https://github.com/ueberdosis/hocuspocus/compare/v1.0.2...v1.1.0) (2023-02-24)

**Note:** Version bump only for package @hocuspocus/extension-redis





## [1.0.2](https://github.com/ueberdosis/hocuspocus/compare/v1.0.1...v1.0.2) (2023-02-16)

**Note:** Version bump only for package @hocuspocus/extension-redis





## [1.0.1](https://github.com/ueberdosis/hocuspocus/compare/v1.0.0...v1.0.1) (2023-01-30)

**Note:** Version bump only for package @hocuspocus/extension-redis





# [1.0.0](https://github.com/ueberdosis/hocuspocus/compare/v1.0.0-beta.7...v1.0.0) (2023-01-18)

**Note:** Version bump only for package @hocuspocus/extension-redis





# [1.0.0-beta.7](https://github.com/ueberdosis/hocuspocus/compare/v1.0.0-beta.6...v1.0.0-beta.7) (2023-01-11)

**Note:** Version bump only for package @hocuspocus/extension-redis





# [1.0.0-beta.6](https://github.com/ueberdosis/hocuspocus/compare/v1.0.0-beta.5...v1.0.0-beta.6) (2022-12-03)

**Note:** Version bump only for package @hocuspocus/extension-redis





# [1.0.0-beta.5](https://github.com/ueberdosis/hocuspocus/compare/v1.0.0-beta.3...v1.0.0-beta.5) (2022-11-25)

**Note:** Version bump only for package @hocuspocus/extension-redis





# [1.0.0-beta.4](https://github.com/ueberdosis/hocuspocus/compare/v1.0.0-beta.3...v1.0.0-beta.4) (2022-11-25)

**Note:** Version bump only for package @hocuspocus/extension-redis





# [1.0.0-beta.3](https://github.com/ueberdosis/hocuspocus/compare/v1.0.0-beta.2...v1.0.0-beta.3) (2022-11-03)

**Note:** Version bump only for package @hocuspocus/extension-redis





# [1.0.0-beta.2](https://github.com/ueberdosis/hocuspocus/compare/v1.0.0-beta.1...v1.0.0-beta.2) (2022-09-28)

**Note:** Version bump only for package @hocuspocus/extension-redis





# 1.0.0-beta.111 (2022-09-28)


### Features

* extension-redis should watch the ydoc for changes and notify other hocuspocus instances about it (via redis pub/sub) ([bacc535](https://github.com/ueberdosis/hocuspocus/commit/bacc53594550aa771765f8e123c9797a88071a20))





# [1.0.0-alpha.70](https://github.com/ueberdosis/hocuspocus/compare/@hocuspocus/extension-redis@1.0.0-alpha.69...@hocuspocus/extension-redis@1.0.0-alpha.70) (2022-09-20)

**Note:** Version bump only for package @hocuspocus/extension-redis





# [1.0.0-alpha.69](https://github.com/ueberdosis/hocuspocus/compare/@hocuspocus/extension-redis@1.0.0-alpha.68...@hocuspocus/extension-redis@1.0.0-alpha.69) (2022-09-02)

**Note:** Version bump only for package @hocuspocus/extension-redis





# [1.0.0-alpha.68](https://github.com/ueberdosis/hocuspocus/compare/@hocuspocus/extension-redis@1.0.0-alpha.67...@hocuspocus/extension-redis@1.0.0-alpha.68) (2022-08-28)

**Note:** Version bump only for package @hocuspocus/extension-redis





# [1.0.0-alpha.67](https://github.com/ueberdosis/hocuspocus/compare/@hocuspocus/extension-redis@1.0.0-alpha.66...@hocuspocus/extension-redis@1.0.0-alpha.67) (2022-07-13)

**Note:** Version bump only for package @hocuspocus/extension-redis





# [1.0.0-alpha.66](https://github.com/ueberdosis/hocuspocus/compare/@hocuspocus/extension-redis@1.0.0-alpha.65...@hocuspocus/extension-redis@1.0.0-alpha.66) (2022-06-08)


### Features

* extension-redis should watch the ydoc for changes and notify other hocuspocus instances about it (via redis pub/sub) ([bacc535](https://github.com/ueberdosis/hocuspocus/commit/bacc53594550aa771765f8e123c9797a88071a20))





# [1.0.0-alpha.65](https://github.com/ueberdosis/hocuspocus/compare/@hocuspocus/extension-redis@1.0.0-alpha.64...@hocuspocus/extension-redis@1.0.0-alpha.65) (2022-04-05)

**Note:** Version bump only for package @hocuspocus/extension-redis





# [1.0.0-alpha.64](https://github.com/ueberdosis/hocuspocus/compare/@hocuspocus/extension-redis@1.0.0-alpha.63...@hocuspocus/extension-redis@1.0.0-alpha.64) (2022-04-05)

**Note:** Version bump only for package @hocuspocus/extension-redis





# [1.0.0-alpha.63](https://github.com/ueberdosis/hocuspocus/compare/@hocuspocus/extension-redis@1.0.0-alpha.62...@hocuspocus/extension-redis@1.0.0-alpha.63) (2022-03-30)

**Note:** Version bump only for package @hocuspocus/extension-redis





# [1.0.0-alpha.62](https://github.com/ueberdosis/hocuspocus/compare/@hocuspocus/extension-redis@1.0.0-alpha.61...@hocuspocus/extension-redis@1.0.0-alpha.62) (2022-03-21)

**Note:** Version bump only for package @hocuspocus/extension-redis





# [1.0.0-alpha.61](https://github.com/ueberdosis/hocuspocus/compare/@hocuspocus/extension-redis@1.0.0-alpha.60...@hocuspocus/extension-redis@1.0.0-alpha.61) (2022-03-21)

**Note:** Version bump only for package @hocuspocus/extension-redis





# [1.0.0-alpha.60](https://github.com/ueberdosis/hocuspocus/compare/@hocuspocus/extension-redis@1.0.0-alpha.59...@hocuspocus/extension-redis@1.0.0-alpha.60) (2022-03-11)

**Note:** Version bump only for package @hocuspocus/extension-redis





# [1.0.0-alpha.59](https://github.com/ueberdosis/hocuspocus/compare/@hocuspocus/extension-redis@1.0.0-alpha.58...@hocuspocus/extension-redis@1.0.0-alpha.59) (2022-03-02)

**Note:** Version bump only for package @hocuspocus/extension-redis





# [1.0.0-alpha.58](https://github.com/ueberdosis/hocuspocus/compare/@hocuspocus/extension-redis@1.0.0-alpha.57...@hocuspocus/extension-redis@1.0.0-alpha.58) (2022-02-24)

**Note:** Version bump only for package @hocuspocus/extension-redis





# [1.0.0-alpha.57](https://github.com/ueberdosis/hocuspocus/compare/@hocuspocus/extension-redis@1.0.0-alpha.56...@hocuspocus/extension-redis@1.0.0-alpha.57) (2022-02-24)

**Note:** Version bump only for package @hocuspocus/extension-redis





# [1.0.0-alpha.56](https://github.com/ueberdosis/hocuspocus/compare/@hocuspocus/extension-redis@1.0.0-alpha.55...@hocuspocus/extension-redis@1.0.0-alpha.56) (2022-02-22)

**Note:** Version bump only for package @hocuspocus/extension-redis





# [1.0.0-alpha.55](https://github.com/ueberdosis/hocuspocus/compare/@hocuspocus/extension-redis@1.0.0-alpha.54...@hocuspocus/extension-redis@1.0.0-alpha.55) (2022-02-18)

**Note:** Version bump only for package @hocuspocus/extension-redis





# [1.0.0-alpha.54](https://github.com/ueberdosis/hocuspocus/compare/@hocuspocus/extension-redis@1.0.0-alpha.53...@hocuspocus/extension-redis@1.0.0-alpha.54) (2022-01-12)

**Note:** Version bump only for package @hocuspocus/extension-redis





# [1.0.0-alpha.53](https://github.com/ueberdosis/hocuspocus/compare/@hocuspocus/extension-redis@1.0.0-alpha.52...@hocuspocus/extension-redis@1.0.0-alpha.53) (2021-12-13)

**Note:** Version bump only for package @hocuspocus/extension-redis





# [1.0.0-alpha.52](https://github.com/ueberdosis/hocuspocus/compare/@hocuspocus/extension-redis@1.0.0-alpha.51...@hocuspocus/extension-redis@1.0.0-alpha.52) (2021-12-09)

**Note:** Version bump only for package @hocuspocus/extension-redis





# [1.0.0-alpha.51](https://github.com/ueberdosis/hocuspocus/compare/@hocuspocus/extension-redis@1.0.0-alpha.50...@hocuspocus/extension-redis@1.0.0-alpha.51) (2021-12-08)

**Note:** Version bump only for package @hocuspocus/extension-redis





# [1.0.0-alpha.50](https://github.com/ueberdosis/hocuspocus/compare/@hocuspocus/extension-redis@1.0.0-alpha.49...@hocuspocus/extension-redis@1.0.0-alpha.50) (2021-12-07)

**Note:** Version bump only for package @hocuspocus/extension-redis





# [1.0.0-alpha.49](https://github.com/ueberdosis/hocuspocus/compare/@hocuspocus/extension-redis@1.0.0-alpha.48...@hocuspocus/extension-redis@1.0.0-alpha.49) (2021-12-03)

**Note:** Version bump only for package @hocuspocus/extension-redis





# [1.0.0-alpha.48](https://github.com/ueberdosis/hocuspocus/compare/@hocuspocus/extension-redis@1.0.0-alpha.47...@hocuspocus/extension-redis@1.0.0-alpha.48) (2021-12-01)

**Note:** Version bump only for package @hocuspocus/extension-redis





# [1.0.0-alpha.47](https://github.com/ueberdosis/hocuspocus/compare/@hocuspocus/extension-redis@1.0.0-alpha.46...@hocuspocus/extension-redis@1.0.0-alpha.47) (2021-12-01)

**Note:** Version bump only for package @hocuspocus/extension-redis





# [1.0.0-alpha.46](https://github.com/ueberdosis/hocuspocus/compare/@hocuspocus/extension-redis@1.0.0-alpha.45...@hocuspocus/extension-redis@1.0.0-alpha.46) (2021-11-30)

**Note:** Version bump only for package @hocuspocus/extension-redis





# [1.0.0-alpha.45](https://github.com/ueberdosis/hocuspocus/compare/@hocuspocus/extension-redis@1.0.0-alpha.44...@hocuspocus/extension-redis@1.0.0-alpha.45) (2021-11-30)

**Note:** Version bump only for package @hocuspocus/extension-redis





# [1.0.0-alpha.44](https://github.com/ueberdosis/hocuspocus/compare/@hocuspocus/extension-redis@1.0.0-alpha.43...@hocuspocus/extension-redis@1.0.0-alpha.44) (2021-11-26)

**Note:** Version bump only for package @hocuspocus/extension-redis





# [1.0.0-alpha.43](https://github.com/ueberdosis/hocuspocus/compare/@hocuspocus/extension-redis@1.0.0-alpha.42...@hocuspocus/extension-redis@1.0.0-alpha.43) (2021-11-24)

**Note:** Version bump only for package @hocuspocus/extension-redis





# [1.0.0-alpha.42](https://github.com/ueberdosis/hocuspocus/compare/@hocuspocus/extension-redis@1.0.0-alpha.41...@hocuspocus/extension-redis@1.0.0-alpha.42) (2021-11-22)

**Note:** Version bump only for package @hocuspocus/extension-redis





# [1.0.0-alpha.41](https://github.com/ueberdosis/hocuspocus/compare/@hocuspocus/extension-redis@1.0.0-alpha.40...@hocuspocus/extension-redis@1.0.0-alpha.41) (2021-11-10)

**Note:** Version bump only for package @hocuspocus/extension-redis





# [1.0.0-alpha.40](https://github.com/ueberdosis/hocuspocus/compare/@hocuspocus/extension-redis@1.0.0-alpha.39...@hocuspocus/extension-redis@1.0.0-alpha.40) (2021-11-05)

**Note:** Version bump only for package @hocuspocus/extension-redis





# [1.0.0-alpha.39](https://github.com/ueberdosis/hocuspocus/compare/@hocuspocus/extension-redis@1.0.0-alpha.38...@hocuspocus/extension-redis@1.0.0-alpha.39) (2021-10-31)

**Note:** Version bump only for package @hocuspocus/extension-redis





# [1.0.0-alpha.38](https://github.com/ueberdosis/hocuspocus/compare/@hocuspocus/extension-redis@1.0.0-alpha.37...@hocuspocus/extension-redis@1.0.0-alpha.38) (2021-10-15)

**Note:** Version bump only for package @hocuspocus/extension-redis





# [1.0.0-alpha.37](https://github.com/ueberdosis/hocuspocus/compare/@hocuspocus/extension-redis@1.0.0-alpha.36...@hocuspocus/extension-redis@1.0.0-alpha.37) (2021-10-08)

**Note:** Version bump only for package @hocuspocus/extension-redis





# [1.0.0-alpha.36](https://github.com/ueberdosis/hocuspocus/compare/@hocuspocus/extension-redis@1.0.0-alpha.35...@hocuspocus/extension-redis@1.0.0-alpha.36) (2021-09-23)

**Note:** Version bump only for package @hocuspocus/extension-redis





# [1.0.0-alpha.35](https://github.com/ueberdosis/hocuspocus/compare/@hocuspocus/extension-redis@1.0.0-alpha.28...@hocuspocus/extension-redis@1.0.0-alpha.35) (2021-09-23)

**Note:** Version bump only for package @hocuspocus/extension-redis





# [1.0.0-alpha.33](https://github.com/ueberdosis/hocuspocus/compare/@hocuspocus/extension-redis@1.0.0-alpha.28...@hocuspocus/extension-redis@1.0.0-alpha.33) (2021-09-23)

**Note:** Version bump only for package @hocuspocus/extension-redis





# [1.0.0-alpha.32](https://github.com/ueberdosis/hocuspocus/compare/@hocuspocus/extension-redis@1.0.0-alpha.28...@hocuspocus/extension-redis@1.0.0-alpha.32) (2021-09-17)

**Note:** Version bump only for package @hocuspocus/extension-redis





# [1.0.0-alpha.31](https://github.com/ueberdosis/hocuspocus/compare/@hocuspocus/extension-redis@1.0.0-alpha.28...@hocuspocus/extension-redis@1.0.0-alpha.31) (2021-09-14)

**Note:** Version bump only for package @hocuspocus/extension-redis





# [1.0.0-alpha.30](https://github.com/ueberdosis/hocuspocus/compare/@hocuspocus/extension-redis@1.0.0-alpha.28...@hocuspocus/extension-redis@1.0.0-alpha.30) (2021-09-01)

**Note:** Version bump only for package @hocuspocus/extension-redis





# [1.0.0-alpha.29](https://github.com/ueberdosis/hocuspocus/compare/@hocuspocus/extension-redis@1.0.0-alpha.28...@hocuspocus/extension-redis@1.0.0-alpha.29) (2021-09-01)

**Note:** Version bump only for package @hocuspocus/extension-redis





# [1.0.0-alpha.28](https://github.com/ueberdosis/hocuspocus/compare/@hocuspocus/extension-redis@1.0.0-alpha.27...@hocuspocus/extension-redis@1.0.0-alpha.28) (2021-08-31)

**Note:** Version bump only for package @hocuspocus/extension-redis





# [1.0.0-alpha.27](https://github.com/ueberdosis/hocuspocus/compare/@hocuspocus/extension-redis@1.0.0-alpha.26...@hocuspocus/extension-redis@1.0.0-alpha.27) (2021-08-29)

**Note:** Version bump only for package @hocuspocus/extension-redis





# [1.0.0-alpha.26](https://github.com/ueberdosis/hocuspocus/compare/@hocuspocus/extension-redis@1.0.0-alpha.25...@hocuspocus/extension-redis@1.0.0-alpha.26) (2021-08-27)

**Note:** Version bump only for package @hocuspocus/extension-redis





# [1.0.0-alpha.25](https://github.com/ueberdosis/hocuspocus/compare/@hocuspocus/extension-redis@1.0.0-alpha.24...@hocuspocus/extension-redis@1.0.0-alpha.25) (2021-08-19)

**Note:** Version bump only for package @hocuspocus/extension-redis





# [1.0.0-alpha.24](https://github.com/ueberdosis/hocuspocus/compare/@hocuspocus/extension-redis@1.0.0-alpha.23...@hocuspocus/extension-redis@1.0.0-alpha.24) (2021-08-19)

**Note:** Version bump only for package @hocuspocus/extension-redis





# [1.0.0-alpha.23](https://github.com/ueberdosis/hocuspocus/compare/@hocuspocus/extension-redis@1.0.0-alpha.22...@hocuspocus/extension-redis@1.0.0-alpha.23) (2021-08-13)

**Note:** Version bump only for package @hocuspocus/extension-redis





# [1.0.0-alpha.22](https://github.com/ueberdosis/hocuspocus/compare/@hocuspocus/extension-redis@1.0.0-alpha.21...@hocuspocus/extension-redis@1.0.0-alpha.22) (2021-07-13)

**Note:** Version bump only for package @hocuspocus/extension-redis





# [1.0.0-alpha.21](https://github.com/ueberdosis/hocuspocus/compare/@hocuspocus/extension-redis@1.0.0-alpha.20...@hocuspocus/extension-redis@1.0.0-alpha.21) (2021-06-23)

**Note:** Version bump only for package @hocuspocus/extension-redis





# [1.0.0-alpha.20](https://github.com/ueberdosis/hocuspocus/compare/@hocuspocus/extension-redis@1.0.0-alpha.19...@hocuspocus/extension-redis@1.0.0-alpha.20) (2021-06-22)

**Note:** Version bump only for package @hocuspocus/extension-redis





# [1.0.0-alpha.19](https://github.com/ueberdosis/hocuspocus/compare/@hocuspocus/extension-redis@1.0.0-alpha.18...@hocuspocus/extension-redis@1.0.0-alpha.19) (2021-06-11)

**Note:** Version bump only for package @hocuspocus/extension-redis





# [1.0.0-alpha.18](https://github.com/ueberdosis/hocuspocus/compare/@hocuspocus/extension-redis@1.0.0-alpha.17...@hocuspocus/extension-redis@1.0.0-alpha.18) (2021-06-09)

**Note:** Version bump only for package @hocuspocus/extension-redis





# [1.0.0-alpha.17](https://github.com/ueberdosis/hocuspocus/compare/@hocuspocus/extension-redis@1.0.0-alpha.16...@hocuspocus/extension-redis@1.0.0-alpha.17) (2021-06-09)

**Note:** Version bump only for package @hocuspocus/extension-redis





# [1.0.0-alpha.16](https://github.com/ueberdosis/hocuspocus/compare/@hocuspocus/extension-redis@1.0.0-alpha.15...@hocuspocus/extension-redis@1.0.0-alpha.16) (2021-06-09)

**Note:** Version bump only for package @hocuspocus/extension-redis





# [1.0.0-alpha.15](https://github.com/ueberdosis/hocuspocus/compare/@hocuspocus/extension-redis@1.0.0-alpha.14...@hocuspocus/extension-redis@1.0.0-alpha.15) (2021-06-08)

**Note:** Version bump only for package @hocuspocus/extension-redis





# [1.0.0-alpha.14](https://github.com/ueberdosis/hocuspocus/compare/@hocuspocus/extension-redis@1.0.0-alpha.13...@hocuspocus/extension-redis@1.0.0-alpha.14) (2021-06-08)

**Note:** Version bump only for package @hocuspocus/extension-redis





# [1.0.0-alpha.13](https://github.com/ueberdosis/hocuspocus/compare/@hocuspocus/extension-redis@1.0.0-alpha.12...@hocuspocus/extension-redis@1.0.0-alpha.13) (2021-05-15)

**Note:** Version bump only for package @hocuspocus/extension-redis





# [1.0.0-alpha.12](https://github.com/ueberdosis/hocuspocus/compare/@hocuspocus/extension-redis@1.0.0-alpha.11...@hocuspocus/extension-redis@1.0.0-alpha.12) (2021-04-20)

**Note:** Version bump only for package @hocuspocus/extension-redis





# [1.0.0-alpha.11](https://github.com/ueberdosis/hocuspocus/compare/@hocuspocus/extension-redis@1.0.0-alpha.10...@hocuspocus/extension-redis@1.0.0-alpha.11) (2021-04-20)

**Note:** Version bump only for package @hocuspocus/extension-redis





# [1.0.0-alpha.10](https://github.com/ueberdosis/hocuspocus/compare/@hocuspocus/extension-redis@1.0.0-alpha.9...@hocuspocus/extension-redis@1.0.0-alpha.10) (2021-04-20)

**Note:** Version bump only for package @hocuspocus/extension-redis





# [1.0.0-alpha.9](https://github.com/ueberdosis/hocuspocus/compare/@hocuspocus/extension-redis@1.0.0-alpha.8...@hocuspocus/extension-redis@1.0.0-alpha.9) (2021-04-20)

**Note:** Version bump only for package @hocuspocus/extension-redis





# [1.0.0-alpha.8](https://github.com/ueberdosis/hocuspocus/compare/@hocuspocus/extension-redis@1.0.0-alpha.7...@hocuspocus/extension-redis@1.0.0-alpha.8) (2021-04-20)

**Note:** Version bump only for package @hocuspocus/extension-redis





# [1.0.0-alpha.7](https://github.com/ueberdosis/hocuspocus/compare/@hocuspocus/extension-redis@1.0.0-alpha.6...@hocuspocus/extension-redis@1.0.0-alpha.7) (2021-04-15)

**Note:** Version bump only for package @hocuspocus/extension-redis





# [1.0.0-alpha.6](https://github.com/ueberdosis/hocuspocus/compare/@hocuspocus/extension-redis@1.0.0-alpha.5...@hocuspocus/extension-redis@1.0.0-alpha.6) (2021-04-14)

**Note:** Version bump only for package @hocuspocus/extension-redis





# [1.0.0-alpha.5](https://github.com/ueberdosis/hocuspocus/compare/@hocuspocus/extension-redis@1.0.0-alpha.4...@hocuspocus/extension-redis@1.0.0-alpha.5) (2021-04-12)

**Note:** Version bump only for package @hocuspocus/extension-redis





# [1.0.0-alpha.4](https://github.com/ueberdosis/hocuspocus/compare/@hocuspocus/extension-redis@1.0.0-alpha.3...@hocuspocus/extension-redis@1.0.0-alpha.4) (2021-04-08)

**Note:** Version bump only for package @hocuspocus/extension-redis





# [1.0.0-alpha.3](https://github.com/ueberdosis/hocuspocus/compare/@hocuspocus/extension-redis@1.0.0-alpha.2...@hocuspocus/extension-redis@1.0.0-alpha.3) (2021-04-07)

**Note:** Version bump only for package @hocuspocus/extension-redis





# [1.0.0-alpha.2](https://github.com/ueberdosis/hocuspocus/compare/@hocuspocus/extension-redis@1.0.0-alpha.33...@hocuspocus/extension-redis@1.0.0-alpha.2) (2021-04-06)

**Note:** Version bump only for package @hocuspocus/extension-redis

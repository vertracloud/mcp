# Changelog

## [0.3.9](https://github.com/vertracloud/mcp/compare/v0.3.8...v0.3.9) (2026-12-03)


### Features

* **tools:** add read-only region move tools and move_job_id in status ([504fd2d](https://github.com/vertracloud/mcp/commit/504fd2d3ac165dab1c7f7e5a1389e066e1dc5a94))

## [0.3.8](https://github.com/vertracloud/mcp/compare/v0.3.7...v0.3.8) (2026-11-24)


### Features

* auto restart, one-time database passwords and metric events ([e7e6967](https://github.com/vertracloud/mcp/commit/e7e6967fdb5d738da053ceebcc14aa9059a3f560))


### Bug Fixes

* **download:** end a stalled download when it is cancelled ([24d6af2](https://github.com/vertracloud/mcp/commit/24d6af21604ce22db38b797cb43b83c6d2dbef45))

## [0.3.7](https://github.com/vertracloud/mcp/compare/v0.3.6...v0.3.7) (2026-11-20)


### Features

* **apps,databases:** create from a snapshot and run destructive actions at once ([d6304c1](https://github.com/vertracloud/mcp/commit/d6304c1779235a40f75af9dc9f2f57d735e6c946))
* **snapshots:** follow snapshot and restore jobs ([fd8d234](https://github.com/vertracloud/mcp/commit/fd8d234d518cab0cb2c16f1acd4aa3aa6ebf3179))
* stream binary downloads to disk with an inactivity deadline ([9392a46](https://github.com/vertracloud/mcp/commit/9392a46f24ac96a70b78084008f5c756ad7ac0f7))

## [0.3.6](https://github.com/vertracloud/mcp/compare/v0.3.5...v0.3.6) (2026-11-11)


### Features

* **folders:** make folders discoverable and accept images and stacks ([ebe5720](https://github.com/vertracloud/mcp/commit/ebe572015fee78cab8f32919877a48922af66f20))
* **images:** rebuild_image_from_source tool ([98f8324](https://github.com/vertracloud/mcp/commit/98f8324a8a167726c323e2c52cb9464030d1c7ed))

## [0.3.5](https://github.com/vertracloud/mcp/compare/v0.3.4...v0.3.5) (2026-11-08)


### Features

* **images:** accept auto_update_apps in update_image ([2dd4894](https://github.com/vertracloud/mcp/commit/2dd4894dee80f50ad64c3f836cf624612cf15da8))

## [0.3.4](https://github.com/vertracloud/mcp/compare/v0.3.3...v0.3.4) (2026-11-03)


### Features

* add web analytics tools ([bb73774](https://github.com/vertracloud/mcp/commit/bb73774a78fc59f825118dbac02fd630f9bbbce3))

## [0.3.3](https://github.com/vertracloud/mcp/compare/v0.3.2...v0.3.3) (2026-11-01)


### Features

* read list_plans from the API and add quote_order ([d1cdcb4](https://github.com/vertracloud/mcp/commit/d1cdcb4e5982b52a8fb1c96cd0a268115c177d02))


### Bug Fixes

* describe legacy_price without the previous plan names ([e874a77](https://github.com/vertracloud/mcp/commit/e874a773bc58cb63de5d6a5f901dafb890d9dd01))
* drop the grid field from list_plans ([6022297](https://github.com/vertracloud/mcp/commit/602229775fb5606e3afbf1cf1371498c9cd8ffd3))

## [0.3.2](https://github.com/vertracloud/mcp/compare/v0.3.1...v0.3.2) (2026-10-30)


### Features

* add templates and stacks tools ([2a99f10](https://github.com/vertracloud/mcp/commit/2a99f10b05bba7c7e91432829a84810a63ba328f))


### Bug Fixes

* **templates:** neutral network mode descriptions ([a21c193](https://github.com/vertracloud/mcp/commit/a21c1939db7e7257a8c7bed27d9a8958ef76ec8f))

## [0.3.1](https://github.com/vertracloud/mcp/compare/v0.3.0...v0.3.1) (2026-10-25)


### Features

* add Docker image tools, database versions and the API username in connection info ([48b03b7](https://github.com/vertracloud/mcp/commit/48b03b7e1cd40f7628a0cba10e625155e2510753))

## [0.3.0](https://github.com/vertracloud/mcp/compare/v0.2.2...v0.3.0) (2026-10-22)


### ⚠ BREAKING CHANGES

* domain tools for multiple custom domains and plan names

### Features

* domain tools for multiple custom domains and plan names ([654947b](https://github.com/vertracloud/mcp/commit/654947bf9268eab42e19955ca19b39f4bc7c46c3))


### Bug Fixes

* **deps:** lock @vertracloud/api-types 0.5.0 ([791b02d](https://github.com/vertracloud/mcp/commit/791b02da64a5a50ee3418849a14676b5d74f4b94))
* flag stop, restart, visibility, overwrite and access-changing tools as destructive ([2a9d5d8](https://github.com/vertracloud/mcp/commit/2a9d5d8906fbc92e65cb49f4ef31ca8c5d864848))
* mark app logs and files as untrusted content and flag write tools as destructive ([10bbb9e](https://github.com/vertracloud/mcp/commit/10bbb9ed2f762462dfb29cf86318608242103bd8))
* refuse HTTP redirects so the API key is never forwarded to another host ([92863ad](https://github.com/vertracloud/mcp/commit/92863ad22cead3763489d5176e405f1f42f971a7))
* reject empty and dot path segments before sending a request ([a109d81](https://github.com/vertracloud/mcp/commit/a109d8104e9c69c8c51670e4234e7f5a4dfcfc05))
* validate path_prefix with the same rule as the API ([4b2e546](https://github.com/vertracloud/mcp/commit/4b2e546c1b8429cca6cd1d73a51b2ccc7cb29089))
* warn that unpublishing removes custom domains and mark update_domain destructive ([bd055cd](https://github.com/vertracloud/mcp/commit/bd055cd53524823fc5acca92fa07c079b2e45fe2))
* wrap release logs, release/deploy messages and blob paths in untrusted_content ([8513c6d](https://github.com/vertracloud/mcp/commit/8513c6d46d6463302110a5dd1114896728ed8795))

## [0.2.2](https://github.com/vertracloud/mcp/compare/v0.2.1...v0.2.2) (2026-10-18)


### Bug Fixes

* **apps:** handle asynchronous app creation with wait_for_app and build error guidance ([e97349d](https://github.com/vertracloud/mcp/commit/e97349d130037f2644cf727014036714475fb140))
* **deps:** bump @vertracloud/api-types to 0.4.3 ([751ccbf](https://github.com/vertracloud/mcp/commit/751ccbf8961679a447b2240e8beb9b1222b4a927))

## [0.2.1](https://github.com/vertracloud/mcp/compare/v0.2.0...v0.2.1) (2026-10-15)


### Features

* **blob:** add rename_on_conflict to upload_blob ([ae6f71b](https://github.com/vertracloud/mcp/commit/ae6f71bcbd603794738003728440df6951a9d78d))

## [0.2.0](https://github.com/vertracloud/mcp/compare/v0.1.3...v0.2.0) (2026-10-15)


### Features

* add Blob Storage tools ([cde0037](https://github.com/vertracloud/mcp/commit/cde0037ccf76d48530a078f334f1ac76eae7ddf9))
* describe Pix QR and invoice expiry in billing tools ([d0f4e77](https://github.com/vertracloud/mcp/commit/d0f4e7785d2c096c7484e14140070ff433234313))


### Bug Fixes

* resolve local paths before checking the root and the sensitive-file list ([aa58af5](https://github.com/vertracloud/mcp/commit/aa58af583128abbd4bb2bf8ce3d6a41200bd99c9))

## [0.1.3](https://github.com/vertracloud/mcp/compare/v0.1.2...v0.1.3) (2026-10-12)


### Features

* **tools:** releases, rollback and deploy settings ([4946149](https://github.com/vertracloud/mcp/commit/4946149730ebba4f850d9473f6537f29eeaaed89))

## [0.1.2](https://github.com/vertracloud/mcp/compare/v0.1.1...v0.1.2) (2026-10-05)


* release 0.1.2 ([2b30de1](https://github.com/vertracloud/mcp/commit/2b30de18b3e464b87269a1effaca19bf58aad827))


### Features

* billing details tool, build command and FREE_PLAN_SUSPENDED hints ([bc53de4](https://github.com/vertracloud/mcp/commit/bc53de4e6073242c885d6a9e43d59cf6f803812d))

## [0.1.1](https://github.com/vertracloud/mcp/compare/v0.1.0...v0.1.1) (2026-09-23)


### Bug Fixes

* bump @vertracloud/api-types to 0.2.1 ([6f430aa](https://github.com/vertracloud/mcp/commit/6f430aa8df13f3a6187082eef28ce8baaba36fe5))
* drop resource-organization segment from folder and favorite routes ([5dab1a2](https://github.com/vertracloud/mcp/commit/5dab1a2039e8dd50deac854dcf9ca048fc82885f))
* regenerate lockfile to drop stale cross-repo entries ([aa393a1](https://github.com/vertracloud/mcp/commit/aa393a1b5cc1b6a8ab099af078b9e15e343e983b))

## 0.1.0 (2026-09-23)


### Features

* add local filesystem access and knowledge base fetcher ([9a43ecd](https://github.com/vertracloud/mcp/commit/9a43ecd060d410a08f694685b67e96f26c283d77))
* add MCP server, stdio transport and tool registry ([2658b0a](https://github.com/vertracloud/mcp/commit/2658b0aff3ed205e2929f83593580c086bb58832))
* add Vertra Cloud API client and tool result helpers ([d0a58c3](https://github.com/vertracloud/mcp/commit/d0a58c369a3d0c3ccaf269289e2909411f9871ce))


### Bug Fixes

* reject paths that escape the allowed root through symlinked directories ([3da07a8](https://github.com/vertracloud/mcp/commit/3da07a865432c72ae8f4c2e939af8bb3af087582))

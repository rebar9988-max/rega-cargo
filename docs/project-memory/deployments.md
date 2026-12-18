# CI/CD and deployments

## 2026-10-23 PR #162 Firefox clamp ellipsis — merged `089ddaf`, deployed

Gate on `3cf5bfc` green (layout lock 733/16 skipped/0 failed; 1 unrelated flaky retry in `unified.spec.ts` on WebKit iPad). Workers Build `4f4805b3-9bba-4b91-9086-38dcae7d69d4` succeeded; live CSS contains the rule. Rollback pointer: `8b97c45`. [Evidence](../verification/market-states-20261023.md).

## 2026-10-23 Marketplace refinement closeout — production evidence (no deployment)

- #152/#154 store-card and request code is unchanged on `main` through `8b97c45` (no diff in `bazaar-page.tsx`, `stores.request.tsx`, `stores.ts`; no store/request selector change in `design-system.css`); the parallel PRs #156–#161 changed `/market`, empty states and docs.
- Latest `main` deployment at closeout: #161 (`8b97c45`) Workers Build `1ba36f12-57c5-4a46-9df2-3e1ff4650e1b`, Version `59ac83f1-d4fc-40e0-8b7f-4ff46273c1e3`, 06:45:27 UTC. Cloudflare connector: Worker `rega-cargo` `modified_on` 2026-10-23T06:45:23Z (matches); the Worker code returned at 23:5x UTC contained the #154 markup (`rl-store-fav` ×5, `CARD_LOGO` `maxWidth: 80`, `rl-intent-switch`, `rl-request-store`, no `rl-store-head`).
- **Active version / traffic allocation: UNVERIFIED.** The connector has no deployments/versions endpoint and Wrangler has no credentials in the agent session; 100 % is not assumed.
- Final read-only production run (GitHub Actions run 39911846868, 06:30 UTC, against the then-live #158 deployment, Version `f4f5eae3`): 59/59 passed — see the verification report. No redeploy (no defect found by this closeout).

## 2026-10-23 PR #159 product page + error state polish — merged `a9db4fa`, deployed

Gate on `43ac5af` green (layout lock 732/16 skipped/0 failed; 27 `market-*` baselines re-rendered in the official image). Workers Build `8119d4c4-6f64-46aa-bcb5-a5a3149ecfba` succeeded; live not-found page verified. Rollback pointer: `37d60c5`. [Evidence](../verification/market-states-20261023.md).

## 2026-10-23 PR #157 empty-state centring — merged `ffdae5f`, deployed

Gate on `d49bf87` green (layout lock 730/16 skipped/0 failed). Workers Build `2fcef3fe-a7cc-4437-a708-3192e867331f` succeeded; live English empty states centred on `/market` and `/stores`. Rollback pointer: `b591f95`. [Evidence](../verification/market-states-20261023.md).

## 2026-10-23 PR #156 `/market` empty states — merged `b591f95`, deployed

Gate on `015a234` green (layout lock 728/16 skipped/0 failed, no baseline change). Workers Build `ea9c526f-c6ad-4284-b667-a3ad04e5f809` succeeded; live `/market` verified in ckb/ar/en. Rollback pointer: `31c4a77`. [Evidence](../verification/market-states-20261023.md).

## 2026-10-23 PR #154 Marketplace follow-up (logo tile, corner favourite) — merged `9d4c476`, deployed

Squash-merged after the full hosted gate on head `4e21e38` (run 39871878678: scope, verify, layout lock 728 passed / 16 skipped / 0 failed, Workers Builds). Cloudflare Workers Build `5b831d60-a692-4a15-9dee-ea3f9c690796` succeeded, Version ID `1881b5b7-118b-4b34-a278-ddb034df74d6`. Production verification (read-only GitHub Actions run 39873759891 against `https://www.rlgo.net`, official Playwright image): 30/30 passed — Chromium desktop, WebKit iPhone and iPad emulation at 320/375/390/430/820/1280/1440 px × ckb/ar/en (no overflow, equal rail tiles, aligned cards, two-line meta, hosts not cut, card logos at full size ≥ 10 px, 44 px favourite badge not covering logos, request store row and equal switch) plus the Chromium/Firefox 360 px store tests. Earlier PR #153 (docs only) built `e5e8ee34` / Version `677e21d3`. Active-at-100% not verified (no deployments access). Rollback pointer: `main` `a3066ed`. [Evidence](../verification/marketplace-refinement-20261022.md).

## 2026-10-22 PR #152 Marketplace refinement — merged `30011be`, deployed

Squash-merged after the full hosted gate on head `267f537` (run 39863179609: scope, verify, layout lock 726 passed / 16 skipped / 0 failed, Workers Builds). `main` @ `30011be`: scope, verify, layout lock (726/16/0) all success. Cloudflare Workers Build `3c949399-f21a-4760-a537-b0aca02212fa` succeeded, Version ID `3cb56beb-8826-4e83-908b-04cf52cdcfb4` (from the check output). Live (Firecrawl, `maxAge: 0`): `/stores?lang=en&country=DE` 200 with the normalised rail logo sizes and the two-line country/host meta; `/stores/request?store=zalando-it&lang=ckb` 200 with the store logo row (`zalando.it`) and the equal buy/ship switch. Active-at-100% not verified (the Cloudflare connector returns no deployments). Rollback pointer: previous `main` `499b48d`. [Evidence](../verification/marketplace-refinement-20261022.md).

## 2026-10-22 PR #150 European stores directory — merged `d26efeb`, deployed

Squash-merged after the full hosted gate on head `a6dc806` (run 39821232416: scope, verify, layout lock 720/16 skipped/0 failed, Workers Builds). `main` run 39823755324 all green. Cloudflare Workers Build `a5e35c83-a0e8-4110-991c-1acb74aeb90c` succeeded; live `/stores` serves the new directory (ckb/ar/en, mobile/desktop) and `/stores/request?store=zalando-it` shows `zalando.it`. Active version ID not readable by the agent (no deployments API). Rollback pointer: previous `main` `53d863c`. [Evidence](../verification/european-stores-20261022.md).

## 2026-10-18 PR #118 merged, production build FAILED (not deployed)

[PR #118](https://github.com/rebar9988-max/rega-cargo/pull/118) (weight/size digit input) merged as `675c644` on the owner's chat instruction, on the local gate (decisions.md 2026-10-18). The existing Cloudflare Workers Build `be61d4c3-e649-457a-a714-f772f9936c79` for that commit finished with **failure** (check run 117625164795, started and completed 08:10:18 UTC; GitHub shows no log or annotation). Production was not changed by it: live `/quote` still rejects Arabic-Indic digits and `main`'s previous release `dc5bec0` (Build `a3ec9012`, Version `1bf425b0-b566-4c9f-a47e-c9062bb10e8a`) stays what the last successful build produced. Reproduction: a fresh clone of `675c644` passes `npm ci`, `npm run build` (empty DATABASE_URL, `WORKERS_CI_BRANCH=main`), `npm run release:check` and `wrangler deploy --dry-run`. Read-only check of the production `cargo` database: `_migrations` is applied through `0016` and the repo has no newer migration, so the migration step is a no-op. Cause therefore unknown from here (Cloudflare build log is not readable by the agent). Owner action if the next build also fails: open the build in the Cloudflare dashboard (Workers & Pages > rega-cargo > Builds > `be61d4c3`) and read the failing step.

**Resolved (2026-10-18 08:14 UTC):** the next push to `main` (docs-only PR #119, `57d4121`) built successfully: Build `74e026c6`, Version ID `e3ab56d5-c74b-4317-9c63-c254af2a39cd` (from the `Workers Builds: rega-cargo` check run; active-at-100% not verified by the agent). The failure of `be61d4c3` was therefore transient and its cause remains unknown. Live read-only checks after that build: `/quote` weight accepts `3.2`, `3,2` and the Arabic-Indic / Persian spellings of 3.2 in en and ckb, still refuses `0`, `70.1` and `abc`; 78 functional flows (320/390/1440 px, ckb/en) 0 failures; 78 route loads all 200 with correct `lang`/`dir`; 96 loads with 0 console, page or HTTP >= 400 errors; the `RL_LIMIT` binding still refuses after about 20 calls a minute. Not run: Firefox, WebKit, official-image layout lock. Docs-only follow-ups can build an identical app; query the current version before operating.

## 2026-10-18 PR #115 release (six code-defect fixes)

[PR #115](https://github.com/rebar9988-max/rega-cargo/pull/115) merged as `56e53f2` on the owner's chat instruction, on the local gate (decisions.md 2026-10-18). Existing Cloudflare Builds `6cedf284` succeeded, Version ID `c0c4f5a6-441d-4162-9d53-9b3f837316a0` (from the `Workers Builds: rega-cargo` check run; the agent's Cloudflare token is DNS-scoped, so "active at 100%" is **not** verified directly). `main` head stayed `56e53f2` when checked. Hosted Actions fail in seconds with the billing annotation (I-7): not code failures, not a pass. Live read-only checks after the build: 78 route loads (13 routes x ckb/ar/en x 390/1440) all 200, no overflow, `lang`/`dir="rtl"` correct; 96 loads with 0 console errors, 0 page errors, 0 HTTP >= 400; `rlgo.net` and `http://www` 301 to `https://www.rlgo.net`, legacy workers.dev 404; banned searches (vodka, cheap beer, Zigaretten, جگەرە, vape, wine) render 0 store cards and no product links in ckb and en. The fixes are server-side (quote signature, request payload, compliance matcher/cache, tracking events, quote statements), so live proof of them is the regression tests plus the identical built bundle, not a browser probe; no signed-in or mutating request was sent to production. Not run: Firefox, WebKit, official-image layout lock. Docs-only follow-ups can build an identical app; query the current version before operating. [Report](../verification/code-defects-20261017.md).

## 2026-10-16 PR #111 release (search placeholder at narrow widths, dark hero contrast)

[PR #111](https://github.com/rebar9988-max/rega-cargo/pull/111) merged as `d96c4a8` on the owner's chat instruction, on the local gate (decisions.md 2026-10-16). Existing Cloudflare Builds `f276441a` succeeded, Version ID `63811e37-a1b7-4f30-8fc9-600331d5bc1b` (from the `Workers Builds: rega-cargo` check run; the agent's Cloudflare token is DNS-scoped and a Workers API read was refused, so "active at 100%" is **not** verified directly). `main` head stayed `d96c4a8` when checked. Hosted Actions `verify`/`scope` fail in 3 s with the billing annotation (I-7); not code failures and not a pass. Live read-only checks after the build: home search placeholder transparent at 360/390 px and visible at 430 px+ (pill 86/116/156 px, still a tap target); dark-mode hero eyebrow min contrast 5.10:1 (360) / 7.00:1 (1440) in ckb, 6.58/8.21 ar, 5.10/6.12 en; 78 route loads (13 routes x ckb/ar/en x 390/1440) all 200, no overflow, `lang`/`dir="rtl"` correct; 96 loads with 0 console errors, 0 page errors, 0 HTTP >= 400; `rlgo.net` and `http://www` 301 to `https://www.rlgo.net`, legacy workers.dev 404. Not run: Firefox, WebKit, official-image layout lock, pixel baselines (stale). Docs-only follow-ups can build an identical app; query the current version before operating. [Report](../verification/final-hardening-20261016.md).

## 2026-10-16 PR #109 release (Bring For Me draft-label hit area)

[PR #109](https://github.com/rebar9988-max/rega-cargo/pull/109) merged as `a406006` on the owner's chat instruction, on the local gate (decisions.md 2026-10-16). Existing Cloudflare Builds `06a5f699` succeeded, Version ID `dd667bef-0fcf-4210-b8a3-0da8779a9976` (from the `Workers Builds: rega-cargo` check run; no Cloudflare API access from the agent, so "active at 100%" is **not** verified directly). `main` head stayed `a406006` when checked, so no later commit superseded it. Hosted Actions `verify`/`scope` failed in 3 s with the billing annotation (I-7), `layout lock` skipped: not code failures and not a pass. Live read-only checks after the build: Bring For Me draft label 50 px in ckb/ar/en at 390 and 1440 px, page heights equal the pre-deploy values; 78 loads (13 routes x ckb/ar/en x 390/1440) all 200, no horizontal overflow, `lang` = locale, `dir="rtl"`, no page errors; `rlgo.net` and `http://www` 301 to `https://www.rlgo.net`, legacy workers.dev 404. Not run: official-image layout lock, pixel baselines (stale), WebKit. Follow-up docs-only merges can build an identical app; query the current version before operating. [Report](../verification/ui-touch-targets-20261016.md).

## 2026-10-15 CI/CD audit (no deployment)

Verified state, invariants and owner actions: [runbook](../operations/cicd.md). Production `4a48cd8c` = `main` `5d66eee` (Workers Builds `b8e80818`). PR branch build `11b23adc` on `c0d7521`: success, no Version ID, no Preview URL. Hosted Actions still blocked by billing (annotation verified). Code change: migration gate (I-13). Not changed: workflow, `wrangler.jsonc`, build/deploy commands, Builds settings, secrets, domains, database.

## 2026-10-14 five-improvement beta release

PR #95 normal merge 8ae779f. Existing Cloudflare main Build 85d441c9-91a3-46f3-a9cf-246a8f5dd5ee succeeded; application Worker 1a514fed-3352-450b-9597-f3cac9f70a3e at 100%, deployment 31c582de-bdd1-453c-82fe-26d8eec48d1d, 13:09:57 UTC. New deploy command includes release:check; beta exception is owner-authorized, public gate stays strict. Migration 0015 applied atomically; unchanged business counts/no grants. Four secrets, Hyperdrive, AI cap, canonical domains and closed previews preserved. 12 customer + 3 security/track cases passed across final separate runs. Rollback Worker baseline 0f6e2dd7; preserve additive schema/data. No hosted Actions/positive owner/OTP/log verification claim. Documentation-only follow-up may produce an identical-app Worker version. [Evidence](../verification/rl-five-improvements-20261013.md).


## 2026-10-14 owner-authorized beta rollout in progress

Owner supersedes the earlier missing-legal-content hold specifically for beta. Source policy permits incomplete facts only during beta; public release must require completion. Actual Neon dev migration/reapplication passed; production migration 0015 applied transactionally with existing record counts unchanged and no roles granted. Fresh source gate: 483 local unit/script passes, 4 existing skips; typecheck/lint/build/dry-run passed. Browser/merge/build verification continues. Rollback Worker baseline 0f6e2dd7; preserve additive schema and all data. [Evidence](../verification/rl-five-improvements-20261013.md).

## 2026-10-14 five-improvement candidate — release held

No merge, deployment, staging exposure, remote migration or production data write. User prohibits release when verified legal content is missing; business-approved.json remains blank. Candidate builds locally without a database connection; migration 0015 is isolated-tested only. Existing production read-only inspection: `0f6e2dd7-441a-4092-af4e-57715a4af7b3`, 100%, 07:16 UTC. Existing main auto-build invokes build/deploy directly, so do not merge the draft until the legal gate and owner/OTP verification are satisfied. [Evidence](../verification/rl-five-improvements-20261013.md).


Procedures (build, secrets, go-live, rollback): [DEPLOY.md](../../DEPLOY.md). Deploys, secret changes and rollbacks need **explicit owner approval** ([usage policy](../integrations/usage-policy.md)).

## CI
- Workflow `.github/workflows/quality.yml` "Cargo quality gate" on push/PR to `main` and manual dispatch.
- Job `verify`: `npm ci` → typecheck → `npm test` → lint → `npm run build` (`DATABASE_URL=''`) → `cf:dry-run`.
- Job `layout lock`: official `mcr.microsoft.com/playwright:v1.63.0-noble` image, Chromium + WebKit + Firefox (`firefox-premium-360`, no screenshots; the step sets `HOME=/root`); input `update_baselines` re-renders screenshots (artifact `layout-report`).
- Job `scope` (PR #77): if a push/PR changes only `*.md` or `docs/`, `layout lock` is skipped; `verify` always runs; `workflow_dispatch` and unknown bases always render.
- Draft PRs skip CI until `ready_for_review`. A newer push to the same PR cancels its older run; `main` pushes and manual runs use a per-run concurrency group and are never cancelled.
- No deployment job in GitHub Actions. **Verified 2026-10-13:** existing Cloudflare Builds is now connected to `rega-cargo`/this GitHub repo; production main auto-build uses `npm run build` + `npx wrangler deploy`, with no build env vars. Trigger `4b2f7874-0d8a-45d4-85d5-c322060ef6a1` was created 2026-10-12 21:55. No configuration change by this session.

## 2026-10-14 R&L AI production release

Owner explicitly authorized implementation through deployment/live verification. PR #92 normally merged as `481bfeb`; no force/admin bypass. Existing Cloudflare main Builds `7387019a-d152-469b-ba5b-73b861044aae` succeeded and deployed Worker `c87c162d-11e9-4ca7-86e4-f6eca4a600a6`, 100%, 06:57 UTC, deployment `253c3b8a-23a1-4891-932d-57fa012c263e`. Rollback baseline `5791d60b-76b4-448b-a922-0d4d928df592`. Bindings/secrets preserved, no migration or new infrastructure. Live entry, five shortcuts, refusals, one genuine planner call and one genuine vision call, mobile/desktop RTL, eight existing read-only routes and privacy-safe telemetry passed. Local full-gate details and honest limitations: [AI verification](../ai/rl-ai-verification-20261013.md). Hosted Actions remains blocked by account billing; the existing full local official-image gate policy was used. Documentation-only follow-up can produce a newer Worker with identical application source; always query current deployments.

## 2026-10-13 unified release checkpoint

PR #82 code `c6941ac`: local typecheck, 426 unit tests (4 existing skips), lint 0 errors/5 warnings, build with no DATABASE_URL, dry run and official-image no-update lock (432 pass / 12 skips / 0 fail) passed. Staging version `f04cd880-970e-4710-b98b-0638008952c5`, deployment `47fdfd40-b4bb-4503-83d3-7efeb493df7b`, 100%, via existing Workers API; 57 browser cases and 30 axe checks passed. Static headers, secrets, bindings, routes and DO namespaces preserved. PR #82 merged normally as `04ada22`; production automatic Cloudflare Builds `d964e56c` succeeded (migration skipped, startup 9ms). Worker `fff69ec5`, deployment `6ccf3e09`, 100%, 06:20 UTC: 57 browser cases and 30 axe checks passed. API production-upload guard stopped before writing because the automatic rollout had already completed. Cloudflare Builds preview `013e0da9` failed fetching the private repository at 05:54 before build; do not call it a code failure or a passing hosted gate.

## 2026-10-13 infrastructure recovery (no Worker code release)

Production Hyperdrive origin repointed to verified `old-cherry-79292410/cargo` using the existing authorized connected API. Original credentials available during the recovery for rollback. No migrations, data writes, project deletion, auth changes. Existing fallback secret then coordinated to cargo: secret-only production version `2db4fb28-b170-4c6c-bea4-d3b75db3b19a`, 100%, 05:20 UTC; app code remains main `248fe11`. Prior configuration/version is `1ec140d1`. Real public market now renders filters/empty state. The previous snapshot below is historical.

## Release log (append newest first; verify with `GET .../workers/scripts/<name>/deployments`)

| When (UTC) | Worker | Version | Notes |
|---|---|---|---|
| 2026-10-22 23:44 | `rega-cargo` | `1881b5b7` | PR #154 -> main `9d4c476` (logo tile, corner favourite); Cloudflare Builds `5b831d60` succeeded; live run 39873759891 30/30; active-at-100% not verified |
| 2026-10-22 22:42 | `rega-cargo` | `677e21d3` | PR #153 -> main `a3066ed` (docs only, same app as `3cb56beb`); Cloudflare Builds `e5e8ee34` succeeded |
| 2026-10-22 22:27 | `rega-cargo` | `3cb56beb` | PR #152 -> main `30011be` (Marketplace refinement); Cloudflare Builds `3c949399` succeeded; live checks above; active-at-100% not verified |
| 2026-10-18 08:14 | `rega-cargo` | `e3ab56d5` | `main` `57d4121` includes PR #118 (digit input); Cloudflare Builds `74e026c6` succeeded after `be61d4c3` (for `675c644`) failed transiently; live checks above; active-at-100% not verified |
| 2026-10-18 06:40 | `rega-cargo` | `c0c4f5a6` | PR #115 -> main `56e53f2` (six code-defect fixes); Cloudflare Builds `6cedf284` succeeded; live checks above; active-at-100% not verified |
| 2026-10-16 13:17 | `rega-cargo` | `63811e37` | PR #111 -> main `d96c4a8` (ref-home.css: narrow search placeholder, dark hero glow); Cloudflare Builds `f276441a` succeeded; live checks above; active-at-100% not verified |
| 2026-10-16 12:09 | `rega-cargo` | `dd667bef` | PR #109 -> main `a406006` (one Bring For Me label class); Cloudflare Builds `06a5f699` succeeded; live checks above; active-at-100% not verified (no Cloudflare API access) |
| 2026-10-14 20:54 | `rega-cargo` | (not queried) | Reference homepage, PR #100 → main `fb1bf7b`; existing Cloudflare Builds deployed it (live `sw.js` `rl-sw-v13`). Live read-only checks: 16 routes 200, no overflow/console/network errors at six widths, interactions OK. Hosted CI blocked (I-7), local gate only; `/` screenshot baselines stale. [Evidence](../implementation/RL_DESIGN_PROGRESS.md) |
| 2026-10-13 06:20 | `rega-cargo` | `fff69ec5` | Initial unified UI release, main `04ada22` / PR #82; Cloudflare Builds `d964e56c` successful, 100%, startup 9ms, 57 browser cases and 30 axe checks passed. Correct cargo DB binding/fallback preserved; no schema/data writes. Rollback `2db4fb28` retains the recovered database configuration. Subsequent preview/configuration follow-up can produce another version of the same UI; verify live deployments before acting |
| 2026-10-12 21:04 | `rega-cargo` | `2e724d37` | **Historical production release.** `main` @ `bd03131` (PR #78, header category strip), `--message "bd03131 PR #78: header category strip"`; owner instruction in chat ("deploying بكە"). Staging `ca679d77` first (20 routes 200; Playwright 263 passed, 1 = known I-9 race, filters dialog 5/5 after load). Gate: typecheck, lint 0 errors, `npm test` 417/0, build, bundle 4807.53 KiB, official-image layout lock 387 passed / 12 skipped on the identical tree (`9886af3`). Hosted CI not started (billing, I-7); `main` has no protection/required checks. Verified on production: 20 routes 200, `/api/ai/status` enabled, banned searches vodka/cigarettes/vape/pork bacon 0 results, legacy host 301, Playwright 264 passed / 9 skipped / 0 failed, no horizontal overflow at 390/820/1280. Worker logs NOT checked (I-2). Rollback: `12dcd05e` |
| 2026-10-12 19:05 | `rega-cargo` | `12dcd05e` | Superseded by `2e724d37`. `main` @ `3c7ad5a` (PR #72, shipping/bazaar separation); entry added retroactively from `wrangler deployments list` |
| 2026-10-12 18:37 | `rega-cargo` | `4242774e` | **Historical production release.** `main` @ `a7ee020` (PR #75, Nitro 3.0.260903-beta); staging `6b19ca0b` first. Source delta from `5a2c2ecc` = `package.json` + lockfile only. `npm audit` 0 vulnerabilities (was 5 high). Verified on production: 18 routes 200, banned search `vodka`/`vape` 0 results, CLS `/stores/request` 0.001/0.000, product-link valid/SSRF/banned cases, security headers unchanged, Playwright geometry 142 passed / 3 skipped. Worker logs were NOT checked (token lacks observability scope, I-2). Reduced gate as in decisions.md. Rollback: `5a2c2ecc` |
| 2026-10-12 18:11 | `rega-cargo` | `5a2c2ecc` | Superseded by `4242774e`; was production. `main` @ `361f954` (PR #57 merge); staging `ebfd4c86` first. Source delta from `853e698b` = 6 files (product-link flag stamped on `<html>`, announcement `<section>`). Verified on production: CLS `/stores/request` 0.261/0.267 -> 0.001/0.000 (en/ckb, 390px, throttled), 17 routes 200, banned search `vodka`/`vape` 0 results, product-link valid/SSRF/banned cases, axe 0 violations over 112 pages (ckb,en x 14 pages x light/dark x phone/desktop), Playwright geometry 142 passed / 3 skipped on production. Gate before merge was the reduced local one (decisions.md 2026-10-12). Rollback: `853e698b` |
| 2026-10-12 06:47 | `rega-cargo` | `853e698b` | Superseded by `5a2c2ecc`; was production. `main` @ `9ba82e9` (PR #60 merge), `--message "9ba82e9 PR #60"`; smoke + browser check passed; `wrangler tail` 63/63 ok, no exceptions; only the known I-1/I-6 log errors |
| 2026-10-11 15:28 | `rega-cargo` | `10723cf0` | Superseded by `853e698b` (was production, verified 15:36). Another session; source commit not recorded; `/market` still fails (I-1) |
| 2026-10-11 15:11 | `rega-cargo` | `7b92d650` | Source commit not recorded; `/market` failed (I-1) |
| 2026-10-11 15:02 | `rega-cargo-staging` | `4eac3268` | PR #60 branch at `9f81391` (hero card + tracking entry); all required routes 200 on staging afterwards |
| 2026-10-11 10:45 | `rega-cargo` | `c20d050d` | Source commit not recorded |
| 2026-10-11 10:26 | `rega-cargo` | `af8ee256` | PR #58 module-scope fix |
| 2026-10-11 10:05 | `rega-cargo` | `55cc4430` | First Hyperdrive binding; crashed on global-scope read |
| 2026-10-11 09:42 | `rega-cargo` | `fef8d4c2` | Before Hyperdrive |

Gap: deploys don't record the Git SHA. When deploying, add `--message "<sha>"` (shows as `workers/message`) and log the row here.

## Post-deploy verification checklist
1. Required routes 200 on https://cargo.regaplatform.com (AGENTS.md list), `<html lang dir>` correct.
2. `/api/ai/status` → enabled; `/market` renders data, not the error state.
3. `npx wrangler tail rega-cargo` — no exceptions / `exceededCpu`.
4. Neon counters move on `old-cherry-79292410/cargo` only.

## Which database does production use? (read-only recipe)
Hyperdrive origins are not readable with the agent token, so measure instead:
1. Neon `run_sql` on each candidate: `select datname, xact_commit, xact_rollback from pg_stat_database where datname not like 'template%'`.
2. Send 5–6 uncached GETs: `https://cargo.regaplatform.com/market?q=probe<random>&category=&brand=&min=&max=&stock=&sort=price&page=1&saved=`.
3. Re-run step 1. The database whose counters move is the target (failing queries raise `xact_rollback`).
4. In parallel `timeout 90 npx wrangler tail rega-cargo --format json` shows the query errors.
Healthy: only `old-cherry-79292410/cargo` moves, with commits not rollbacks, and `/market` renders without its error state.

## Rollback
`npx wrangler deployments list --name rega-cargo` → `npx wrangler rollback <version-id> --name rega-cargo` (owner approval). Rolling back before the legacy-host wrapper re-exposes the old workers.dev host. DB: forward-only migrations; take a Neon branch/snapshot before migrating.

Follow-up `ff1c6e0`: staging `0dd47819-60be-488f-9053-13008366da44`, deployment `dd3ddfef-205b-44f1-b2f0-022f8887909a`, startup 13ms; existing catalogue regression 3 consecutive passes. This fixes the proven first-click hydration race and missing branch-preview configuration; full lock passed 437 / 16 intentional skips / 0 failed; follow-up merge/rollout pending. Main deployment remains automatic.

## 2026-10-13 critical domain/WebKit staging checkpoint

PR #89 app commit `35c4547`: existing staging Worker `75511c45-4f5e-4081-8d02-8edc3a777379`, deployment `b4c68270`, 100%, 11:06 UTC. Cloudflare build `15bd6fa6` succeeded via a temporary trigger scoped to the existing staging Worker/repository/credential, then that trigger was removed. No Worker identity guard bypass, database migration or new service/credential. Production rollback baseline: `db08bc5b-31d3-460f-b7ea-7fdf9b0eb750` (queried live before rollout). [Validation and full report](../verification/rlgo-domain-20261013.md).

## 2026-10-13 critical domain/WebKit production release

PR #89 merged `4465ba7`; build `ed9dc719` succeeded, migration skipped, startup 9ms. Worker `ddde9ad1-6555-4ee4-afe4-b7ac5043efcc`, deployment `b5bed8a3`, 100%, 11:27 UTC. Verified actual production: 40 browser cases, 6 delayed/repeated/scroll rendering regressions, 2 slow-network cases, 31 page/API/asset/redirect probes, 2 v11→v12 cache recovery checks; zero unexpected browser/asset errors. Apex/HTTP GET 301 and POST 308 go directly to www with path/query retained. No rollback needed; baseline `db08bc5b` remains available. This docs-only update may produce an identical-code version through existing auto-builds; re-query live deployments before acting. [Full evidence and limitations](../verification/rlgo-domain-20261013.md).

## 2026-10-13 domain exclusivity

11:48 UTC routing-only closure: first disabled rega-cargo-staging workers.dev and version previews and verified 404 with www 200; disabled R&L Builds previews, production workers.dev and version previews; detached cargo.regaplatform.com (managed DNS removed). Application version remains 66c196ad-5656-4966-b69b-29b8d0a7fde9 at this checkpoint. Existing native previews have no routable URLs. Canonical/apex and separate REGA domain attachments preserved. Source persistence passed the full local official-image gate: 432 unit tests/4 skips, 455 layout tests/16 skips, zero failures. Production and staging dry-runs/startup passed. Source persistence: [PR #91](https://github.com/rebar9988-max/rega-cargo/pull/91), using normal merge and the existing automatic main deployment.

## R&L AI ownership and verification — 2026-10-13

**No R&L AI deployment performed.** Production baseline https://www.rlgo.net `/` and `/ai` returned 200, existing homepage link/camera/estimate visible. Release blocked by Actions billing, absent Cloudflare authentication and denied protection/deployment inspection. No public staging/preview, infrastructure, secrets, database, billing or branch protections changed. Full local gate result is recorded in the verification report, not presumed CI success. See [verification report](../ai/rl-ai-verification-20261013.md).

Release preflight update: existing authenticated Cloudflare connector resolves the direct-CLI credential gap. Verified R&L main Builds trigger and rollback version `5791d60b`, no concurrent build. GitHub main branch resource reports `protected:false`. Hosted billing failure remains; the standing full local official-image gate policy applies. No release yet.

2026-10-14 release gate: final official-image full run 499 passed/16 existing skips/one unchanged navigation harness cancellation; its original case passed 3 consecutive no-retry confirmations without source change. Final affected AI/readiness/visual suite 72/72. Typecheck, 460 unit/security passes + 4 existing skips, lint 0 errors/5 existing warnings, build and dry run passed on the final application tree. [PR #92](https://github.com/rebar9988-max/rega-cargo/pull/92) ready for normal authorized merge after preflight. Hosted Actions is not green (billing); standing full local gate policy applies. No release performed yet.

The existing Cloudflare production trigger deploy command is now `npm run release:check && npx wrangler deploy` (build command unchanged). This closes the previously documented automatic-workflow omission: future public-stage releases cannot silently skip legal readiness. No secret/binding/branch preview/domain changed. The owner-approved beta stage satisfies this gate while retaining visible pending legal facts.

## 2026-10-18 silk continuation — read-only production check; no deploy

PR #122 was verified open, not merged. Direct Workers Deployments API reads at the beginning and during continuation show deployment `76830b0e-d0ed-422f-8b30-816eb631ec07`, version `0ca75d5a-1c08-4dc5-bbbb-12ef4bf545b0`, 100%, created 08:20:13 UTC. Public production serves the original static hero. The prepared original-silk animation is not released; separate #121 baseline approval and final hosted layout success remain prerequisites. No allocation, domain, binding, secret, database or deployment change. [Evidence](../verification/hero-silk-20261018.md).

## 2026-10-18 original silk production release — verified

Owner explicitly requested publication after the preview. Tested baseline prerequisite #121 merged as `96d9f15`; #122 final head `a479f06` passed hosted gate `39162395703` (507 unit/script passes, 4 skips; 651 browser/pixel/layout passes, 16 skips; no failures/flakes). Normal exact-head merge `f430d75`, 20:25:32 UTC. Existing Workers Build `5fb9e9c5-0ed4-4de9-a86b-d956a484ac5d` succeeded; matching version `b1ac11a9-fdc5-4a02-b123-ab3e723c0e9a` at 100%, deployment `12fba998-a67f-4a0d-a58d-58757e95cc3c`, 20:26:09 UTC, verified directly. Live motion/static fallback, stable foreground, four viewport samples and 13 public final-200 routes checked. Initial production browser resource errors and unchanged successful follow-up are retained honestly in the [release report](../verification/hero-silk-20261018.md). No runtime configuration/data change or rollback; immediate prior baseline-only version `20ffc4f4-0cf5-43f2-b623-cc61410bdf10`. A docs-only follow-up may deploy an identical app under another version.


## 2026-10-19 Visible silk preflight — no new deploy yet

Direct readback: deployment cdc299e2-71a3-4df8-90aa-0deebfffefa2, version 84f7890e-3536-4bed-bf63-3cd199f120dc at 100%. Main 2a0dfe5. Public browser confirms the renderer runs; repair is under test. No deployment/configuration mutation. [Evidence](../verification/hero-silk-20261019.md).


2026-10-19 verified outcome: PR #124 exact tested head fb79c2fb9770610860213adcbad454ffe9c2a3ad normally merged as 5faa822dede7d2fcf6ef78eac164b88f064e5932, 08:15:27 UTC. Hosted run 39219963680: 507 unit/script passes + 4 skips; 651 browser/pixel/layout passes + 16 skips, no failures/flakes. Existing main-only Build f5dd0b70-f630-4392-a2c5-5c053068f4b5 succeeded. Direct API allocation: version 788eccf7-99bd-4cd7-aeaa-6f2787abe05f at 100%, deployment fe84421d-0c7c-4fb8-8729-31480304b23d, 08:18:08 UTC. Real public focused suite 15/15 passed, four viewport/cadence/fallback samples and 13 public final-200 routes verified. Existing controlled SW client reloads the new script and draws 90 frames/3sec. No data/config/domain/binding/secret mutation or rollback. Previous version 84f7890e-3536-4bed-bf63-3cd199f120dc is the rollback reference. [Evidence](../verification/hero-silk-20261019.md).


## 2026-10-19 Original artwork restored during mobile repair

Workers Deployments API restored previously verified main-built static version 20ffc4f4-0cf5-43f2-b623-cc61410bdf10 at 100%, deployment ecf64c82-7d11-4bc1-8335-a4d5b4ec03e6, 08:30:03 UTC. Public phone check: 200, original hero-art.webp, zero animation canvases. Main ddcd005 remains unchanged; source repair is not yet deployed. No data/auth/binding/secret/domain/migration change. [Evidence](../verification/hero-silk-mobile-20261019.md).


2026-10-19 verified mobile outcome: Verified mobile repair: #127 integrated head 5633f6c9c836e001cb2a6422c62c99c343e88f5b passed gate 39303885139 (517 unit/script passes + 4 skips; 712 clean browser/pixel/layout passes + 2 configured successful retries + 16 skips). Normal merge 8d4d33afb92367f8c402b2ae90f10fdec2bdf91c, 18:47:36 UTC. Main Build d4241c56-e079-4da0-86f2-a8b9be92c7ba succeeded. Direct API: version 913d6dd4-38f7-4a7b-91c9-305c99052dea at 100%, deployment 10627313-c848-4e58-9a34-18fef03ddb03, 18:48:18 UTC. Public Chromium 24/24 + WebKit retina 8/8, cached-client reload, four viewport samples and 13 final-200 routes verified. Original photo/product colours and layout preserved. No owner activation, data/config/binding/secret/domain/migration mutation by this task. [Evidence](../verification/hero-silk-mobile-20261019.md).


2026-10-19 email OTP release: PR #131 normal merge `e0778e1` ~19:48 UTC (hosted scope/verify/layout lock/Workers Builds success on head `63ad833`). Production serves the new route ~1 min later (`/api/auth/rl-email/status` → available). Version ID/allocation not readable from this session (DNS-scoped Cloudflare token). DB: `0018_email_codes.sql` applied by hand to `old-cherry-79292410/cargo` after Neon branch `backup-before-0018-email-codes-20261019`; counts unchanged. No binding/var/secret/domain change in `wrangler.jsonc`. [Evidence](../verification/email-otp-20261019.md).

2026-10-20 mobile bottom nav on the homepage: PR #132 normal merge `8a06f23`; Workers Builds Build `9db330d7-6e0b-4bc8-bf92-daa5db548436` succeeded, Version `d7c15754-0e98-4473-9500-7d82b706ef6f` (allocation not readable from this session). `layout lock` on `main` is expected red on stale phone/tablet `/` baselines until they are re-rendered and committed (see progress.md). Live check limited to a public text fetch: the five tab links render in the expected position; fixed positioning and iPhone Safari behaviour not verified.

## 2026-10-23 — PR #165 admin link + WebKit module recovery

`main` `020d39b`; Workers Build `926c71c5-b491-4166-b6f0-f56d8a9d06b3` succeeded, Version `445da8ad-0d25-4cba-8778-0b903042c75b`. Gate on PR head: scope/verify/layout lock (751/16/0) green. Live `/market` and `/stores` verified (see [report](../verification/admin-link-webkit-nav-20261023.md)); version allocation not readable from the session.

## 2026-10-24 — #164 store discovery closeout and allocation verification

#164 `34d5463` merged after strict gate 39961137799 (742/16 skipped/0 failed), deployed
2026-10-23 13:44 UTC as Version `5b6b976c`. Current main `193dc8e` includes #165 and
#166. Its Workers Builds `9e058054-7318-4f77-a2f3-1d69949fb5ac` succeeded. Read-only
Cloudflare Deployments API confirms deployment `d130320b-79e9-4904-bea4-1ab4e203335e`,
Version `13b74c75-3728-4333-92e4-a7aa8723e4f0`, **100% traffic**, created 2026-10-23
18:20:14 UTC. This replaces the earlier session-specific "allocation unverified" status.
Production browser proof: 35/35 passed (26 Chromium/Firefox journeys + 9 WebKit iPhone/iPad and Chromium desktop cases; run 40106077322). No deployment/settings/data mutation needed.
[evidence](../verification/store-discovery-20261023.md).
# 2026-11-29 — Admin dashboard overview (no release)

The R&L `/admin` dashboard update is on branch `codex/admin-dashboard-overview-20261129`; no deploy or migration occurred. Local typecheck, lint (4 existing warnings), and `build:dev` passed; tests were not run. `/dr` sign-in and production remain unchanged. Review the draft PR before any merge/deploy.

## 2026-12-17 — Test App home migration, step 2 (PR #209)

Merge `9f3da61` on `main`; Workers Build `1a38ee64` succeeded, Version `2c0ee361-e04f-46bf-967f-efd4aa53f200` (traffic allocation not readable from this session). Live www.rlgo.net serves the new home (`.ta-home`, carousel, SW `rl-sw-v24`); 11 routes/assets 200; no horizontal overflow and no page errors at 320/390/768/1280 px in ckb/en/ar (the earlier 401 px overflow at 390 px is gone). PR CI: verify + scope green; layout lock red as on `main` before (pixel baselines predate the Test App design).

- 2026-12-17: PR #211 (squash `3724078`) — hanging garment rails for men/women/children (owner video). Owner approved the merge in chat. Workers Builds on `3724078`: success. Live check www.rlgo.net: `rl-hr` markup served, `sw.js` = `rl-sw-v25`, `/ta/garment-k-hoodie-cut.webp` 200, three rails rendered on a 390px phone. `verify`/`scope` passed; `layout lock` failed on stale home baselines (same pre-existing state as #206/#209; not a required check).
- 2026-12-17: PR #213 (squash `fe5315a`) — Test App desktop top navigation (≥1024 px, same five routes as the bottom bar) + box scanner (camera/typed code → `/track?id=`) + `/contact` 320 px overflow fix. Workers Builds on `fe5315a`: success (build `9725b197`, Version `55b26f4f-2de0-4014-a1f2-98105dd24020`; traffic allocation not readable from this session). Live www.rlgo.net: `sw.js` = `rl-sw-v26`, `.rl-ta-topnav`/`.rl-ta-scanbtn` served, 14 routes 200 (`/market` and `/stores/request` 307 → normalised query, then 200), `http://rlgo.net` 301 → https www; live Chromium check 20/20 (no horizontal overflow on 6 routes × 320–1440 px × ckb/en/ar, topnav only ≥1024 px, scanner typed code opens /track). `verify`/`scope` passed; `layout lock` main suite failed on the same pre-existing stale baselines/header constants and the hero-silk specs (hero replaced by the carousel in #209); its WebGL step hung >30 min and was cancelled.
- 2026-12-18: PR #221 (squash `2367124`) — Bring For Me hydration guard restored, Test App column (1180 px / 16 px), centred empty states, 44 px footer targets, footer clearance, layout lock aligned with the Test App design (366 baselines re-rendered and reviewed). PR CI on `7c8d7c4`: verify, scope and **layout lock green** (first green layout lock since #194). Workers Builds on `2367124`: success, Version `7ec6d4c8-9b22-447b-b018-33b95531a35c` (traffic allocation not readable from this session). Live www.rlgo.net: `sw.js` = `rl-sw-v33`; 13 routes 200; server HTML renders the Bring For Me URL field `disabled` until hydration and the live page enables it; empty states centred (ckb/en); every footer link ≥ 44 px; no horizontal overflow on /, /stores/request, /track, /contact at 320/390/820/1280 px.

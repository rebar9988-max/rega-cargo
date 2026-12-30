# R&L Cargo — Project memory index

Central memory for every Claude Code session on R&L Cargo. Entry point: [CLAUDE.md](CLAUDE.md).
Memory is a guide, not proof: **re-verify against code, GitHub and production before acting**.

- Primary production domain: https://www.rlgo.net (Cloudflare Worker `rega-cargo`); apex and HTTP variants redirect directly to canonical HTTPS www. Retired cargo.regaplatform.com detached; production workers.dev and version previews disabled.
- Staging: Worker `rega-cargo-staging` retained with no public URL; workers.dev and version previews disabled. Cloudflare Builds branch previews disabled.
- Repo: `rebar9988-max/rega-cargo`, default branch `main`
- Last memory update: **2026-10-24** (store discovery #164 release closeout; direct Cloudflare allocation and live browser verification). Continuation after PR #115/#116: see [current release evidence](docs/verification/release-hardening-20261018.md). Owner permits pending legal content during beta; public-stage release still requires completion. R&L AI permanent baseline remains intact.


## PERMANENT P0 RULE — REGA / R&L project isolation (owner instruction, 2026-10-22)

**REGA ≠ R&L. Never mix. Never silently switch. Always verify. Stop automatically on mismatch.** Full rule: `CLAUDE.md` / `AGENTS.md` section "PERMANENT P0 RULE — STRICT REGA / R&L PROJECT ISOLATION" (identical in both).
- PROJECT B — R&L Marketplace & Delivery: repository `rebar9988-max/rega-cargo`, production `https://www.rlgo.net`, Workers `rega-cargo` / `rega-cargo-staging`. **This repository.**
- PROJECT A — REGA Platform: repository `rebar9988-max/Rega`, production `https://www.regaplatform.com`, Workers `rega-platform` / `rega-ai-python`. A separate repository, database, Worker and domain set; `cargo.regaplatform.com` is a retired R&L host, never a valid target.
- Before any edit, migration, commit, PR, merge or deployment verify repository owner/name, git remote, branch, production domain and deployment configuration, and that every referenced PR, commit, CI run and Cloudflare resource belongs to this repository. A PR number or CI run ID alone never identifies a project.
- On any mismatch: STOP (fail closed), change nothing, show the Sorani error from the rule, report expected vs detected project, conflicting identifiers and operations already performed, and resume only after explicit owner confirmation.
- Enforced by `scripts/project-identity-guard.mjs` (read-only, no dependencies; `npm run guard:identity`), run first in `npm run deploy`, `npm run deploy:staging` and the `verify` job of `quality.yml`, and tested by `scripts/project-identity-guard.test.mjs` (part of `npm test`). Not covered: Cloudflare Workers Builds (no Actions/git context; its build also runs `db:migrate`) — verify its repository connection, Worker and database in Cloudflare.
- Never mix between the projects: code, database connections/migrations, Cloudflare Workers/bindings, environments, variables/secrets, branches/commits/PRs, CI/CD and run IDs, authentication, domains/routing, project memory/checkpoints, design/branding/assets.
- Status 2026-10-22: persisted on branch `claude/p0-project-isolation-guard-20261022` (PR, not yet merged; no application, UI, dependency, secret, database or Cloudflare change). Local gate run: see [progress.md](docs/project-memory/progress.md). **Next safe step:** confirm the hosted gate on the PR, merge normally, then run `npm run guard:identity` once from a clean `main` checkout and record it.

## Current state — trust, ordering and rate fixes, 2026-12-30

Branch `claude/trust-order-fixes-20261230`: guest requests on `/stores/request`, automatic dated EUR→IQD rate with owner override, honest empty marketplace, phone-friendly product editor, plain store names instead of logos, both services stated everywhere. **Next safe step:** owner decisions in [terms proposal](docs/operations/terms-complaints-proposal.md), `info@rlgo.net` route and WhatsApp number ([steps](docs/operations/contact-and-email.md)). Details: [progress.md](docs/project-memory/progress.md).

## Current state — unified model/size card, 2026-12-18

Branch `feat/unified-model-size-card`: homepage example and product-page model card are one unified card (owner video reference); size chart nominal; measurement inputs fixed. Local: typecheck, eslint, model-info + layout-lock tests pass. Layout baselines need a CI re-render (workflow_dispatch `update_baselines`). **Next safe step:** green gate on the PR, merge, verify live `www.rlgo.net` home card on a phone. Details: [progress.md](docs/project-memory/progress.md).

## Current state — Test App home migration step 2, 2026-12-17

Branch `claude/test-app-home-migration-20261217`: homepage rebuilt on the Test App's own markup/CSS (scoped `.ta-home`), header in Test App order, fashion rails men→women→kids with real women/kids photos, SW `rl-sw-v24`. Local gate: typecheck, lint (0 errors), `npm test` 808 pass/4 skip, production build; no overflow at 320–1280 px in ckb/en/ar. Remaining Test App parts and honest exclusions: [test-app-transfer-2026.md](docs/redesign/test-app-transfer-2026.md).

## Current state — owner CRM at /dr/crm, 2026-11-29

Owner request (2026-11-29): the same CRM as REGA, active in R&L. Branch `claude/rl-crm-20261129`. Owner-only (SUPER_ADMIN, authority re-read from `user_roles` on every call), one page `/dr/crm` with twelve sections (hash navigation), reached from `/admin` for the owner. Additive migration `0021_rl_crm.sql` (ten `crm_*` tables, immutable `crm_audit_log`, rollback in its header); code in `src/lib/crm/` (registry, pure rules, Postgres service, idempotent automation) and `src/components/crm/crm-console.tsx`. Automation: one Cron Trigger every 15 minutes (`wrangler.jsonc` `triggers.crons`, empty for staging, which has no database); the Worker `scheduled()` handler in `scripts/legacy-host.mjs` posts an HMAC-signed tick (key derived from the existing `BETTER_AUTH_SECRET`, no new secret) to `server/routes/api/internal/crm-cron.ts` (404 for anything unsigned). Jobs: seller and customer-request sync into customers/deals/tickets, ad expiry notices, task reminders, overdue invoices, daily/weekly/monthly reports, health check; each run is claimed by a unique `run_key`, retries back off 5 min to 6 h (max 5), a crashed run is taken over after 10 minutes. No AI, no paid service, no REGA code or data touched (the pure rules were ported by reading REGA read-only). Verified locally: 23 CRM tests (unit + database) against a real PostgreSQL 16 and the Worker wrapper tests; typecheck, lint, build and hosted CI: see the PR. `src/routeTree.gen.ts` was edited by hand for the new route (the build regenerates it identically in shape).

## Current state — R&L Business Control Center at `/dr` (2026-11-29, verification pending)

Owner request: make `/dr` the owner control center while preserving email sign-in and staff `/admin`; present actual CRM and shipment/delivery metrics only. Changes in progress add an owner-only overview to the existing `/dr` route, with responsive two-column mobile cards and seven-language copy. The CRM overview reads unarchived `shipment_requests` plus existing `delivery_requests` and `transport_requests`; status summaries have database-backed tests. Existing `/dr/crm` and its owner authorization remain. No migration, new service, dependency, financial ledger, cash movement, or FX rate was added: the existing database has no cashier ledger or market-rate source, so those must not be represented with invented balances/rates. Local verification: `npm test` 547 passed; typecheck and production build passed; lint 0 errors with 4 existing React Fast Refresh warnings. Browser layout run could not start in this environment (`uv_interface_addresses` system error), and the owner-authenticated production view is not verified. No deployment until hosted PR CI and production checks are confirmed. See [progress.md](docs/project-memory/progress.md).

## Current state — admin link and WebKit navigation recovery, 2026-10-23

Branch `claude/market-admin-link-ipad-nav-20261023`: (1) `/market` shows the Admin link only to approved admins (fail-closed server check; `/admin` was already refused server-side); (2) root cause of the flaky WebKit `unified.spec.ts` navigation test found and fixed in the product: a failed page module left the route error page (no header/bottom bar) because WebKit shares one failure message and reuses failed modules on reload; the error page now refreshes the page's modules and reloads (bounded, never after a navigation away). WebKit under load 352/0. [Report](docs/verification/admin-link-webkit-nav-20261023.md). **Released:** PR #165 `020d39b`; gate 751/16/0 (no flaky); Workers Build `926c71c5`, Version `445da8ad` (allocation unverified); live `/market` (en desktop, ckb phone) has no admin link and the live bundle carries the recovery code. **Next safe step:** none required; product pages unverifiable until real listings exist; Firefox/console covered by CI only.

## Current state — Marketplace refinement released, 2026-10-22

PR #152 (merged `30011be`): refinement of the existing `/stores` directory and `/stores/request` form per the owner's "existing UX audit" brief (refine, never rebuild). Even logo weight (`storeLogoSize`), aligned store cards (two-line country/host, RTL-correct), consistent quiet links, store logo row + equal buy/ship switch + system buttons on the request form. No journey/route/data/copy/brand change; 54 baselines re-rendered in the official image. [Report](docs/verification/marketplace-refinement-20261022.md). **Released:** gate green on PR head and `main` (layout lock 726/16/0); Workers Build `3c949399`, Version `3cb56beb`; live `/stores` and `/stores/request` serve the new code. **Closeout 2026-10-23:** final read-only production run 39911846868 59/59 (Chromium, Firefox, WebKit iPhone/iPad, 320–1440 px, ckb/ar/en, journey); store code unchanged through `8b97c45`; latest deployment Build `1ba36f12` / Version `59ac83f1`; traffic allocation UNVERIFIED; physical device not available; temp branch `claude/marketplace-live-verify-20261023` needs owner deletion (agent proxy 403); Firefox clamp ellipsis handled in PR #162 (parallel session). **Follow-up released 2026-10-23:** PR #154 (`9d4c476`) — full-width card logo tile, favourite as a corner badge, card logos max 80 px; gate 728/16/0; Build `5b831d60`, Version `1881b5b7`; read-only production run on www.rlgo.net 30/30 (Chromium, WebKit iPhone/iPad, Firefox; 320–1440 px × ckb/ar/en). No new UI strings were added, so no translation review is needed. **Next safe step:** optional check on a physical phone; active version allocation needs Cloudflare dashboard access; the never-merged branch `claude/marketplace-live-verify-20261023` can be deleted in GitHub (the agent proxy cannot delete branches).

## Current state — `/market` honest empty states, 2026-10-23

PR #156 (`b591f95`) released: empty catalogue shows the honest `marketEmpty` card without a useless filter form, filtered-empty keeps filters + reset, pager only with pages. Follow-up: empty-state text centred in Latin-script languages. PR #159 (`a9db4fa`) released: product-page offer facts readable in every language, stock labels translated, results under their action, not-found way back, titled `/market` error-state card. [Report](docs/verification/market-states-20261023.md).

## Current state — European stores directory released, 2026-10-22

Branch `claude/european-stores-directory-20261022`: `/stores` refined per the owner's Marketplace brief (countries DE/CH/IT/FR/GB, retailer rail, active filters, compact cards, official-site handoff with a return card). 19 verified country storefronts; Bring For Me enabled for all five countries via `BRING_FOR_ME_STORES` (owner instruction); `STORES` (search, R&L AI) unchanged. [Report](docs/verification/european-stores-20261022.md). **Released:** PR #150 merged `d26efeb`; gate green on PR head and `main`; Workers Build `a5e35c83` succeeded; live `/stores` verified in ckb/ar/en on mobile/desktop. **Next safe step:** native-speaker review of the new ckb/ku/ar/fa/tr directory strings (TODO translate-review); active version ID needs Cloudflare dashboard access.

## Current state — Bring For Me Phase 1 on a Draft PR, 2026-10-21

Branch `claude/bring-for-me-phase1-20261020` (Draft PR, not merged, not deployed): server-side order-by-link import, cart and automatic cost estimate with owner-editable settings, additive migration `0019_bring_for_me_phase1`. Verified locally: 131 new pure tests, 37 Postgres end-to-end tests, migration applied twice. Not verified: repo typecheck/lint/build/dry-run, PGLite, CI. **Next safe step:** run the hosted gate on the PR once billing allows, then merge only on green; the owner must have a SUPER_ADMIN and fill the settings before quotes work; UI screens still to be requested by the owner. [Report](docs/verification/bring-for-me-phase1-20261021.md).

## Current state — customer email OTP sign-in released, 2026-10-19

Gated pages offered only phone sign-in, which is closed (I-3), so nobody could sign in. [#131](https://github.com/rebar9988-max/rega-cargo/pull/131) (`63ad833`, merge `e0778e1`) adds customer email-code sign-in/registration via Resend (`no-reply@rlgo.net`) inside the existing Better Auth (native sessions; owner/admin/password identities refused). Additive migration `0018_email_codes` applied to production `old-cherry/cargo` after backup branch `backup-before-0018-email-codes-20261019`. Hosted gate green; live `/api/auth/rl-email/status` → available; real code to the authorized recipient **delivered** (Resend). Live code entry/session/logout not yet run (needs the inbox code); active Worker version not readable (DNS-only token). [Evidence](docs/verification/email-otp-20261019.md).

## Owner setup continuation — 2026-10-19

First legitimate SUPER_ADMIN setup is in progress, with no production grant or email-verification claim. Unpublished invitation-only work was reconciled with current main; independent GitHub owner/admin control matches the Cloudflare production repository connection. Final hosted gate, release and actual recipient activation are pending. [Evidence](docs/verification/first-owner-20261019.md). Preserve the released original silk and all existing architecture/AI identity.

## Current state — mobile silk repair released, 2026-10-19

Owner-reported mobile colour/highlight corruption and frozen motion prompted a verified static rollback, then isolated repair [#127](https://github.com/rebar9988-max/rega-cargo/pull/127). Exact integrated head passed gate 39303885139: 517 unit/script passes + 4 skips; 712 clean browser/pixel/layout passes, 2 successful configured retries in unchanged owner-denial cases and 16 skips, zero final failures. Normal merge `8d4d33a`; main Build `d4241c56` succeeded. Direct allocation: version `913d6dd4-38f7-4a7b-91c9-305c99052dea` at 100%, 18:48:18 UTC. Actual public Chromium 24/24 and retina WebKit 8/8 pass without retries; displayed product colour delta is exactly 0, silk changes visibly and cached-client reload works. Four public viewport samples and 13 final-200 routes verified. Original image/layout and separately merged #125 source are preserved; no owner action or data/config mutation by this task. [Evidence and native-hardware limits](docs/verification/hero-silk-mobile-20261019.md). Documentation-only builds may change the version while retaining this app.

## R&L AI owner-only permanent baseline (2026-10-14)

Owner explicitly reconfirmed: the approved R&L AI foundation must survive every unrelated R&L change; only a new explicit owner request for the affected AI change authorizes a baseline change. Broad redesign/refactor/upgrade requests are insufficient. Preserving bug/security maintenance remains allowed. Read the identical OWNER-ONLY R&L AI BASELINE rule in root AGENTS/CLAUDE and module AGENTS/README before editing. Regression checks pin the official identity, tool allowlist and approved Sorani welcome/refusal/shortcuts; CODEOWNERS also covers the governance entry points. These checks and review rules detect accidental drift, but are not technical immutability or enabled branch protection.

## R&L AI modernization checkpoint (2026-10-13)

Owner-authorized isolated work is on `codex/rl-ai-domain-lock-20261013`, based on `631549f`. Identity: **R&L AI — یاریدەدەری زیرەکی کڕیار**; strictly R&L Marketplace, Bring For Me, Delivery / Tracking support. Read [module rules](src/modules/rl-ai/AGENTS.md) and [ownership/contracts](src/modules/rl-ai/README.md) before modifying AI. These invariants need an explicit new owner instruction to change; ordinary preserving maintenance is allowed.

Source implementation adds the owned module, short typed responses, pre-inference scope refusal, injected-output rejection, public Marketplace read contract, seven-language welcome/chat and explicit image preview/removal/processing. Existing provider, auth, database, homepage and business implementations are preserved. Preliminary gate: typecheck/lint/build/dry-run pass; 460 unit/integration/security passes + 4 existing skips; 12 focused official-image browser passes; only 27 intentional `/ai` pixel baselines updated. Continuation 2026-10-14: full run exposed two AI-only WebKit hydration races; existing readiness hook now guards AI controls. Final affected official-image gate passed 72/72, no retries; final full run: 499 passed/16 existing skips/one unchanged WebKit navigation harness cancellation; its original case passed 3 consecutive unmodified runs without retries. All 500 unique required cases passed across final runs. [PR #92](https://github.com/rebar9988-max/rega-cargo/pull/92). [Evidence, changed-file map and exact release blockers](docs/ai/rl-ai-verification-20261013.md).

**Verified release 2026-10-14**: PR #92 normally merged as `481bfeb`; existing Cloudflare Builds `7387019a` succeeded, Worker `c87c162d-11e9-4ca7-86e4-f6eca4a600a6`, 100%, 06:57 UTC. Live entry/welcome/five shortcuts, Sorani/English refusals, approved workflow links, genuine planner and genuine photo inference passed. Eight existing routes returned 200, mobile/desktop had no overflow; privacy-safe telemetry showed no exception/5xx. Existing bindings/secrets retained; no migration or unrelated business changes. Hosted Actions remains blocked by billing; full local gate policy applied, no bypass. Native camera/OTP/private orders are not claimed; live CLS outlier 0.1175 followed by diagnostic/cold confirmations 0.0051 is documented. Documentation-only follow-ups can deploy an identical app; verify current Cloudflare version before operating. [Full production evidence and limitations](docs/ai/rl-ai-verification-20261013.md).

## Current checkpoint (2026-10-13)

- **Exclusive public domain:** owner requested old domains closed. At 11:48 UTC cargo attachment/DNS removed; production/staging workers.dev and version previews disabled; R&L Builds branch previews disabled. Twelve closed-endpoint checks returned 404; both public DNS resolvers confirmed retired cargo NXDOMAIN; ten browser cases and 31 canonical protocol checks passed. Full local official-image gate passed: 432 unit tests/4 skips and 455 layout/browser tests/16 skips, zero failures; source persistence tracked in [PR #91](https://github.com/rebar9988-max/rega-cargo/pull/91). [Evidence](docs/verification/rlgo-exclusive-domain-20261013.md).
- **Critical domain/WebKit repair:** PR #89 (`codex/rlgo-critical-domain-fix`), application commits `f06bfcb` + `35c4547`. Live WebKit scrolling reproduced blank content from `.rl-defer` / `content-visibility:auto`; paired same-document control restored paint. CSS optimization removed, SW cache bumped to v12, www/apex/HTTP routing and source canonical/auth/cache settings aligned. Staging `75511c45` passed 40 browser cases, two slow-network checks and the corrected WebKit regressions; full official-image lock completed with 449 direct passes, 6 passes on configured retries, 16 skips, no final failures. Final focused gate passed 45/45 without retry. PR #89 merged as `4465ba7`; production `ddde9ad1` at 11:27 UTC passed 40 browser cases, 6 paint/navigation cases, 2 slow checks, 31 protocol checks and 2 stale-cache recovery checks. No rollback needed; native iPhone/direct IPv6/real OTP remain unavailable. [Evidence and limitations](docs/verification/rlgo-domain-20261013.md).

- Unified modernization branch: `claude/unified-journeys-20261013`. Navigation, homepage, real market discovery, request disclosure/errors and Safari submission readiness implemented in PR #82; final local gate 426 unit tests + 432 browser tests passed (4/12 existing skips). Staging `f04cd880`: 57 browser cases, 30 axe checks passed. PR #82 merged as `04ada22`; production UI release `fff69ec5` passed 57 read-only browser cases and 30 axe checks. Follow-up `claude/verified-release-preview-20261013` fixes reproduced catalogue first-click loss and missing preview configuration; final local gate 427 unit / 437 browser tests passed; follow-up merge/rollout pending. [Audit, 20-reference matrix and verification](docs/redesign/unified-journeys-20261013.md).
- **P1 marketplace database recovered live:** authorized Hyperdrive origin update to verified `old-cherry-79292410/cargo`; `/market` now renders filters and the genuine empty state. No schema/data writes, migration, project deletion or auth change. Existing fallback `DATABASE_URL` was then coordinated to the same verified cargo connection (secret-only version `2db4fb28`, no application code change). All inspected customer/product/request counts zero. Production fallback secret update succeeded; no connection value was logged or stored in the repository.
- Verified initial unified UI release: Worker `fff69ec5-69e0-4df9-a92e-f7101deebf79`, 100%, 06:20 UTC, main `04ada22`; Cloudflare Builds `d964e56c` succeeded. Root/market/request/track/account/catalogue browser checks passed at 390/820/1280; native-review and phone-provider gaps remain. Configuration/memory follow-ups may create another version with the same UI; query live deployments before operating.
- Existing Cloudflare Builds was connected after the last memory checkpoint (trigger created 2026-10-12 21:55): auto-build `main`, `npm run build`, `npx wrangler deploy`; initial preview `013e0da9` failed fetching the repository, then main `d964e56c` built/deployed successfully. Feature retry built but needs the missing `previews` block (follow-up prepared). Workers API released staging without changing bindings/secrets/headers; local Wrangler has no authentication. No new infrastructure or token was created.
- GitHub main run `38309201291` still cannot start because of account billing; no required branch checks/protection on `main`. Follow the existing full local official-image gate before an authorized merge; never call hosted CI green.
- Phone OTP provider credentials remain missing. No real sign-in or authenticated production submission can be verified; security gates stay intact.

### Historical checkpoint (superseded where the current checkpoint above differs)


| Area | State | Evidence |
|---|---|---|
| Public pages | All AGENTS.md required routes return 200 (`/`, `/stores`, `?cat=`, `?fav=1`, `/stores/request`, `/quote`, `/ai`, legal pages); `<html lang="ckb" dir="rtl">` | `curl` against production, 15:36 |
| R&L AI | On (`/api/ai/status` → `{"enabled":true}`) | production |
| Live Worker version | `2e724d37`, deployed 2026-10-12 21:04 UTC from `main` @ `bd03131` (PR #78, header category strip); previous `12dcd05e` (PR #72, `3c7ad5a`) | `wrangler deploy` output, `wrangler deployments list` |
| **Production database** | **BROKEN — blocker (I-1).** The Worker queries `misty-recipe-03041407/neondb`, which only has `0002_market.sql`. `/market` renders its error state; logs: `column p.compliance_status does not exist`, `relation "prohibited_keywords" does not exist` | `7b92d650`: 6 probes, `misty/neondb` rollbacks 257→287; `10723cf0`: 4 probes, 334→340; `old-cherry/cargo` rollbacks 0 throughout; `wrangler tail` (7/7 requests) |
| Correct database | `old-cherry-79292410`, database `cargo`: 12/12 migrations (09:38 UTC), 8 compliance triggers, 378 banned keywords | Neon read-only SQL |
| Customer data | **None in either database** (0 products, users, requests, orders) — repointing loses nothing | `pg_stat_user_tables` on both |
| Hyperdrive config `795013d0…` | Origin cannot be read by agents (API and `wrangler hyperdrive get`: `Authentication error 10000`) | Cloudflare |
| Sign-in | Worker logs `auth is disabled (VITE_AUTH_ENABLED=false)`; Better Auth fails closed and phone codes cannot be sent, so nobody can sign in (I-3, I-6) | `wrangler tail` |
| GitHub Actions | **Running (2026-10-18).** I-7 resolved: `scope`, `verify` and `layout lock` start on real runners. PR #121 (tests/config/baselines only, open): layout lock 606 passed / 16 skipped / 0 failed on Chromium, WebKit and Firefox (`premium.spec.ts`). `main` has no required checks | run 39117144355; [report](docs/verification/ci-gates-20261018.md) |
| Production smoke (2026-10-12 06:48) | Live `853e698b`: all required routes 200, `<html lang="ckb" dir="rtl">`, `/api/ai/status` enabled, banned searches (vodka, cigarettes, vape, pork bacon) list nothing, legacy host 301; hero card + tracking card render at 360/390px light/dark in ckb/ar/en with no horizontal scroll; `wrangler tail` 63/63 ok | `curl`, Playwright, `wrangler tail` |
| Shipping/bazaar separation | PR #72 merged (`3c7ad5a`) and live since `12dcd05e` (19:05 UTC). Dedicated shipping page on `/quote`, catalogue-only `/stores`, no home calculator/service switch | [verification report](docs/redesign/shipping-separation.md) |
| Header category strip | PR #78 live (`2e724d37`): phones/tablets get a 64px brand-red header and a swipeable category strip under it; desktop unchanged. Verified on production 21:05–21:10 UTC: 20 routes 200, Playwright 264 passed / 9 skipped / 0 failed (all Chromium devices + 360px suite), no horizontal overflow at 390/820/1280 | [design.md](docs/project-memory/design.md) |
| Banned-products protection | Holds via the bundled list in `src/lib/compliance/rules.ts` | `wrangler tail`: "using bundled list" |

## Five-improvement beta production checkpoint (2026-10-14)

[PR #95](https://github.com/rebar9988-max/rega-cargo/pull/95) merged normally as `8ae779f`; existing Cloudflare main Build `85d441c9` succeeded, Worker `1a514fed-3352-450b-9597-f3cac9f70a3e`, 100%, 13:09:57 UTC. Secure opt-in drafts/reviewable email fallback, verified-content trust/complaint plumbing, unchanged transparent pricing, truthful tracking and bounded AI/token security maintenance are live. Branding/routes/one database/isolated AI baseline preserved. [Evidence](docs/verification/rl-five-improvements-20261013.md).

Owner explicitly permits incomplete legal content during beta; this supersedes the earlier release hold. Source release-policy.json permits that exception only at beta; public release still requires complete verified content. Existing Cloudflare trigger now runs release:check before deploy. Missing facts remain visibly pending, with no legal certification claim.

Production migration 0015 applied transactionally after existing Neon dev-branch validation/reapplication. Business record counts unchanged, no user/role grant. Fresh 483 unit/script passes (4 skips), local typecheck/lint/build/dry-run pass. Real production checks: 12 customer cases + 3 tracking/unauthenticated-denial cases passed across final separate runs, including mobile/desktop/WebKit. Environment gateway/harness corrections and the unchanged WebKit rerun are documented honestly. Ready Actions run 38569257495 failed before steps; no hosted-green claim. Real positive SUPER_ADMIN/OTP/native hardware verification remains unavailable; public privileges stay closed. Telemetry inspection was Forbidden, so no blanket runtime-log/zero-5xx claim.

## Reference homepage (2026-10-14)

Owner's homepage screenshot is live on `/` ([PR #100](https://github.com/rebar9988-max/rega-cargo/pull/100), main `fb1bf7b`, sw v13). Local gate only (Actions blocked, I-7); `/` screenshot baselines were stale until re-rendered in the official image (PR #121, 2026-10-18). Owner to decide: keyed white logo, tracking form removed from the home, CARE+ wording. [Details and live evidence](docs/implementation/RL_DESIGN_PROGRESS.md).

## UI/UX refinement (2026-10-14)

Presentation-only refinement of spacing, alignment and touch targets ([report](docs/verification/ui-refinement-20261014.md)). 15 measured issues fixed; Bring For Me draft checkbox left to draft PR #97; hero gradient contrast reported only. Screenshot baselines were re-rendered in the official image on 2026-10-18 (PR #121). Release state: see deployments.md.

## CI/CD audit (2026-10-15)

Verified: production `4a48cd8c` = `main` `5d66eee`; PR branch Workers Builds are non-deploying (build `11b23adc`: no Version ID, no Preview URL); hosted Actions blocked by billing; `main` cannot have required checks on GitHub Free; production workers.dev still redirects (I-14). Code fix: branch/CI builds can never migrate production (I-13). Read the [CI/CD runbook](docs/operations/cicd.md) before touching CI, Builds, `wrangler.jsonc` or migrations.

## Next safe continuation point

- Mobile bottom nav on the homepage (2026-10-20): **released** in #132 / `8a06f23` (Build `9db330d7`). **Resolved 2026-10-20:** the 24 stale phone/tablet snapshots (home pages +80 px, iPad search sheet, WebKit iPad language picker/search sheet) were re-rendered in the official Playwright image by the `update_baselines` dispatch (run 39492515054, since artifacts cannot be downloaded from the agent sandbox the dispatch run committed them to a branch through a temporary workflow step that was removed again) and merged tests-only in [PR #138](https://github.com/rebar9988-max/rega-cargo/pull/138) as `a9dd606`; `scope`, `verify` and `layout lock` (without `update_baselines`) passed on the PR head and on `main`, `Workers Builds: rega-cargo` succeeded. No application change. Still open: verify on a real phone at 320/375/390/430 px, the active Worker version (no Workers access). [Details](docs/project-memory/progress.md).

- Email OTP (2026-10-19): **released** in #131 / `e0778e1`. Next: complete a live code → session → refresh → sign-out run with the recipient inbox code and record it; native review of the new ckb/ku strings. [Evidence](docs/verification/email-otp-20261019.md).

- Mobile silk repair (2026-10-19): **released** in #127 / `8d4d33a` after the integrated gate; actual public Chromium/WebKit suites pass 32/32 with identical product colours. Preserve the repaired renderer and re-query live allocation before further work. Native hardware/field performance remains unclaimed. [Evidence](docs/verification/hero-silk-mobile-20261019.md).

- Hero original silk (2026-10-18): **released** in #122 / `f430d75`, after prerequisite #121 and the passing hosted gate. The original photograph supplies folds and stationary foreground; guarded 18/26-second motion, offscreen/tab pause and reduced-motion/static fallback verified on production. No native-device/field-performance claim. [Release and continuation](docs/verification/hero-silk-20261018.md).

- Weight/size digit input (2026-10-18): deployed by Build `74e026c6`, Version `e3ab56d5-c74b-4317-9c63-c254af2a39cd` after the first build `be61d4c3` failed transiently (cause unknown, log unreadable by the agent; see deployments.md). Verify the active Worker version in Cloudflare (agent has no Workers API access). Details: [report](docs/verification/digit-input-20261018.md). The OTP, rate-limit, review-notice and tenth-kilogram work is in `release-hardening-20261018.md` (another session). Drafts #87 and #98 touch the same files and need a rebase.
- 2026-10-18 owner-authorized continuation after #115/#116: OTP fixed-window resends, decimal-weight regressions, fail-closed limits and transactional review inbox implemented. [Verification and release state](docs/verification/release-hardening-20261018.md). Live Workers API access is now available; initial version `db58bc44-faef-4a0d-bbaf-5c4b16dca311` verified at 100%. This supersedes older session-specific statements that allocation cannot be checked. Real OTP provider and approved staff accounts are still absent.

- Code defect sweep (2026-10-17/18): [PR #115](https://github.com/rebar9988-max/rega-cargo/pull/115) merged `56e53f2`, Workers Builds `6cedf284`, Version `c0c4f5a6-441d-4162-9d53-9b3f837316a0`; live smoke checks passed. The four deferred policy items are now authorized by the 2026-10-18 continuation request (OTP, weight precision with unchanged pricing, fail-closed limits and review notices): [report](docs/verification/code-defects-20261017.md). Verify the active Worker version in Cloudflare (agent has no Workers API access).
- Final verification (2026-10-16, read-only): [report](docs/verification/final-verification-20261016.md). Open blockers: Cloudflare active version/traffic (needs Workers-scoped access; check `wrangler deployments list --name rega-cargo` for `3ca8f27e-...` or a later docs-only build), GitHub Actions billing (owner), Firefox/WebKit/official-image layout lock.
- Final hardening release (2026-10-16): [PR #111](https://github.com/rebar9988-max/rega-cargo/pull/111) merged `d96c4a8`, Workers Builds `f276441a`, Version `63811e37-a1b7-4f30-8fc9-600331d5bc1b`; live ckb/ar/en mobile+desktop, light/dark checks passed. Still owed: Firefox/WebKit, official-image layout lock and stale baseline re-render once Docker/Actions exist; verify the active Worker version and traffic in Cloudflare (agent has no Workers API access). [Report](docs/verification/final-hardening-20261016.md)
- UI touch-target release (2026-10-16): [PR #109](https://github.com/rebar9988-max/rega-cargo/pull/109) merged `a406006`, Workers Builds `06a5f699`, Version `dd667bef-0fcf-4210-b8a3-0da8779a9976`; live ckb/ar/en mobile+desktop checks passed. Still owed: official-image layout lock and stale baseline re-render once Actions/Docker exist; verify the active Worker version in Cloudflare (agent has no API access). [Report](docs/verification/ui-touch-targets-20261016.md).
- CI/CD (2026-10-15): owner actions in [runbook](docs/operations/cicd.md) §4 (billing, required checks, workers.dev). Confirm the PR Workers Builds check actually runs the tests (build log + a deliberately failing draft) before treating it as a test gate (build times varied 27–85 s, which proves nothing; the log is dashboard-only).

The five-improvement beta release is verified. Before official/public release: supply owner-verified legal/business content and approved multilingual policies, configure a working existing OTP delivery provider and identify/verify the exact owner account. Keep stage=beta while content is pending; stage=public restores the complete legal gate. Never seed an arbitrary SUPER_ADMIN or weaken authentication. Query latest production deployments after documentation-only builds.

- The critical domain/WebKit repair is released and verified (PR #89). Owner domain-exclusivity decision is now enforced in Cloudflare: only `https://www.rlgo.net` serves R&L; retired cargo DNS/domain and public staging/preview URLs are closed. Keep them closed; use isolated checks for staging. Preserve the apex/HTTP redirects and SW v12. Do not restore `content-visibility:auto` without the real viewport paint regression. Query current deployments before future releases; documentation-only builds may change the version ID. Native iPhone/direct IPv6/real OTP verification remains a clearly recorded follow-up, not a passed test.

- PR #72 is already merged/live. Continue the unified modernization release gate and existing Cloudflare Builds rollout; see [current verification](docs/redesign/unified-journeys-20261013.md).

1. **PR #121** (re-rendered layout baselines + Firefox project + two test-only fixes): CI green on its head; merge needs the owner's chat instruction and a decisions.md entry. After merging, confirm `scope`, `verify` and `layout lock` on the new `main` run. Never mark a billing-blocked check as passed if Actions stops again (I-7 history).
2. **Database (I-1 resolved)** — Hyperdrive and fallback now target verified cargo. Never migrate/delete the duplicate database. Old scope/approval blockers were superseded by current connected access and the owner's end-to-end authorization.
3. After the owner's change: run the verification recipe in [deployments.md](docs/project-memory/deployments.md) ("Which database does production use?") and the post-deploy checklist; record results here.
4. Open PRs — see [progress.md](docs/project-memory/progress.md).
5. PR #57 (CLS, `5a2c2ecc`) and PR #75 (Nitro, `4242774e`) are live, both merged on a reduced local gate (no official image, screenshots or WebKit: Docker has no reachable daemon in the agent environment; decisions.md). Open: I-9 (staging-only test race, low).

## Memory map

| File | Holds |
|---|---|
| [CLAUDE.md](CLAUDE.md) | Permanent instructions and the memory lifecycle (start here) |
| [AGENTS.md](AGENTS.md) | Product, hard rules, design-system rules (authoritative) |
| [architecture.md](docs/project-memory/architecture.md) | Stack, code map, runtime, database, environment *names* |
| [features.md](docs/project-memory/features.md) | Routes and features with implementation status |
| [design.md](docs/project-memory/design.md) | Logo, brand, tokens, RTL, layout lock |
| [decisions.md](docs/project-memory/decisions.md) | Dated architectural and product decisions |
| [integrations.md](docs/project-memory/integrations.md) | Integration status summary → `docs/integrations/` |
| [issues.md](docs/project-memory/issues.md) | Known bugs, root causes, fixes |
| [progress.md](docs/project-memory/progress.md) | Done / active / pending work, open PRs |
| [deployments.md](docs/project-memory/deployments.md) | CI/CD, release log, rollback pointers |
| Central Google Doc "R&L — Project Memory & Documentation Hub" (Drive ID `1Wt2rZdmMTviKNsz1bpDUg3as-Egy7FNB_HatI1Y7kH4`) | Cross-tool summary, decisions and change log; updated after every material change (permanent troubleshooting rule in CLAUDE.md, 2026-10-15) |

Detailed canonical docs (do not duplicate them in memory): [DEPLOY.md](DEPLOY.md) ·
[docs/integrations/](docs/integrations/inventory.md) · [docs/redesign/](docs/redesign/README.md).

## Store discovery refinement — released (PR #164), closeout 2026-10-24

Owner-approved existing-UI refinement; official R&L logo/palette preserved, no rebuild.
PR #164 merged `34d5463`: one card per brand (29 regional entries -> 10 brand cards),
regional action sheet, validated product-link handoff, one category row, no sample
catalogue and compact directory footer. Strict gate 39961137799: 742 passed, 16 skipped,
0 failed. Local Node 22: 762 passed, 4 skipped. Current main `193dc8e` also includes
#165 recovery/admin-link fix and #166 docs. Direct Cloudflare API on 2026-10-24:
deployment `d130320b`, Version `13b74c75`, **100% traffic** (supersedes earlier access
limits). Live Sorani/English directory and Italy request handoff verified. Production
automation result: 35/35 passed (26 Chromium/Firefox journeys + 9 WebKit iPhone/iPad and Chromium desktop cases; run 40106077322). See [evidence](docs/verification/store-discovery-20261023.md).
Native hardware, Lighthouse score and native translation review remain unclaimed.
Do not repeat the implementation. Separate open PR #167 was not changed.

## Home-only footer repair — 2026-11-16 (in progress)

PR #169, branch `codex/home-only-footer`. Shared Shell previously rendered the large footer on every route except the compact stores variant. Exact home-path rendering now keeps it after main, and internal main uses the existing bottom-bar safe-area clearance. Existing legal menu button is available on desktop as well as mobile; no duplicate menu, branding or footer design changes. Regression inventory is derived from real page routes in `tests/layout/footer.spec.ts`; existing domain/store expectations updated.

Initial typecheck, lint (four existing warnings), no-DB build and Worker dry-run passed. Node 24 exposed an asynchronous stream error in the unchanged AI test; supported Node 22 rerun is pending. Local Chromium needs single-process launch in this environment; Sorani phone route inventory passed, remaining browser/full screenshot gate pending. GitHub quality and baseline-render workflows started. Production was independently verified before changes: www.rlgo.net HTTP 200; Worker rega-cargo version 76238782-d8d2-480d-b104-7579e2f8a114 allocated 100%. Nothing merged/deployed. Continue by reviewing generated internal-page baselines, completing strict CI and then normal merge/deploy/live verification. Do not claim completion or 100/100 yet.

2026-11-17 continuation: desktop menu initially added an implicit header grid row; explicit four-column desktop placement restored the locked 88px height without weakening assertions. Supported Node 22 tests: 769 passed, 4 skipped; full official-image baseline workflow 44045433947: 769 browser tests passed, 16 skipped, zero failed. Reviewed desktop stores and Sorani phone legal-page renders; 279 affected internal-page/menu baselines retained, two incidental unchanged-home renders discarded. Strict ordinary CI and production verification still pending; no merge/deploy yet.

## R&L admin dashboard overview — 2026-11-29 (Draft PR #172 pending)

Owner requested a premium, clear R&L admin dashboard using real operational data. Implemented on isolated branch codex/admin-dashboard-overview-main-20261129: /admin now has live active-account, approved-seller, published-product and pending-work counts; navigable review queues; latest real delivery requests; and search across loaded records. Added a SUPER_ADMIN-only shortcut that opens the existing user account editor at the users resource. Seven locales are covered. /dr remains the existing sign-in route; no auth or business-action rules were relaxed. Counts are appended to the existing approved-admin server query. npm run typecheck, npm run lint (0 errors, 4 existing warnings) and npm run build:dev passed; no tests were run and production is unchanged. Do not merge or deploy before review.

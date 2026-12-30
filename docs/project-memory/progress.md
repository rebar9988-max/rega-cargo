# Progress

## 2026-10-23 Firefox clamp ellipsis on English store categories (PR #162 merged `089ddaf`, released)

Closes the low-severity observation from the marketplace closeout (PR #160). Open observation: `unified.spec.ts` bottom-bar `aria-current` flaked once on WebKit iPad (global navigation, outside the marketplace scope).

## 2026-10-23 Marketplace product page + error state polish (PR #159 merged `a9db4fa`, released)

Offer facts readable in every language, stock labels translated, results under their action, not-found offers a way back, `/market` error state as the titled empty-state card (27 baselines re-rendered in the official image). [Report](../verification/market-states-20261023.md).

## 2026-10-23 `/market` honest empty states (PR #156 `b591f95`) + empty-state centring (PR #157 `ffdae5f`), both released

Empty catalogue: honest `marketEmpty` copy in the `rl-empty-state` card, no useless filter form; filtered empty: filters kept, reset offered; pager only with pages. Local gate green. [Report](../verification/market-states-20261023.md).

## 2026-10-23 Marketplace follow-up: full-width logo tile, corner favourite (PR #154, merged `9d4c476`, released)

Production verification of PR #152 passed 30/30 live checks; its 320 px screenshots showed long wordmarks squeezed by the favourite button sharing the logo row (pre-existing). Logo tile now spans the card, favourite is a corner badge, card logos max 80 px; new narrow-phone logo test. Gate 728/16/0; Build `5b831d60` / Version `1881b5b7`; live run 30/30 on www.rlgo.net. [Report](../verification/marketplace-refinement-20261022.md#follow-up-after-production-verification-2026-10-23-branch-claudemarketplace-logo-tile-20261023).

## 2026-10-22 Marketplace refinement — existing UX audit (PR #152, branch `claude/marketplace-refinement-20261022`)

Owner brief "Existing UX audit & premium refinement" (refine, never rebuild). Audit of `/stores` and `/stores/request` found four verified issues: uneven logo optical sizes and rail tile widths; store cards not lining up (meta wrapping, 1–2 category lines); inconsistent quiet links; request form store context as plain text, uneven buy/ship pills and an ad-hoc link in the sent state. Fixed with existing tokens/components only (`storeLogoSize`, two-line country/host meta with RTL-correct alignment, equal switch halves, store logo row, system buttons in the sent state). No route, journey, data, copy, colour, font, logo, header, hero, footer or homepage change. 54 `/stores` + `/stores/request` baselines re-rendered in the official image by a temporary branch workflow (removed before merge); header/page header pixel-identical. [Report](../verification/marketplace-refinement-20261022.md). **Released:** merged `30011be` after the green hosted gate (726/16/0); Workers Build `3c949399`, Version `3cb56beb`; live `/stores` and `/stores/request` verified.

## 2026-10-22 European stores directory + official-site handoff (PR #150, merged `d26efeb`, released)

Owner brief "Marketplace final refinement — European Stores & Hybrid Smart Browser": `/stores` only. Country chips DE/CH/IT/FR/GB, logo-only retailer rail, removable active-filter chips, compact store cards (48 px logo tile, contained logos, official-site button, one Bring For Me action), 2/3/4-column store grid, return-from-official-site card offering Bring For Me; filters stay in the URL. 19 verified country storefronts of retailers already listed; SHEIN kept in `STORES` but not in this directory. Owner then enabled Bring For Me for all five countries: request validation uses `BRING_FOR_ME_STORES` (`STORES` + storefronts); `STORES` (header search, R&L AI) unchanged. Local gate: typecheck, lint, 754 unit tests, 469 Chromium Playwright (geometry) pass. Baselines, hosted gate and release: see the [report](../verification/european-stores-20261022.md).


## 2026-10-22 P0 project isolation: REGA ≠ R&L (branch `claude/p0-project-isolation-guard-20261022`, PR open, not merged)

Owner's permanent P0 rule persisted in `CLAUDE.md`, `AGENTS.md` (identical section) and project memory, plus a read-only fail-closed identity guard (`scripts/project-identity-guard.mjs`) wired into `npm run deploy`, `npm run deploy:staging` and the `verify` job of `quality.yml`. No application code, UI, dependency, route, secret, database or Cloudflare change. The REGA repository received its own separate PR; nothing was shared between the two. Local gate: see the PR description for exact results; hosted gate pending when written.

## 2026-10-21 Bring For Me Phase 1: order by link + automatic cost estimate (Draft PR, branch `claude/bring-for-me-phase1-20261020`)

Owner-approved plan with eight binding conditions (DoH + fail-closed IP-bound fetch, single URL, whole-IQD money with verified FX snapshot, one shipment per cart with stated limits, SUPER_ADMIN-only audited settings with no fake defaults, estimate only, no UI/brand changes, full test set). Implemented server side only: pure `calculateQuote`, SSRF-safe link import, cart, quote snapshots, prohibited-product screening reusing the marketplace engine, owner settings/coupons/review queue, additive migration `0019`. 131 new pure tests + 37 Postgres end-to-end tests pass; typecheck/lint/build/dry-run, PGLite and hosted CI were **not** run (npm registry and billing blockers). Not merged, not deployed; production has no approved SUPER_ADMIN, so no setting can be filled yet. [Report](../verification/bring-for-me-phase1-20261021.md)


## 2026-10-19 mobile bottom navigation on the homepage (PR #132, merged `8a06f23`, released 2026-10-20)

Owner-requested minimal fix: the bottom bar now renders on `/` like every other page (root cause in decisions.md / issues.md). Changed: `site-header.tsx`, `shell.tsx`, and the layout assertions that expected no bar on the home (including the home footer padding, now 80px on phones). Hosted `verify` passed on the merged head. A baseline-update dispatch (run 39343192196) passed `layout lock` after the footer assertion fix; its only annotations were the known unchanged owner-denial retry. **Open:** the phone/tablet `/` screenshot baselines were not committed (CI artifacts cannot be downloaded from the agent sandbox), so `layout lock` on `main` fails on those pixel diffs until `tests/layout/__screenshots__` from that run's `layout-report` artifact is committed. Owner explicitly chose to merge before that. Not verified: iPhone Safari widths 320/375/390/430, scroll and toolbar behaviour, active Worker version/allocation (no Workers access). Local typecheck/lint/tests/build were never run in this session (npm registry unreachable).

## 2026-10-18 homepage hero: original silk released (PR #122 / `f430d75`)

**Final:** owner requested publication; #121 prerequisite merged; complete hosted gate passed (507 unit/script + 651 browser/layout/pixel, 4/16 existing skips, zero failures). Main-only Cloudflare Build `5fb9e9c5` succeeded; version `b1ac11a9` verified at 100%. Live motion, stable foreground, reduced motion and required routes verified; detailed production rerun/environment limits are in the report below. Earlier diagnostic counts in this entry are superseded by that final gate.

Continuation preserves the original silk photograph instead of replacing its folds. A transparent, guarded WebGL overlay moves only silk (18/26-second waves); the original poster supplies the stationary headphones and podium. Reduced motion/static fallback, offscreen/tab pause, decoded-mask startup, context-loss cleanup and a 300k-pixel/30fps cap are covered by focused tests. Original hero pixels and geometry are identical in 21 reduced-motion comparisons (320–1440 px × ckb/ar/en). Official-image focused checks: 46 passed, 4 Firefox WebGL-unavailable skips; Firefox fallback passed. Broader official-image geometry: 537 pass / 16 skips / 1 existing WebKit iPad search hydration failure; no full-green gate claim. See the [report](../verification/hero-silk-20261018.md) for remaining gates and production status. The earlier procedural screenshots/results describe a superseded candidate, not production.

## 2026-10-18 CI, WebKit/Firefox and layout lock (PR #121 merged as `96d9f15`; tests/config/baselines only)

GitHub Actions runs again (I-7 resolved). The official-image layout lock had failed on `main` @ `598e93f` only on stale pixel baselines (61 failed, 500 not run); baselines re-rendered with the `update_baselines` dispatch and reviewed (351 PNGs; `/` 5658 to 3485 px on iPhone, phone pages +16-24 px, laptop -72 px). On the PR head `46de4ca` (run 39117144355, no `update_baselines`): `scope`, `verify` and `layout lock` pass; layout lock 606 passed / 16 skipped / 0 failed / 0 flaky (Chromium 372, WebKit 188, new Firefox `premium.spec.ts` 23, premium-360 23). Two test-only fixes found on the way: Firefox needs `HOME=/root` in the job container and a one-font-size tolerance in the category-label cut-off check (66/61 px, nothing hidden); a WebKit iPad homepage-search flake now waits for hydration. Live `www.rlgo.net` re-checked read-only (routes 200, redirects, workers.dev 404); Cloudflare active version/traffic still **not verifiable** by the agent. Owner subsequently requested publication of the previewed silk animation; prerequisite #121 merged normally as `96d9f15` after verifying its successful hosted checks. [Report](../verification/ci-gates-20261018.md).

## 2026-10-18 weight/size digit input (PR #118 merged `675c644`; deployed by Build `74e026c6`, Version `e3ab56d5-c74b-4317-9c63-c254af2a39cd`)

Production inspection (78 read-only flows, 320/390/1440 px, ckb/en: 0 failures). The only remaining browser defect after the concurrent release `dc5bec0`: Arabic-Indic/Persian digits (and `1e1` on the server) in weight/size inputs. Fixed with one shared `parseDecimal`; pricing unchanged. Chromium 395/12 skipped/0 failed, 236 + 271 unit tests. [Report](../verification/digit-input-20261018.md).

## 2026-10-17 code defect sweep (PR #115 merged `56e53f2`, deployed)

Six verified defects fixed with regression tests that fail on the old code: non-canonical quote signatures allowed up to 4 bookings per signed quote; request payloads over 4,000 characters were truncated into unreadable JSON (data loss, request still accepted); the alcohol-free exemption applied to the whole text and let banned alcohol words through as `review` (now clause-local, stricter only); a DB blip dropped admin compliance keywords; archived tracking events leaked to the owner; staff quote vs customer accept raced (now single atomic statements). Static analysis clean (tsc 0, ESLint 0 errors, audit 0). Left for the owner: phone-code resend lockout trade-off, 0.1 kg chargeable rounding (locked pricing formula), rate-limit fail-open, `review` matches not flagged on requests. Gate: 236 + 261 tests, build, dry-run, Chromium suite 394/12/0. Released on the local gate by owner instruction: Workers Builds `6cedf284`, Version ID `c0c4f5a6-441d-4162-9d53-9b3f837316a0`; live smoke checks passed (see deployments.md). [Report](../verification/code-defects-20261017.md).

## 2026-10-16 final production verification (read-only, no code change)

`main` @ `d29240d`. Production client assets are byte-identical (16/16 sha256) to a local build of `main`; latest Workers Builds check run: Build `9cbb8f8c`, Version `3ca8f27e-0937-4a72-b9f7-4b9451dd02b7` - active-at-100% / traffic **not verified** (DNS-scoped token only). GitHub Actions still billing-blocked (run 38907381184: 2-3 s, runner 0, 0 steps) - owner action in I-7; CI is not green. Chromium suite on the built Worker 394 pass / 12 by-design skips / 0 fail; Firefox and WebKit not run (not installed; `playwright install` forbidden here). 480-state width matrix overflow 0, axe 0 violations, 2,727 focus stops ok, live 96 loads 0 console/page/HTTP errors. [Report](../verification/final-verification-20261016.md).

## 2026-10-16 final hardening and responsive parity (PR #111 merged `d96c4a8`, deployed)

Audit of `main` @ `d1e0229`; two root-cause CSS fixes in `ref-home.css` (15 lines): the home search placeholder no longer shows as a clipped fragment below 418 px (pill stays a 44 px tap target; verified by touch at 320/360/390), and the dark-mode hero glow is `/ .4` instead of `/ .55` so the eyebrow reaches 5.1:1 at 360 px (was 4.17:1) without losing the dark secondary button's separation. Verified on the built Worker without Docker: typecheck, lint (0 errors), 236 + 255 tests, build, dry-run; Chromium layout suite 394 pass / 12 skipped / 0 fail; 480-state matrix at 320-1920 px x ckb/ar/en x light/dark: overflow 0; live production 96 loads with 0 console/page errors and 0 HTTP >= 400; production-vs-branch pixels 97 of 108 identical. Mobile/desktop parity against the approved desktop design confirmed (same shared components, stacked). `/ai` consent checkbox: labelled, 24 px (WCAG 2.2 AA ok), owner-baseline module untouched. Released on the local gate by owner instruction: Workers Builds `f276441a`, Version ID `63811e37-a1b7-4f30-8fc9-600331d5bc1b`; live checks passed (see deployments.md). **Not run / blocked:** Firefox and WebKit (not installed), official-image layout lock and baselines (no Docker; hosted Actions billing-blocked; baselines stale), Cloudflare active version/traffic (agent token is DNS-scoped, Workers API read refused). [Report](../verification/final-hardening-20261016.md).

## 2026-10-16 touch-target, accessibility and visual verification (PR #109, merged `a406006`, deployed)

Continuation of the 2026-10-14 refinement (#102 already on `main`). After merging `main`, PR #109 shrank to one class change: the Bring For Me draft checkbox label (26 → 50 px hit area, layout footprint unchanged, page height identical to production in 18/18 checks) plus evidence. Verified on the built Worker without Docker (`wrangler dev --config .output/server/wrangler.layout.json --host localhost`, Chromium via `launchOptions.executablePath`): layout suite 394 pass / 12 skip / 0 fail; typecheck, lint (0 errors), 236 + 255 tests, build, dry-run pass; 450-state overflow audit 0; axe 180 states 0 violations; 2,727 focus stops all with an indicator; CLS max 0.0023; live production vs branch pixels: 108 renders, 0 height differences, max 0.051 % pixels. Earlier Playwright failures were dev-server (Vite) artefacts, identical on unmodified `main`. Reported, not changed: header search is 86 px at 360 px; dark-mode 360 px hero eyebrow 4.1-4.17:1 (brand token); R&L AI consent checkbox (owner baseline). **Not run:** official-image layout lock, pixel baselines (stale for `main`: 80 of 84 fail locally, 66 by page height), WebKit. [Report](../verification/ui-touch-targets-20261016.md). Released on the local gate by owner instruction: Workers Builds `06a5f699`, Version ID `dd667bef-0fcf-4210-b8a3-0da8779a9976`; live checks passed (see deployments.md).

## 2026-10-14 UI/UX refinement (spacing, alignment, touch targets)

Owner's strict refinement prompt (no redesign). Branch `claude/ui-refinement-20261014` from main `f207338`. 15 measured issues fixed in presentation only (home header/hero alignment, phone header targets, tablet product columns, footer targets/spacing, store-card/chip/legal/market/link targets, `/market` spacing, `/track` form width). 392-page Chromium audit before/after: overflow 0/0, target detections 2,489 → 91 (remaining: Bring For Me draft checkbox owned by open PR #97). Local gate: typecheck, lint 0 errors, 486 unit passes, build, dry-run; Chromium layout lock 394 passed / 12 existing skips / 0 failed (no WebKit/pixels: no Docker daemon). [PR #102](https://github.com/rebar9988-max/rega-cargo/pull/102). Five module boundaries, R&L AI baseline, copy, routes, pricing and compliance untouched. [Report](../verification/ui-refinement-20261014.md).


## 2026-10-14 beta release verified

PR #95 merged as 8ae779f; Cloudflare main Build 85d441c9 succeeded, application Worker 1a514fed at 100%. Migration 0015 applied safely, no grants/customer record loss. 483 local tests (4 skips), build/type/lint/dry run pass; 12 real customer + 3 tracking/security cases passed across documented final runs on mobile/desktop/WebKit. Beta legal exception expressly authorized; public legal gate retained. Owner/OTP/native checks unavailable; Actions failed before steps, telemetry Forbidden. [Evidence](../verification/rl-five-improvements-20261013.md). Earlier in-progress/held checkpoints below are historical.


## 2026-10-14 beta continuation

Owner expressly permits beta deployment with incomplete legal/business content, superseding the earlier hold. PR #95 remains the implementation vehicle. Explicit beta policy preserves unverified pending content and blocks incomplete formal/public release. Existing Neon dev migration validation passed; fresh local gate and production rollout are in progress. No owner/OTP bypass or new paid resource. [Evidence](../verification/rl-five-improvements-20261013.md).

## 2026-10-14 five-improvement candidate

Implementation on `codex/rl-five-improvements-20261013`, rebased onto `19c17f2`; [PR #95](https://github.com/rebar9988-max/rega-cargo/pull/95) is open/draft and production merge/deploy is blocked by owner-verified legal content and verified owner/OTP access. 481 local unit/script passes, 4 existing skips; complete browser evidence and correction checkpoints in [verification](../verification/rl-five-improvements-20261013.md). Migration 0015 has isolated validation only. No production changes.


Use Git history and PR descriptions for detail; record only status and pointers here.
Snapshot: 2026-10-11 ~15:40 UTC, `main` @ `df8794e`.

## Current work (2026-10-13)

- PR #89: smallest domain/WebKit root-cause repair, staging `75511c45` verified across five browser profiles, slow requests and actual scrolled painting. Canonical HTTPS www + apex/HTTP redirects, SW v12, no product/backend/branding changes. Full local lock completed; focused no-retry gate passed 45/45. PR #89 merged as `4465ba7`; production `ddde9ad1` passed 40 browser, 6 rendering/paint, 2 slow, 31 protocol and 2 cache checks. Documentation-only follow-up records production evidence. [Report](../verification/rlgo-domain-20261013.md). PR #88 was reused as the domain migration reference; its branch and other open work remain untouched.

- `claude/unified-journeys-20261013`: unified real marketplace + Bring For Me + tracking, small reusable changes and existing contract preservation. [Report](../redesign/unified-journeys-20261013.md). PR #82: typecheck, 426 unit tests (4 existing skips), lint 0 errors/5 existing warnings, migration-free build and Worker dry run pass. Final official-image no-update lock 432 passed / 12 intentional skips / 0 failed on code `c6941ac`; staging `f04cd880` passed 57 browser cases and 30 axe checks. Reviewed translations adopted from #64/#66 without merging their branches. PR #82 merged as `04ada22`, Cloudflare main Build `d964e56c` succeeded; initial production version `fff69ec5` passed 57 browser cases and 30 axe checks.
- Hyperdrive P1 root cause fixed live; real marketplace now healthy/empty. No database records or schema changed.
- Cloudflare main automatic deployment recovered on retry. Feature preview retry found the missing `previews` block; follow-up `claude/verified-release-preview-20261013` (`ff1c6e0`) adds isolated noindex vars and fixes reproduced first catalogue clicks via shared readiness guards. Staging `0dd47819` passed the existing catalogue filter/favorite/keyboard/banned-query regression 3 consecutive times; final no-update lock passed 437 / 16 intentional skips / 0 failed; no baseline changes. Follow-up merge/rollout pending. Missing phone-provider credentials remain an external blocker for authenticated production journeys.
- Existing PR #79 also edits `/stores/request`; it remains untouched. This task preserves its branch rather than silently merging unverified work.

## Historical active / open PRs (recheck GitHub before acting)

- 2026-10-12: [PR #72](https://github.com/rebar9988-max/rega-cargo/pull/72) shipping/bazaar separation prepared on `claude/separate-shipping-bazaar`; dedicated `/quote` design, no home/catalogue calculator or service switch. Official-image gate passed: typecheck, 417 tests, lint (0 errors), build, cf dry-run, 386 browser/layout checks (12 expected skips). Not merged/deployed. [Report and verification](../redesign/shipping-separation.md).

| PR | Branch | Title | State |
|---|---|---|---|
| #77 | `claude/ci-minutes-recovery` | ci: spend fewer Actions minutes (docs-only skips layout, drafts wait, superseded PR runs cancel) | open 2026-10-12; workflow-only, no Worker change; local verify gate green (417 tests); hosted CI cannot start (I-7) |
| #51 | `claude/rl-cargo-safe-expansion-0rike6` | Product-link check + homepage/catalogue refinements | open; verified 2026-10-12: all its design commits are ancestors of `main` (via #60) and its product-link part is in `main` via #53, so nothing unique remains. Owner decides whether to close; not touched |
| #49 | `claude/rega-cargo-clone-oyhxb4` | Official R&L logo, soft 3D buttons, ten-group catalogue | draft; verified 2026-10-12: its commits are ancestors of `main`; logo files byte-identical. Nothing unique remains. Not touched |
| #48 | `brand/official-rl-logo` | Replace R&L branding with the official logo | open; verified: same 1254x1254 artwork as `public/rl-logo.png` on `main` (mean pixel diff 0.49/255); only changes the asset pipeline and conflicts across 22 commits. Not touched |
| #9 | `docs/rl-ai-architecture` | R&L AI architecture proposal | open (design only); outdated: says nothing is implemented, but `/ai` ships |

"Likely superseded" is an assumption — compare the diff against `main` before closing anything.

## Pending (owner or approval needed)
- **GitHub Actions starts no job** (since ~2026-10-11 15:38 UTC, also on `main`). Verified: account billing block (I-7; re-verified 2026-10-12 18:36 UTC). No PR can be merged or deployed without CI until the owner fixes it.
- Production Hyperdrive and fallback recovered (I-1, 2026-10-13); no data/schema mutation.
- Choose phone sign-in provider (I-3); Turnstile keys; enable auth (I-6).
- Approve held catalogue groups (`food`, `beauty/health`, `pets/food`).
- Native translation review; real legal details (I-5).

## Completed (recent, merged to `main`)
- #78 header: brand-red bar + swipeable category strip on phones/tablets; merged `bd03131` by the owner, deployed `2e724d37` (staging `ca679d77` first); local gate (official-image layout lock 387/12/0)
- #72 shipping/bazaar separation; merged `3c7ad5a`, deployed `12dcd05e`
- #75 Nitro 3.0.260903-beta (clears the 5 npm audit highs, supersedes #4); merged `a7ee020`, deployed `4242774e`; reduced local gate
- #57 product-link layout-shift fix (CLS 0.26 -> 0.001) and named announcement landmark; merged `361f954`, deployed `5a2c2ecc`; reduced local gate (decisions.md)
- #60 home hero as a brand-red card + parcel-tracking entry (Figma "Mobile Home Concept", read-only View seat); merged as `9ba82e9` on the local quality gate (GitHub Actions blocked, I-7; owner decision 2026-10-12), deployed to production `853e698b`
- #63 project-wide persistent memory (`CLAUDE.md` lifecycle, `PROJECT_MEMORY.md`, `docs/project-memory/`, memory test); CI verify + layout lock green on `8d68623`, merged as `df8794e`
- #62 compliance: banned-product filter gaps (percent-encoded links, brands sold by name, disguised spellings)
- #61 i18n header/footer/home/marketplace copy for ku, de, fa, tr
- #59 integration inventory and production DB verification report
- #58 Hyperdrive read only inside a request · #54 Hyperdrive binding
- #56 `CLAUDE.md` Sorani communication preference
- #55 i18n SEO + product-link copy · #53 product-link check on in production
- #52 CI layout-lock timeout report · #50 static AI hero, brand system, catalogue, RTL layout lock
- #47 premium redesign Steps 0–6 ([docs/redesign/](../redesign/README.md))
- #40–#46 Western digits, layout lock, compliance, header language picker, customer requests (R7), prohibited-items page, brand rail

## 2026-10-13 domain exclusivity

Domain exclusivity follow-up: live cargo custom-domain attachment and its DNS record removed; staging shutdown verified first (404 while www stayed 200), then production workers.dev disabled. Both workers.dev URLs return 404; apex 301 preserves path/query. Source config and permanent instructions updated to prevent re-exposure. Local typecheck, 432 unit tests/4 skips, lint 0 errors/5 existing warnings, migration-free build, both environment dry-runs, startup and npm audit passed. Official-image layout lock: 455 passed, 16 existing skips, zero failures or retries. Canonical browser verification: 10 cases passed; 31 protocol checks passed. No application/UI/database change. Source persistence: [PR #91](https://github.com/rebar9988-max/rega-cargo/pull/91), normal merge followed by existing automatic main deployment.

## R&L AI ownership and verification — 2026-10-13

The source-stage observations below are historical and superseded by the verified production checkpoint at the end of this section.

R&L AI implementation, focused security and browser verification completed on `codex/rl-ai-domain-lock-20261013`; full official-image gate running. No production deployment claimed. Existing unmerged #68/#69 and unrelated PRs remain untouched. See the linked verification report for final gate and review handoff. See [verification report](../ai/rl-ai-verification-20261013.md).

Release preflight update: existing authenticated Cloudflare connector resolves the direct-CLI credential gap. Verified R&L main Builds trigger and rollback version `5791d60b`, no concurrent build. GitHub main branch resource reports `protected:false`. Hosted billing failure remains; the standing full local official-image gate policy applies. No release yet.

2026-10-14 continuation: full browser run 489 passed/16 existing skips/2 failed; failures were AI shortcut/consent hydration races. Fixed with existing `useHydrated` in AI controls only, added held-JavaScript first-interaction regression. Final affected official-image suite passed 72/72 without retries or baseline changes. Final full confirmation is running; no deployment yet.

2026-10-14 release gate: final official-image full run 499 passed/16 existing skips/one unchanged navigation harness cancellation; its original case passed 3 consecutive no-retry confirmations without source change. Final affected AI/readiness/visual suite 72/72. Typecheck, 460 unit/security passes + 4 existing skips, lint 0 errors/5 existing warnings, build and dry run passed on the final application tree. [PR #92](https://github.com/rebar9988-max/rega-cargo/pull/92) ready for normal authorized merge after preflight. Hosted Actions is not green (billing); standing full local gate policy applies. No release performed yet.


2026-10-14 verified production checkpoint: PR #92 merged normally as `481bfeb`; existing Cloudflare Builds `7387019a` succeeded, Worker `c87c162d-11e9-4ca7-86e4-f6eca4a600a6`, 100%, 06:57 UTC. Genuine live planner and image inference, strict refusals, five shortcuts, authorized workflow links and eight read-only existing routes passed. Privacy-safe telemetry showed no exceptions/5xx; bindings and secrets preserved. No rollout blocker remains. Hosted Actions billing, native camera/OTP/private-order verification and field performance remain limitations; no billing or unrelated business change. Documentation-only follow-up may deploy an identical app; query current Worker state. [Evidence](../ai/rl-ai-verification-20261013.md).


## 2026-10-14 owner-only R&L AI baseline

Owner explicitly reconfirmed that R&L AI must remain a permanent R&L foundation across unrelated changes; only the owner can explicitly request an affected baseline change. Identical rules recorded in root AGENTS/CLAUDE and module AGENTS/README. General modernization/refactor requests do not authorize drift. Preserving maintenance allowed. Exact identity, tool allowlist and Sorani baseline regression checks plus governance CODEOWNERS coverage added; no application/runtime or infrastructure change. Review rules are not technical immutability or branch protection.

Owner-only protection review: [PR #94](https://github.com/rebar9988-max/rega-cargo/pull/94). Local verify passed: typecheck, 462 unit/integration/security passes + 4 existing skips, lint 0 errors/5 existing unrelated warnings, migration-free build and Worker dry run. Focused governance/memory 10/10; three isolated mutation checks rejected unauthorized drift. Runtime source and visual baselines are identical to the verified #92/#93 application, so browser/pixel suites were not repeated for governance-only edits. Hosted Actions remains billing-blocked; existing local gate policy applies.

## 2026-10-14 reference homepage

[PR #100](https://github.com/rebar9988-max/rega-cargo/pull/100) merged as `fb1bf7b` and live at https://www.rlgo.net (verified read-only, see [RL_DESIGN_PROGRESS.md](../implementation/RL_DESIGN_PROGRESS.md)). Pending: re-render `/` layout baselines, Lighthouse, three owner decisions (keyed logo, home tracking form, CARE+ wording).


## 2026-10-18 release continuation after #115/#116

Owner authorized implementation and release of the four previously deferred policy items: fixed five-minute/five-attempt OTP window with atomic 60-second resends and single consumption; decimal-comma weight inputs with all tenth-kilogram boundaries covered and pricing unchanged; fail-closed missing/error rate limits; transactional in-app staff review notices via additive migration 0016. No UI redesign, module boundary change, account grant or paid service. Details, measured checks, deployment state and remaining limitations: [release evidence](../verification/release-hardening-20261018.md).

Gate follow-up: the unchanged-base English slow-font test reproduced CLS 0.0589166 (>0.05). Local Latin fallback metrics repair in `src/styles.css`/`tokens.css` makes that existing test pass while primary fonts and final loaded-font design remain unchanged. Final full browser counts are in the same release report.


## 2026-10-19 Visible original silk follow-up

Owner cannot perceive the released motion. The published renderer runs, but 1.45-pixel deformation is too restrained. Candidate increases local fold travel and moving sheen with smooth foreground protection; no other runtime layer changes. Checks and publication in progress; see [evidence](../verification/hero-silk-20261019.md).


2026-10-19 verified outcome: Verified release supersedes the pending checkpoint above: #124 exact head fb79c2f passed hosted gate 39219963680, then merged normally as 5faa822. Main Build f5dd0b70 succeeded; version 788eccf7 at 100%. Real public suite 15/15 passed, four viewport samples and an already cached service-worker client verified, 13 routes finish at 200. No remaining visible-silk release blocker. [Evidence](../verification/hero-silk-20261019.md).


## 2026-10-19 Mobile silk quality repair in progress

Owner screenshot supersedes the earlier release-complete assessment. Production restored to original static version 20ffc4f4 at 100%; public 200/original image/no silk canvas confirmed. Candidate fixes transparent compositing, original colour preservation, independent startup and adaptive slow-device rendering. Actual DPR3 product colours are identical in nine Chromium/WebKit sizes; final hosted gate pending. [Evidence](../verification/hero-silk-mobile-20261019.md).

## 2026-10-19 — First legitimate owner setup

Invitation-only native Better Auth owner activation is in progress on `codex/rl-first-owner-20261014`, reconciled with main `2a0dfe5`. Independent authenticated repository-owner/admin evidence matches the production Build connection. Production has no native owner account or approved role; none has been granted. Additive dev migration and rolled-back PostgreSQL activation/replay smoke passed. Final hosted CI/deployment and real recipient activation are pending. [Evidence](../verification/first-owner-20261019.md).


2026-10-19 verified mobile outcome: Mobile renderer repair released in #127 / 8d4d33a after combined gate 39303885139. Public Chromium 24/24 and WebKit retina 8/8 pass, product colour delta exactly zero, cached-client reload and four viewport samples verified; 13 routes finish at 200. Original photo/UI and #125 source preserved. [Release evidence](../verification/hero-silk-mobile-20261019.md).


2026-10-19 email OTP: #131 merged `e0778e1` (feature `63ad833`). Customer email-code sign-in/registration through Better Auth + Resend; migration 0018 applied to production after a backup branch. Hosted gate green, real delivery confirmed; live session run pending the inbox code. [Evidence](../verification/email-otp-20261019.md).

## 2026-10-23 — Store discovery refinement in progress

Branch `codex/stores-quality-20261023`: recording inspected, root causes verified, existing
store component refined (brand grouping, action sheet, direct search/link input, no sample
catalogue, compact footer). Local typecheck/lint/build and directory tests pass; full supported
Node 22 and browser gate pending. Not deployed. See
[checkpoint](../verification/store-discovery-20261023.md). Resume here; do not rebuild.

### PR #164 — final gate continuation

Focused official-image run 39958006766 passed: 69 renders / 12 device skips and 20 browser
tests. Earlier four failures are resolved (nested RTL scroller -> wrapped retailer choices;
localized privacy-link selector). New search waits for hydration; product links survive the
intent switch and refresh. Temporary renderer/review files removed; final standard strict
gate and release pending. [Evidence](../verification/store-discovery-20261023.md).


## 2026-10-23 — Admin link and WebKit navigation recovery (owner brief "R&L final fixes & production verification")

Branch `claude/market-admin-link-ipad-nav-20261023`. Task 1: admin link only for approved admins (`marketViewerCanAdmin`/`viewerIsAdmin`, fail closed), 12 compliance e2e tests pass. Task 2: flaky WebKit navigation root-caused (failed page module → error page without navigation; WebKit shared message and reused failed module) and fixed in `chunk-recovery.ts`/`error-component.tsx`; 5 unit tests + cross-browser regression test; temporary WebKit diagnostic final run 39996735987: 352 passed, 0 failed (3 WebKit projects × 8, under load, no retries). Local gate and hosted gate: see the PR. Task 3 (production verification): recorded after release in the [report](../verification/admin-link-webkit-nav-20261023.md).

2026-10-23 release: PR #165 merged `020d39b` (gate run 39999709330: layout lock 751/16/0, no flaky); Workers Build `926c71c5`, Version `445da8ad` (allocation not verified). Live: no admin link on `/market` (en desktop, ckb phone), recovery code in the live bundle, `/stores` ar/en 200. Product pages not verifiable (no listings); Firefox and console covered by CI only.

## 2026-10-24 — Store discovery release closeout

Supersedes the pending #164 checkpoints above. #164 merged `34d5463`; strict gate
39961137799 passed 742/16 skipped/0 failed. Direct Cloudflare API confirms current
Version `13b74c75` at 100% traffic on main `193dc8e` (#165/#166 already released).
Live store directory has 10 brand cards, no sample products, no document overflow;
Italy action sheet/request handoff works. Production automation: 35/35 passed (26 Chromium/Firefox journeys + 9 WebKit iPhone/iPad and Chromium desktop cases; run 40106077322).
[evidence](../verification/store-discovery-20261023.md). Remaining: native-device and
native-language review; no measured Lighthouse score. Separate footer PR #167 untouched.
# 2026-11-29 — R&L `/admin` dashboard overview (in progress)

Branch `codex/admin-dashboard-overview-20261129`, based on `main` `733bcf7`. Added live KPIs and queue totals to the existing authenticated dashboard, latest real requests, search over loaded review/request records, and a SUPER_ADMIN-only shortcut into existing user account creation. Localized dashboard copy for all seven supported languages. `/dr` remains the login route. Checks: typecheck and development build passed; lint passed with 4 existing warnings; no tests run. No merge or production deployment. Draft PR pending. Coordinate with open PR #170 (`src/routes/admin.tsx` touches only CRM route area); inspect exact overlap before review/merge.

## 2026-11-29 — Business Control Center at `/dr` (PR/release pending)

R&L repository `rebar9988-max/rega-cargo`, base `main` `d3c3234`. `/dr` still serves its protected admin email-code sign-in; an authenticated SUPER_ADMIN now gets the existing CRM overview as an owner control center, and signed-in staff are directed to the established `/admin`. Dashboard links reuse existing CRM and request interfaces, with two-column small-screen grids and copy in all seven existing languages. Server overview adds only real request and delivery counts from existing unarchived shipment, delivery, and transport rows; no payment, FX or profit numbers are implied.

Checks: focused CRM/i18n tests 27/27; full `npm test` 547 passed, 0 failed; `npm run typecheck` passed; `npm run lint` passed with 4 pre-existing Fast Refresh warnings; production `npm run build` passed with `DATABASE_URL` blank so it did not run a database migration. `git diff --check` passed. Layout geometry could not start because local Wrangler/Vite networking fails with `uv_interface_addresses returned Unknown system error 1`; local auth probe likewise had no available dev server. No production migration or deploy performed. Existing backend has no cashier ledger, market rate source, payment capture, or settlements; do not show mock balances/rates. Hosted CI, merge, and live verification are still pending.

- 2026-12-03: removed unreferenced duplicate `rega-logo.jpg` (public/ and src/assets/), owner-approved cleanup.
- 2026-12-03: owner approved re-rendering layout baselines for the #180 featured-products coverflow (rendered in CI, run 47102647810); silk capture test marked slow for WebKit runners.
- 2026-12-03: owner approved skipping the silk pixel-flow test on all WebKit projects (first iPad landscape, then all after webkit-iphone crashed too) (CI WebKit "Target crashed"); root cause not established, revisit.
- 2026-12-03: identity guard now records REGA as www.rega24.com / Worker rega24; the silk pixel-flow check is no longer skipped on WebKit, it runs alone with one worker in CI.

- 2026-12-03: WebKit silk flakiness root cause: the page process crashed under test-side pixel transfer/decoding beside the running WebGL loop; analysis moved into the browser / a still page (stress run 144/144, no retries). Dependencies: better-auth ~1.7.29 (no core-table migration from 1.6), ws 8.23.1, npm audit 0; `npm audit --audit-level=high` now gates CI.

## 2026-12-03 — Cleanup and production verification

- Live email-code sign-up and sign-in on production passed twice with Resend's test address `delivered@resend.dev` (wrong code rejected, session read, sign-out). The test account was kept (accounts are never deleted).
- Read-only phone, tablet and desktop check: 7 pages each, 38 internal links, no failures (#185, `scripts/device-check.mjs`, weekly with `npm audit`).
- Unused packages removed; branch cleanup is an owner-started workflow (dry run by default).
- Open owner actions: enable Dependabot alerts and security updates, and secret-scanning push protection, in repository settings (API refused with 403 from this environment).

- 2026-12-17 dead-code cleanup (owner request): removed 3 source files that nothing imports or references (`src/components/home-page.tsx` — the route defines its own `HomePage`; `src/lib/preview-embedder-origin.ts`; `src/lib/service-initial.ts`). Verified by repository-wide search (names, paths, `import.meta.glob`). Local gate: typecheck clean, lint 0 errors, `npm test` 557/0, production build OK. No visual, route, data, asset, guard or R&L AI file touched. Left in place on purpose: `public/home/ai-robot.webp` (unreferenced, R&L AI baseline — owner decision), `public/bazaar/*` (referenced by template in `src/lib/images.ts`), `docs/verification/*` and memory files (append-only), layout screenshot baselines, `scripts/i18n-audit.mjs` (standalone CLI).

## 2026-12-17 — Test App home migration, step 2

Homepage moved onto the Test App's own markup and stylesheet (carousel, steps, categories, store cards, brand offers), header in Test App order, fashion rails men → women → kids with the Test App's women's/kids' photos. Real data only. Details, exclusions and what remains: [test-app-transfer-2026.md](../redesign/test-app-transfer-2026.md). Release status: see PR and deployments.md.

- 2026-12-17: home fashion rails (men/women/children) rebuilt as video-matched hanging rails; see decisions.md.
## 2026-12-17 — Test App desktop top navigation + box scanner

Desktop top navigation pills (≥64rem, same five real routes as the bottom bar) and the box scanner (camera/typed code → existing `/track?id=`), plus a 3 px overflow fix on `/contact` at 320 px. Details: [test-app-transfer-2026.md](../redesign/test-app-transfer-2026.md). Local gate: typecheck clean, lint 0 errors on changed files, `npm test` 557/557, production build OK, local Chromium check 20/20 (no horizontal overflow on /, /market, /track, /stores/request, /account, /contact at 320–1440 px in ckb/en/ar; topnav visible only ≥1024 px with 5 links; scanner typed-code path opens /track). Not run locally: WebKit (no browser in sandbox). Layout lock in CI remains red from earlier design PRs (stale baselines/old header constants) — see I-7 notes; not caused by this change.

## 2026-12-17 — Layout lock aligned with the Test App design; regressions fixed

Layout lock had been red since #194 (16 Dec) because its geometry and baselines still described the old reference home. Branch `claude/layout-lock-test-app`:
- **Real regressions fixed:** Bring For Me inputs/submit disabled until hydration again (guard dropped by #194; a first submission could be lost); empty states centred again, as in the Test App, in every script; footer links back to 44 px touch targets; footer clears the opaque bottom wrapper (8 px of the last line was hidden); header column = Test App `.wrap` (1180 px, 16 px), so header, search pill and content share one edge.
- **Tests updated to the approved design, same intent:** header row 54/62 px, bottom bar 8 px above the edge (#206), desktop journey via the Test App top navigation, header search selector, homepage/header/AI/edge checks on the Test App structure (order, honesty, reachability, edges, touch targets), quote expectations with the Cologne default origin (#194), shared footer on store discovery. Hero-silk specs skipped with reason (silk hero not on the Test App home since #209; they hung the WebGL step).
- **Baselines:** all 366 re-rendered in the official image (dispatch run 50168784517: 705 passed, 1 flaky, 0 failed, WebGL step green) and reviewed.
- Local gate: typecheck, eslint 0 errors, `npm test` 557/557, Chromium layout 457/457.

## 2026-12-18 — One unified model/size card (owner request, with video reference)

Branch `feat/unified-model-size-card`. Owner instruction (2026-12-18, Sorani, with a reference video): merge the homepage example's two cards into ONE modern, professional card, no gaps. Root causes found: fixed card height (23.5rem) plus a 38/62 side-by-side grid clipped content and wrapped the numbers one word per line on phones; the size finder lived in a second card; number inputs clamped on every keystroke (typing 165 became 120); the size chart was one size too small (88/68/96 gave S while a model with those measurements wears M). Changes: `model-info-card.tsx` (shared `ModelStrip`, `SizeRow` five equal buttons, `MeasureInput` with draft text, one `article` card: gallery, product, model strip, sizes, add to cart, size finder), `model-info.ts` (nominal size chart XS 80/62/88, S 84/66/92, M 88/70/96, L 94/76/102), `model-info.test.ts`. Brand colours, logo, slogan, tokens and R&L AI untouched. Local gate: typecheck clean, eslint clean on changed files, model-info + layout-lock static tests pass. Layout baselines must be re-rendered in CI (home page changed).

## 2026-12-18 — Compact product detail card (owner request, screen recording)

Branch `feat/product-card-compact`. Scope: `src/components/model-info-card.tsx` only (+ image files). Gallery height 280–350px (`clamp(17.5rem,78vw,21.875rem)`) with `object-contain`, only the active photo rendered (others load on demand); AI photos moved out of the JS bundle (`src/lib/model-showcase-data.ts`, about 190 KB of base64) into `public/ta/ai-model-{1,2,3}.webp` (same bytes, 30-day cache rule in `public/_headers`); tighter paddings, compact EU/US, title+price on one line, size label and model-size legend on one line, 40px size buttons, measurements accordion with `aria-controls`. Calculations unchanged. Checked locally in Chromium at 320/375/390/430/1280: no horizontal overflow, carousel, size select, accordion and typing work. Layout baselines re-rendered in CI.

## 2026-12-30 — Trust, ordering and rate fixes (seven owner tasks)

Branch `claude/trust-order-fixes-20261230`. Owner instruction (2026-12-30): R&L does both, buying after the customer approved the full quote and shipping items the customer already bought.

1. FAQ, home, `/terms` service text and the R&L AI "how do I order" answer say the same in 7 languages (R&L AI change explicitly requested, copy only; identity, scope, shortcuts and policy untouched).
2. Home market slide, comparison slide and "Today's offers" appear only with real products (`marketClaims`); an empty `/market` makes no comparison claim. The existing platform editor in `/admin` has phone-friendly product and offer fields, a photo upload (small JPEG stored with the product, served by `/api/market/image/<slug>`) and one-tap publish/hide.
3. `/stores/request` submits without an account: `guest:<hash>` user id, name plus phone or email, bot gate, honeypot, per-IP and hourly limits, same-day duplicate protection. Staff see the contact in `/admin`, the CRM gets the customer, `/track` shows status only. A guest's yes to the quote is recorded by staff. `/privacy` updated.
4. Contact details in `src/lib/contact.ts` only; [email steps](../operations/contact-and-email.md); [terms proposal](../operations/terms-complaints-proposal.md), not published.
5. EUR→IQD: scheduled job `fx.update` (existing cron, Frankfurter v2, free, no key), stored in `crm_job_runs.result`; ±10% jump guard; owner override = `fx.EUR` in `/dr` price control; real date and source always shown.
6. Sample card without price and cart; the server refuses every sample item (`sample`).
7. Third-party logo files removed; plain names; "six brands, one app" removed.

No migration, no new service, no cost. Verified locally: typecheck, lint 0 errors, unit/database tests, production build, and the built Worker against a local PostgreSQL 16 in a 390 px browser (guest request → owner view; product add → publish → edit → hide; scheduler fetched the real rate). Release evidence: see deployments.md.

# R&L Test App design transfer (2026-12-17)

Owner authorised moving the R&L Test App design onto production rlgo.net without
cutting anything and without breaking the foundation (database, APIs, routes, CRM,
Marketplace, Tracking, auth, seven languages). Logo artwork untouched.

Transferred: owner red #c40308 / highlight #f01820 / deep #8a0205, pure white
#FFFFFF surfaces, neutral grey only (no pink); red silk accent at top corners;
two-pill header (menu, support, centred logo, language, cart/bring; search pill
with R&L AI); white floating bottom navigation with red active underline;
standard-size carousel with peeking sides; uniform paired cards (2/3/4);
brand rail with official logos; per-brand sections from real marketplace items;
fashion rail linking real fashion subcategories (no invented garment prices);
how-it-works three steps; owner price control panel in /dr editing the existing
SUPER_ADMIN bfm_settings registry (per-kg, minimums, IQD rates, customs %,
fees). The stored IQD rate value itself was not changed.

Not transferred (no real backend; nothing faked): auction, customer
wallet/points/coupons balance, barcode scanner, marketplace checkout cart.
Notifications remain the existing account/marketplace inbox data; no fake badge.
Rollback: revert this PR merge commit; service worker rl-sw-v16 then refreshes phones.

## Home migration, step 2 (2026-12-17, branch `claude/test-app-home-migration-20261217`)

Owner asked for an exact Test App migration. Homepage now uses the Test App's own markup and
stylesheet (rules copied verbatim, scoped under `.ta-home` in `src/styles/test-app-home.css`):
moving carousel (clones, peeking cards, 4.2 s autoplay, swipe/keys/dots) replacing the text hero,
three steps, "جلوبەرگ" heading, category tiles, six store cards (Amazon, Idealo, eBay, DHL,
Zalando, R&L with the Test App's logo files), per-brand offer sections on real marketplace items.
Header follows the Test App's physical order (cart, Kurdistan flag, support · logo · notifications,
menu). Fashion rails follow its order men → women → kids, with the Test App's own women's and kids'
photos instead of reused men's pieces. Images: `public/ta/*.webp` (recompressed from the export).

Honest adaptations (not faked): no auction slide or auction/compare pages, no test-sample prices,
discounts, ratings, deal countdown or notification badge count; R&L AI pill label unchanged (AI
baseline is owner-protected). Not yet migrated: New Arrivals + fitting room, fashion info panel
(serif title layout), desktop top navigation pills, scan button, and the other Test App views
(market, compare, auction, wallet, orders, notifications, profile, ship) — they need real backends
or a separate owner decision. Rollback: revert the merge commit (SW `rl-sw-v24`).

## Desktop top navigation + box scanner (2026-12-17, branch `claude/test-app-topnav-scan`)

From the "not yet migrated" list above: the Test App's desktop top navigation pills (`.topnav`)
and its box scanner (`#scanBtn` / `#scanWrap`), both on real routes and data.
- Top navigation: shown from 64rem, where the bottom bar hides, so every width has exactly one
  primary navigation. Same five routes, order and labels as the bottom bar (home, market,
  Bring For Me, tracking, account); the Test App's orders/wallet/notifications/profile already
  alias to the account page there. No compare/auction/wallet entries (no backend).
- Box scanner: scan button in the search pill after R&L AI. Camera (BarcodeDetector where the
  browser has it; torch, pause, flip) or a typed code; the result opens the existing `/track?id=`
  lookup. Nothing is stored or sent elsewhere. `Permissions-Policy` already allows `camera=(self)`.
- Also fixed: `/contact` email card overflowed 3 px at 320 px (`min-w-0`, width cap kept).
- Files: `src/components/box-scanner.tsx`, `src/lib/test-app-nav-copy.ts` (7 languages),
  `src/styles/test-app-nav.css`, `src/components/site-header.tsx`, `src/styles.css`,
  `src/routes/contact.tsx`, `public/sw.js` (`rl-sw-v26`).
- Still not migrated: New Arrivals + fitting room, fashion info panel, and the Test App views
  that need a backend or owner decision (compare, auction, wallet).
- Rollback: revert the merge commit.

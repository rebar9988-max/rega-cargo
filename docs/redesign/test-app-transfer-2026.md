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

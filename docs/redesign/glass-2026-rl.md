# R&L — Calm Luxury 3D Liquid Glass 2026

Owner-authorised redesign (2026-12-16), fixing the 20-point audit of www.rlgo.net.
Independent R&L identity (Pearl White + Ruby Red); same design philosophy as Rega24 V4,
no shared code/branding. Target.com was used only as pattern inspiration (prominent search,
clear category navigation, service entry points, clean cards, trust/footer structure),
adapted originally for R&L shipping/marketplace. No layout, branding, text or assets copied.
Logo artwork is untouched. Routes, APIs, database, CRM, Marketplace, Tracking and pricing
formulas are preserved. No fake data, prices, reviews or deals.

## Stages
1. Audit: 20 points (hero, two design systems, example products, sticky-header overlap,
   carousel clipping, category pills/footer, translation/language switch, RTL/LTR text,
   copy, empty Marketplace, disabled Bring For Me form, no FAQ, calculator origin/minimum/IQD
   date, Impressum placeholders, contact identity, trust, mobile header, menu, tap targets,
   performance feel).
2. Design tokens: `src/styles/glass-2026.css` (pearl, ruby, glass surfaces, 3D card shadows,
   radius, tap target) over existing tokens; Vazirmatn first for Kurdish/Arabic script.
3. Components: one transparent glass header, floating glass bottom navigation, 3D glass
   cards, smaller service-first hero with trust strip, carousel centre larger/sides readable,
   unified menu/footer on every public page, step headings on Bring For Me, FAQ on Contact.
4. Implementation: copy in all seven languages for the hero/service lines (native review
   still required where marked), Cologne warehouse origin (existing Rhine-area factor, no
   invented price), explicit mode-minimum amount, Marketplace search/filters always visible,
   form fields enabled immediately, language switch applies without reload, Latin-script
   text reads left-to-right inside the fixed RTL layout shell (owner layout policy preserved).
5. Testing/CI/merge/deploy: GitHub quality gate + Workers Builds; live verification after merge.

## Honest limits / owner blockers
- Impressum/company/register/VAT/representative details are still pending in
  `src/lib/legal-copy.ts` / `business-approved.json`. Nothing was invented; the owner must
  supply verified legal details before launch claims. Contact remains the existing email and
  Cologne warehouse city; no phone/street address was invented.
- IQD rate remains the existing 1 € = 1,520 IQD dated 2026-10-08, shown with its date.
  Updating it needs an owner-approved rate; no fake fresh rate was published.
- Marketplace featured rail shows only real stored products; when empty it shows an honest
  request card instead of example products.
- Rate-sheet PDF still lists the pre-Cologne origin set; regenerate with `npm run rate-sheet`
  to include Cologne (lock hash intentionally unchanged until then).
- CARE+ is not promoted as available; the banner now points to real tracking.

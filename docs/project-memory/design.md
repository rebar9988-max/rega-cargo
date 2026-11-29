# Design and brand

Authoritative rules: [AGENTS.md](../../AGENTS.md) "DESIGN SYSTEM RULES". Implementation detail:
[DEPLOY.md](../../DEPLOY.md) "Brand logo", "Brand typography", "Layout lock". Redesign history: [docs/redesign/](../redesign/README.md).

## Never change
- **Logo**: owner-supplied red/white R&L artwork, source `public/rl-logo.png`; derived `rl-mark-168.webp`, favicons, icons, `og.jpg`. Only cropped/resized, never redrawn, mirrored or paired with a wordmark. New art ships under a new filename and a bumped `sw.js` `VERSION`.
- Red is an **accent only**: `--rl-brand #dd0303` (buttons), `--rl-accent #b80000` (text/links/focus). White/off-white surfaces, near-black text.
- Slogan: "MOVE SMART. DELIVER FAST."

## System
- Tokens: `src/styles/tokens.css` (semantic colour light/dark, spacing 8px grid, radius, motion), type scale in `src/styles.css`, components in `src/styles/design-system.css`, primitives in `src/components/ui.tsx`. Browse at `/_design`.
- Buttons: one `.rl-button` primitive with `data-variant` primary|secondary|ghost|danger.
- Fonts (self-hosted, `font-display: swap`): Noto Sans Arabic for ckb/ar/fa (Vazirmatn fallback), Inter subsets for Latin and numbers. Western digits everywhere.
- Direction: `<html dir="rtl">` always; `lang` follows locale; `data-textdir` carries the language's text direction. CSS logical properties only; directional icons flip.
- Motion 150–250 ms, respects `prefers-reduced-motion`. Full dark mode; theme applied before first paint (`src/lib/appearance-script.ts`, CSP hash tested).

## Layout lock
Breakpoints phone <768 · tablet 768–1023 · laptop ≥1024; content max 1200px; gutters 16/24/32.
Guards: `src/lib/layout-lock.test.ts` (in `npm test`) and `tests/layout/` Playwright (Chromium + WebKit; Firefox for `premium.spec.ts` only) with screenshot baselines in `tests/layout/__screenshots__/`.
**A baseline change is a design change.** Re-render only in the official image (CI workflow `update_baselines`, or `npm run test:layout:update`), never from a local browser.

## Header and category strip (phones/tablets, 2026-10-12, PR #78, live as `2e724d37`)
Below 1024px the header is one 64px brand-red row (menu, logo, search button, language, account) and the ten primary categories sit directly under it as a horizontally scrollable strip (`CategoryStrip` in `components/site-header.tsx`): icon above a two-line label, active category from `?cat=` (soft tile + 3px red underline), `food` visible but not a link, "More" opens the menu sheet. The search button focuses the existing (visually hidden) field in the same tap. Desktop header row and mega menu are unchanged. Owner reference: chat screenshot 2026-10-12. Label box is a fixed two lines with one line height for every script so pages sit at the same height in every language.

## Content rules that affect design
- No fake data (prices, ratings, stock, reviews, delivery promises). Catalogue photos are labelled examples.
- Store/brand logos keep a visible "not an official partner" note.

## Shipping separation (source change pending release, 2026-10-12)

`components/shipping-page.tsx` and `styles/shipping.css` own the `/quote` presentation. `components/bazaar-page.tsx` owns the store catalogue. Shipping forms and tracking are no l…16011 tokens truncated…اڵا، سکاڵا یان کۆدی داواکاری",
    searchHint: "گەڕان تەنها لەو تۆمارانە دەکات کە لەم داشبۆردە بارکراون.",
    noMatches: "هیچ تۆمارێکی بارکراو لەگەڵ ئەم گەڕانەدا نەگونجا.",
  },
  ku: {
    lede: "Dîtineke zelal ji rewşa R&L û karên li benda vekolînê.",
    overview: "Kurte",
    overviewLede: "Hejmara zindî ya daneya platformê.",
    activeUsers: "Hesabên çalak",
    approvedSellers: "Firoşkarên pejirandî",
    publishedProducts: "Berhemên weşandî",
    pendingActions: "Karên li bendê",
    addUser: "Hesabekî bikarhêner zêde bike",
    queues: "Rêzikên vekolînê",
    queuesLede: "Rêzikekê hilbijêre da ku tomarên dawî vekolîn û biryar bidî.",
    sellerRequests: "Daxwazên firoşkar û rolan",
    productsToReview: "Berhemên li benda vekolînê",
    offersToReview: "Pêşniyarên li benda vekolînê",
    reviewsToReview: "Nirxandinên li benda vekolînê",
    openReports: "Gilîyên vekirî",
    receivedRequests: "Daxwazên nû",
    latestRequests: "Daxwazên dawî",
    noRequests: "Hê daxwazek nehatiye.",
    allRequests: "Rêzika daxwazan veke",
    limitedList: "Lîste heta 20 tomar nîşan dide; hejmar li ser rêzikê tevahî ye.",
    queueEmpty: "Di vê rêzikê de tu tomar li bendê nîne.",
    searchLabel: "Di tomarên barkirî û daxwazan de bigere",
    searchPlaceholder: "Li nav, berhem, gilî an referansa daxwazê bigere",
    searchHint: "Gerin tenê tomarên ku niha di dashboardê de barkirî ne kontrol dike.",
    noMatches: "Tu tomarên barkirî bi vê lêgerînê re li hev nehatin.",
  },
  en,
  de: {
    lede: "Ein klarer Überblick über R&L und die anstehenden Aufgaben.",
    overview: "Übersicht",
    overviewLede: "Aktuelle Zahlen aus der Plattformdatenbank.",
    activeUsers: "Aktive Konten",
    approvedSellers: "Freigegebene Verkäufer",
    publishedProducts: "Veröffentlichte Produkte",
    pendingActions: "Offene Aufgaben",
    addUser: "Benutzerkonto hinzufügen",
    queues: "Prüfwarteschlangen",
    queuesLede: "Wählen Sie eine Warteschlange, um aktuelle Einträge zu prüfen und zu bearbeiten.",
    sellerRequests: "Verkäufer- und Rollen-Anfragen",
    productsToReview: "Zu prüfende Produkte",
    offersToReview: "Zu prüfende Angebote",
    reviewsToReview: "Zu prüfende Bewertungen",
    openReports: "Offene Meldungen",
    receivedRequests: "Neue Anfragen",
    latestRequests: "Neueste Anfragen",
    noRequests: "Es sind noch keine Anfragen eingegangen.",
    allRequests: "Anfragen öffnen",
    limitedList: "Die Liste zeigt bis zu 20 Einträge. Das Abzeichen zeigt die Gesamtzahl.",
    queueEmpty: "In dieser Warteschlange wartet nichts.",
    searchLabel: "Geladene Prüfeinträge und Anfragen durchsuchen",
    searchPlaceholder: "Namen, Produkte, Meldungen oder Referenzen suchen",
    searchHint: "Die Suche berücksichtigt die aktuell in diesem Dashboard geladenen Einträge.",
    noMatches: "Keine geladenen Einträge passen zu dieser Suche.",
  },
  ar: {
    lede: "نظرة واضحة على عمليات R&L والمهام التي تنتظر المراجعة.",
    overview: "نظرة عامة",
    overviewLede: "أعداد مباشرة من قاعدة بيانات المنصة.",
    activeUsers: "الحسابات النشطة",
    approvedSellers: "البائعون المعتمدون",
    publishedProducts: "المنتجات المنشورة",
    pendingActions: "المهام التي تحتاج إلى متابعة",
    addUser: "إضافة حساب مستخدم",
    queues: "قوائم المراجعة",
    queuesLede: "اختر قائمة لمراجعة أحدث العناصر واتخاذ إجراء.",
    sellerRequests: "طلبات البائعين والأدوار",
    productsToReview: "منتجات للمراجعة",
    offersToReview: "عروض للمراجعة",
    reviewsToReview: "تقييمات للمراجعة",
    openReports: "البلاغات المفتوحة",
    receivedRequests: "الطلبات الجديدة",
    latestRequests: "أحدث الطلبات",
    noRequests: "لم تصل أي طلبات بعد.",
    allRequests: "فتح قائمة الطلبات",
    limitedList: "تعرض القائمة حتى 20 عنصراً. يشير الشريط إلى العدد الكامل.",
    queueEmpty: "لا توجد عناصر تنتظر في هذه القائمة.",
    searchLabel: "ابحث في عناصر المراجعة والطلبات المحمّلة",
    searchPlaceholder: "ابحث بالاسم أو المنتج أو البلاغ أو مرجع الطلب",
    searchHint: "يشمل البحث العناصر المحمّلة حالياً في لوحة التحكم فقط.",
    noMatches: "لا توجد عناصر محمّلة تطابق هذا البحث.",
  },
  fa: {
    lede: "نمایی روشن از وضعیت R&L و کارهای در انتظار بررسی.",
    overview: "نمای کلی",
    overviewLede: "آمار زنده از پایگاه دادهٔ پلتفرم.",
    activeUsers: "حساب‌های فعال",
    approvedSellers: "فروشندگان تأییدشده",
    publishedProducts: "کالاهای منتشرشده",
    pendingActions: "کارهای نیازمند پیگیری",
    addUser: "افزودن حساب کاربری",
    queues: "صف‌های بررسی",
    queuesLede: "برای بررسی موارد تازه و انجام اقدام، یک صف را انتخاب کنید.",
    sellerRequests: "درخواست‌های فروشنده و نقش",
    productsToReview: "کالاهای در انتظار بررسی",
    offersToReview: "پیشنهادهای در انتظار بررسی",
    reviewsToReview: "نظرهای در انتظار بررسی",
    openReports: "گزارش‌های باز",
    receivedRequests: "درخواست‌های تازه",
    latestRequests: "آخرین درخواست‌ها",
    noRequests: "هنوز درخواستی نرسیده است.",
    allRequests: "باز کردن صف درخواست‌ها",
    limitedList: "فهرست حداکثر ۲۰ مورد را نشان می‌دهد؛ نشانگر تعداد کامل صف را دارد.",
    queueEmpty: "موردی در این صف منتظر نیست.",
    searchLabel: "جستجو در موارد بارگذاری‌شده و درخواست‌ها",
    searchPlaceholder: "جستجو با نام، کالا، گزارش یا کد درخواست",
    searchHint: "جستجو فقط مواردی را بررسی می‌کند که اکنون در داشبورد بارگذاری شده‌اند.",
    noMatches: "مورد بارگذاری‌شده‌ای با این جستجو پیدا نشد.",
  },
  tr: {
    lede: "R&L işlemlerini ve inceleme bekleyen işleri net biçimde görün.",
    overview: "Genel bakış",
    overviewLede: "Platform veritabanından güncel sayılar.",
    activeUsers: "Etkin hesaplar",
    approvedSellers: "Onaylı satıcılar",
    publishedProducts: "Yayımlanan ürünler",
    pendingActions: "İlgilenilmesi gereken işler",
    addUser: "Kullanıcı hesabı ekle",
    queues: "İnceleme kuyrukları",
    queuesLede: "Son kayıtları incelemek ve işlem yapmak için bir kuyruk seçin.",
    sellerRequests: "Satıcı ve rol istekleri",
    productsToReview: "İncelenecek ürünler",
    offersToReview: "İncelenecek teklifler",
    reviewsToReview: "İncelenecek değerlendirmeler",
    openReports: "Açık bildirimler",
    receivedRequests: "Yeni istekler",
    latestRequests: "Son istekler",
    noRequests: "Henüz istek gelmedi.",
    allRequests: "İstek kuyruğunu aç",
    limitedList: "Liste en fazla 20 kayıt gösterir. Rozet toplam sayıyı gösterir.",
    queueEmpty: "Bu kuyrukta bekleyen kayıt yok.",
    searchLabel: "Yüklenen inceleme kayıtlarında ve isteklerde ara",
    searchPlaceholder: "Ad, ürün, bildirim veya istek referansı ara",
    searchHint: "Arama yalnızca bu panoda şu anda yüklenmiş kayıtları kontrol eder.",
    noMatches: "Yüklenmiş kayıtlar arasında eşleşme yok.",
  },
};

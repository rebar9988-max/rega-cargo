import type { Lang } from "./langs.ts";

/**
 * Copy for the reference homepage (header, hero, categories, featured examples, two banners and
 * four benefit cards). Every line describes something the platform really does: no discounts,
 * prices, ratings, stock, insurance or partnership claims. The Sorani strings follow the owner's
 * reference; where the reference promised something the platform does not offer, the honest
 * equivalent is used instead (documented in docs/implementation/RL_DESIGN_PROGRESS.md).
 */
export type RefHomeCopy = {
  searchPlaceholder: string;
  search: string;
  ai: string;
  aiLabel: string;
  menu: string;
  language: string;
  eyebrow: string;
  /** Two lines; the first is black, the second brand red. */
  titleLines: readonly [string, string];
  lede: string;
  shop: string;
  compare: string;
  categoriesTitle: string;
  categoriesAll: string;
  cats: {
    phone: string;
    laptop: string;
    audio: string;
    wearables: string;
    gaming: string;
    home: string;
    fashion: string;
    more: string;
  };
  featuredTitle: string;
  featuredAll: string;
  featuredNote: string;
  priceAwaiting: string;
  example: string;
  addRequest: string;
  bringTitle: string;
  bringBody: string;
  bringCta: string;
  careTitle: string;
  careBody: string;
  careSoon: string;
  careCta: string;
  benefits: readonly { title: string; body: string }[];
  trust: readonly string[];
  featuredEmptyTitle: string;
  featuredEmptyBody: string;
  trackCta: string;
  quoteCta: string;
  brandsTitle: string;
  fashionTitle: string;
  howTitle: string;
};

const en: RefHomeCopy = {
  searchPlaceholder: "Search products or stores…",
  search: "Search",
  ai: "R&L AI assistant",
  aiLabel: "R&L AI",
  menu: "Menu",
  language: "Language",
  eyebrow: "Europe → Kurdistan & Iraq",
  titleLines: ["Shop in Europe.", "Delivered by R&L."],
  lede: "Send a product link or ship a parcel. Cologne warehouse, clear euro and dinar prices, and tracking with your code.",
  shop: "Bring For Me",
  compare: "Compare prices",
  categoriesTitle: "Shop by category",
  categoriesAll: "All categories",
  cats: {
    phone: "Mobile & tech",
    laptop: "Laptops & computers",
    audio: "Headphones & audio",
    wearables: "Wearables",
    gaming: "Gaming",
    home: "Home & living",
    fashion: "Fashion",
    more: "More",
  },
  featuredTitle: "Featured in the Marketplace",
  featuredAll: "All stores",
  featuredNote: "Photos are examples only, not available stock.",
  priceAwaiting: "Price awaiting confirmation",
  example: "Example",
  addRequest: "Request this item",
  bringTitle: "Bring For Me",
  bringBody: "From European stores to Kurdistan and Iraq.",
  bringCta: "Learn more",
  careTitle: "Track every parcel",
  careBody: "Follow your order or parcel with the tracking code R&L gives you.",
  careSoon: "Tracking",
  careCta: "Track a parcel",
  benefits: [
    { title: "Clear prices", body: "Euro and dinar, by chargeable weight" },
    { title: "Track your parcel", body: "Follow it with your tracking code" },
    { title: "Store requests", body: "Order from European stores" },
    { title: "Saved stores", body: "Keep your favourite stores" },
  ],
  trust: ["Cologne warehouse", "Euro & dinar prices", "Reviewed before buying", "Tracking code"],
  featuredEmptyTitle: "No Marketplace products listed yet",
  featuredEmptyBody: "Send a product link from a European store and R&L will review availability and costs before anything is confirmed.",
  trackCta: "Track",
  quoteCta: "Shipping price",
  brandsTitle: "Brands",
  fashionTitle: "Fashion collection",
  howTitle: "How it works",
};

// TODO(translate-review): all Sorani lines were written from the owner's reference; spelling of
// "پێشنیار" follows official orthography (the reference printed "پێشنیهاد").
const ckb: RefHomeCopy = {
  searchPlaceholder: "گەڕان بەدوای کاڵا یان فرۆشگا…",
  search: "گەڕان",
  ai: "یاریدەدەری R&L AI",
  aiLabel: "R&L AI",
  menu: "مەنیو",
  language: "زمان",
  eyebrow: "ئەوروپا ← کوردستان و عێراق",
  titleLines: ["لە ئەوروپا بکڕە.", "R&L دەیهێنێت."],
  // The reference keeps this line in English inside the Sorani composition.
  lede: "لینکی کاڵایەک بنێرە یان بارێک بنێرە. کۆگای کۆڵن، نرخ بە یۆرۆ و دینار، شوێنپێکردن بە کۆدەکەت.",
  shop: "کاڵام بۆ بهێنەوە",
  compare: "نرخەکان بەراورد بکە",
  categoriesTitle: "بەپێی کاتیگۆری بکڕە",
  categoriesAll: "هەموو کاتیگۆرییەکان",
  cats: {
    phone: "مۆبایل و تەکنەلۆژی",
    laptop: "لاپتۆپ و کۆمپیوتەر",
    audio: "گوێگرە و هێدفۆن",
    wearables: "وێرابڵ",
    gaming: "یاری و گەیمینگ",
    home: "ماڵ و ژیان",
    fashion: "جل و پۆشاک",
    more: "زیاتر",
  },
  featuredTitle: "دیارەکان لە بازاڕدا",
  featuredAll: "هەموو فرۆشگاکان",
  featuredNote: "وێنەکان تەنها نموونەن، نەک کاڵای بەردەست.",
  priceAwaiting: "نرخ چاوەڕوانی پشتڕاستکردنەوەیە",
  example: "نموونە",
  addRequest: "داواکاری بۆ ئەم کاڵایە",
  bringTitle: "کاڵام بۆ بهێنەوە",
  bringBody: "لە فرۆشگا ئەوروپییەکانەوە بۆ کوردستان و عێراق.",
  bringCta: "زیاتر بزانە",
  careTitle: "هەموو بارێک شوێنپێ بکە",
  careBody: "بە کۆدی شوێنپێکردنی R&L داواکاری یان بارەکەت بەدواداچوون بکە.",
  careSoon: "شوێنپێکردن",
  careCta: "بار شوێنپێ بکە",
  benefits: [
    { title: "نرخی ڕوون", body: "بە یۆرۆ و دینار، بەپێی کێشی حیسابکراو" },
    { title: "بارەکەت بەدواداچوون بکە", body: "بە کۆدی بەدواداچوون" },
    { title: "داواکاری فرۆشگا", body: "لە فرۆشگا ئەوروپییەکان داوا بکە" },
    { title: "فرۆشگا دڵخوازەکان", body: "فرۆشگاکانی خۆت هەڵبگرە" },
  ],
  trust: ["کۆگای کۆڵن", "نرخ بە یۆرۆ و دینار", "پێش کڕین دەپشکنرێت", "کۆدی شوێنپێکردن"],
  featuredEmptyTitle: "هێشتا کاڵایەک لە بازاڕدا تۆمار نەکراوە",
  featuredEmptyBody: "لینکی کاڵایەک لە فرۆشگایەکی ئەوروپی بنێرە؛ R&L بوون و تێچوو دەپشکنێت پێش پشتڕاستکردنەوەی هەر شتێک.",
  trackCta: "شوێنپێکردن",
  quoteCta: "نرخی ناردن",
  brandsTitle: "براندەکان",
  fashionTitle: "کۆلێکشنی جلوبەرگ",
  howTitle: "چۆن کار دەکات",
};

// TODO(translate-review): Arabic copy.
const ar: RefHomeCopy = {
  searchPlaceholder: "ابحث عن منتج أو علامة أو خدمة…",
  search: "بحث",
  ai: "مساعد R&L AI",
  aiLabel: "R&L AI",
  menu: "القائمة",
  language: "اللغة",
  eyebrow: "أوروبا ← كردستان والعراق",
  titleLines: ["تسوّق في أوروبا.", "والتوصيل مع R&L."],
  lede: "أرسل رابط منتج أو اشحن طرداً. مستودع كولونيا، أسعار واضحة باليورو والدينار، وتتبع برمزك.",
  shop: "تصفّح واطلب",
  compare: "قارن الأسعار",
  categoriesTitle: "فئات السوق",
  categoriesAll: "كل الفئات",
  cats: {
    phone: "الجوال والتقنية",
    laptop: "اللابتوب والكمبيوتر",
    audio: "السماعات",
    wearables: "الأجهزة القابلة للارتداء",
    gaming: "الألعاب",
    home: "المنزل والحياة",
    fashion: "الملابس والأزياء",
    more: "المزيد",
  },
  featuredTitle: "المميز في السوق",
  featuredAll: "كل المتاجر",
  featuredNote: "الصور للتوضيح فقط وليست مخزوناً متاحاً.",
  priceAwaiting: "السعر بانتظار التأكيد",
  example: "مثال",
  addRequest: "اطلب هذا المنتج",
  bringTitle: "أحضره لي",
  bringBody: "من المتاجر الأوروبية إلى كردستان والعراق.",
  bringCta: "اعرف المزيد",
  careTitle: "تتبّع كل طرد",
  careBody: "تابع طلبك أو طردك برمز التتبع الذي تمنحك إياه R&L.",
  careSoon: "التتبع",
  careCta: "تتبّع طرداً",
  benefits: [
    { title: "أسعار واضحة", body: "باليورو والدينار حسب الوزن المحتسب" },
    { title: "تتبّع شحنتك", body: "برمز التتبع الخاص بك" },
    { title: "طلبات المتاجر", body: "اطلب من المتاجر الأوروبية" },
    { title: "المتاجر المفضلة", body: "احفظ متاجرك المفضلة" },
  ],
  trust: ["مستودع كولونيا", "أسعار باليورو والدينار", "مراجعة قبل الشراء", "رمز التتبع"],
  featuredEmptyTitle: "لا توجد منتجات مدرجة في السوق بعد",
  featuredEmptyBody: "أرسل رابط منتج من متجر أوروبي وستراجع R&L التوفر والتكاليف قبل تأكيد أي شيء.",
  trackCta: "التتبع",
  quoteCta: "سعر الشحن",
  brandsTitle: "العلامات",
  fashionTitle: "مجموعة الأزياء",
  howTitle: "كيف يعمل",
};

// TODO(translate-review): German, Persian, Turkish and Kurmanji hero/service lines below;
// remaining labels reuse English until native review (same convention as the catalogue copy).
const de: RefHomeCopy = {
  ...en,
  searchPlaceholder: "Produkte oder Shops suchen…",
  eyebrow: "Europa → Kurdistan & Irak",
  titleLines: ["In Europa einkaufen.", "Lieferung mit R&L."],
  lede: "Produktlink senden oder Paket versenden. Warenhaus in Köln, klare Preise in Euro und Dinar, Tracking mit Ihrem Code.",
  shop: "Für mich besorgen",
  categoriesTitle: "Nach Kategorie einkaufen",
  featuredTitle: "Aus dem Marktplatz",
  featuredEmptyTitle: "Noch keine Produkte auf dem Marktplatz",
  featuredEmptyBody: "Senden Sie einen Produktlink aus einem europäischen Shop; R&L prüft Verfügbarkeit und Kosten vor jeder Bestätigung.",
  trackCta: "Tracking",
  quoteCta: "Versandpreis",
  brandsTitle: "Marken",
  fashionTitle: "Modekollektion",
  howTitle: "So funktioniert es",
  trust: ["Warenhaus in Köln", "Preise in Euro & Dinar", "Prüfung vor dem Kauf", "Trackingcode"],
};
const fa: RefHomeCopy = {
  ...en,
  searchPlaceholder: "جستجوی کالا یا فروشگاه…",
  eyebrow: "اروپا ← کردستان و عراق",
  titleLines: ["از اروپا خرید کنید.", "تحویل با R&L."],
  lede: "لینک کالا بفرستید یا بسته ارسال کنید. انبار کلن، قیمت روشن به یورو و دینار، رهگیری با کد شما.",
  shop: "برای من بیاور",
  categoriesTitle: "خرید بر اساس دسته",
  featuredTitle: "برگزیده‌های بازار",
  featuredEmptyTitle: "هنوز کالایی در بازار ثبت نشده است",
  featuredEmptyBody: "لینک کالا را از فروشگاه اروپایی بفرستید؛ R&L موجودی و هزینه‌ها را پیش از هر تأییدی بررسی می‌کند.",
  trackCta: "رهگیری",
  quoteCta: "قیمت ارسال",
  brandsTitle: "برندها",
  fashionTitle: "کالکشن پوشاک",
  howTitle: "چگونه کار می‌کند",
  trust: ["انبار کلن", "قیمت به یورو و دینار", "بررسی پیش از خرید", "کد رهگیری"],
};
const tr: RefHomeCopy = {
  ...en,
  searchPlaceholder: "Ürün veya mağaza ara…",
  eyebrow: "Avrupa → Kürdistan & Irak",
  titleLines: ["Avrupa'dan alışveriş.", "R&L ile teslimat."],
  lede: "Ürün bağlantısı gönderin veya paket yollayın. Köln deposu, euro ve dinar ile net fiyatlar, kodunuzla takip.",
  shop: "Benim için getir",
  categoriesTitle: "Kategoriye göre alışveriş",
  featuredTitle: "Pazardan öne çıkanlar",
  featuredEmptyTitle: "Pazarda henüz ürün listelenmedi",
  featuredEmptyBody: "Avrupa mağazasından ürün bağlantısı gönderin; R&L her onaydan önce stok ve masrafları inceler.",
  trackCta: "Takip",
  quoteCta: "Kargo fiyatı",
  brandsTitle: "Markalar",
  fashionTitle: "Moda koleksiyonu",
  howTitle: "Nasıl çalışır",
  trust: ["Köln deposu", "Euro & dinar fiyatları", "Satın alma öncesi inceleme", "Takip kodu"],
};
const ku: RefHomeCopy = {
  ...en,
  searchPlaceholder: "Berhem an firotgehê bigere…",
  eyebrow: "Ewropa → Kurdistan & Iraq",
  titleLines: ["Ji Ewropayê bikire.", "Gihandin bi R&L."],
  lede: "Lînka berhemê bişîne an pakêtê bişîne. Depoya Kölnê, bihayên zelal bi euro û dînar, şopandin bi koda te.",
  shop: "Ji min re bîne",
  categoriesTitle: "Li gorî kategoriyê bikire",
  featuredTitle: "Ji bazarê yên bijarte",
  featuredEmptyTitle: "Hêj berhem li bazarê nehatine tomarkirin",
  featuredEmptyBody: "Lînka berhemekê ji firotgeha Ewropayê bişîne; R&L hebûn û mesrefan berî her piştrastkirinê kontrol dike.",
  trackCta: "Şopandin",
  quoteCta: "Bihayê şandinê",
  brandsTitle: "Brand",
  fashionTitle: "Koleksiyona cilûbergan",
  howTitle: "Çawa dixebite",
  trust: ["Depoya Kölnê", "Biha bi euro & dînar", "Kontrol berî kirînê", "Koda şopandinê"],
};
const ALL: Record<Lang, RefHomeCopy> = { en, ckb, ar, fa, de, tr, ku };

export function refHomeCopy(lang: Lang): RefHomeCopy {
  return ALL[lang];
}

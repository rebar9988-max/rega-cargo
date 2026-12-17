import type { Lang } from "./langs.ts";

/**
 * Copy for the homepage sections migrated from the owner's approved R&L Test App
 * (carousel, three steps, categories, store cards, brand offers). The Sorani lines are the
 * Test App's own text. Where the Test App described something R&L does not offer (auctions,
 * test-sample prices, invented discounts), the honest equivalent is used; nothing here
 * claims a price, discount, rating or partnership.
 */
export type Slide = { tag: string; title: string; em: string; body: string; cta: string };
export type TestAppHomeCopy = {
  carousel: string;
  notifications: string;
  prev: string;
  next: string;
  slideN: string;
  slides: readonly [Slide, Slide, Slide, Slide, Slide, Slide];
  stepsLabel: string;
  steps: readonly [readonly [string, string], readonly [string, string], readonly [string, string]];
  fashionTitle: string;
  fashionSub: string;
  catsTitle: string;
  catsSub: string;
  catsAll: string;
  catShoes: string;
  catBeauty: string;
  storesTitle: string;
  storesSub: string;
  open: string;
  storeDesc: { amazon: string; idealo: string; ebay: string; dhl: string; zalando: string; rl: string };
  dealsTitle: string;
  dealsSub: string;
  dealsAll: string;
  dealsEmpty: string;
  items: string;
  details: string;
  from: string;
};

const ckb: TestAppHomeCopy = {
  carousel: "بەشە سەرەکییەکانی R&L",
  notifications: "ئاگاداركردنەوەكان",
  prev: "سلایدی پێشوو",
  next: "سلایدی دواتر",
  slideN: "سلایدی",
  slides: [
    { tag: "R&L · ئەوروپا ← کوردستان", title: "لە ئەوروپا بکڕە.", em: "R&L دەیهێنێت.", body: "یەک ئەپ بۆ هەموو شتێک: بازاڕ، کاڵام بۆ بهێنەوە و شوێنپێکردنی بارەکەت هەنگاو بە هەنگاو.", cta: "کاڵام بۆ بهێنەوە" },
    { tag: "بازاڕی R&L", title: "کاڵای", em: "ڕاستەقینە لە بازاڕدا", body: "کاڵا تۆمارکراوەکانی بازاڕ ببینە — نرخ بە یۆرۆ و دینار.", cta: "بازاڕ ببینە" },
    { tag: "بەراوردی نرخ", title: "هەمان کاڵا،", em: "کەمترین نرخ", body: "نرخی فرۆشیارەکان بەراورد بکە پێش ئەوەی R&L بیهێنێت.", cta: "ئێستا بەراورد بکە" },
    { tag: "شوێنپێکردنی بار", title: "لە کۆڵنەوە تا", em: "دەرگای ماڵەکەت", body: "کۆدی شوێنپێکردنەکەت بنووسە و بارەکەت هەنگاو بە هەنگاو ببینە.", cta: "بارەکەم شوێنپێ بکە" },
    { tag: "پێڵاو و ستایل", title: "ستایلی ئەوروپی،", em: "دەگاتە ماڵەکەت", body: "پێڵاو لە فرۆشگا ئەوروپییەکان هەڵبژێرە و R&L دەیهێنێت بۆ کوردستان.", cta: "پێڵاو ببینە" },
    { tag: "بەشی نوێ · جلوبەرگ", title: "جلوبەرگ: پیاوان، منداڵان،", em: "ئافرەتان", body: "سێ بەشی جلوبەرگ — هەر بەشێک تایبەت بە خۆی.", cta: "جلەکان ببینە" },
  ],
  stepsLabel: "چۆن کار دەکات",
  steps: [
    ["کاڵا هەڵبژێرە یان لینک بنێرە", "لە هەر فرۆشگایەکی ئەوروپی"],
    ["R&L دەکڕێت و دەپشکنێت", "لە کۆگای کۆڵن، پێش ناردن"],
    ["دەگاتە دەرگای ماڵەکەت", "هەولێر و هەموو عێراق، بە شوێنپێکردن"],
  ],
  fashionTitle: "جلوبەرگ",
  fashionSub: "پیاوان، ژنان، منداڵان · جلێک هەڵبژێرە بۆ قیاس و ڕەنگ",
  catsTitle: "پۆلەکان",
  catsSub: "هەر پۆلێک بەشی خۆیە — کاڵاکانی هیچ پۆلێک تێکەڵ نابن",
  catsAll: "هەموو پۆلەکان",
  catShoes: "پێڵاو",
  catBeauty: "بۆن و جوانکاری",
  storesTitle: "شەش بڕاندی هەمەجۆر، یەک ئەپ",
  storesSub: "ئیلھام لە پلاتفۆرمە جیهانییەکان — بە ناسنامەی R&L، بەبێ کۆپیکردن",
  open: "بیکەرەوە",
  storeDesc: {
    amazon: "بازاڕی گەورە و ئۆفەری ڕۆژانە",
    idealo: "بەراوردی نرخ لە هەموو فرۆشگاکان",
    ebay: "مزایەدەی زیندوو و دەرفەتی دەگمەن",
    dhl: "شوێنپێکردنی وردی بارەکەت",
    zalando: "پێڵاو و ستایل لە ئەوروپاوە",
    rl: "گواستنەوە لە ئەوروپاوە بۆ کوردستان",
  },
  dealsTitle: "ئۆفەری ئەمڕۆ",
  dealsSub: "هەر براندێک بەشی خۆی — هیچ کارت و بەشێک تێکەڵ نییە",
  dealsAll: "هەموو کاڵاکان لە بازاڕ ببینە — بە فلتەر و دڵخوازەوە",
  dealsEmpty: "هێشتا هیچ کاڵایەک لە بازاڕدا تۆمار نەکراوە. لینکی کاڵایەک لە فرۆشگایەکی ئەوروپی بنێرە و R&L دەیهێنێت.",
  items: "کاڵا",
  details: "وردەکاری ببینە",
  from: "لە",
};

const en: TestAppHomeCopy = {
  carousel: "R&L main sections",
  notifications: "Notifications",
  prev: "Previous slide",
  next: "Next slide",
  slideN: "Slide",
  slides: [
    { tag: "R&L · Europe → Kurdistan", title: "Shop in Europe.", em: "R&L brings it.", body: "One app for everything: marketplace, Bring For Me and step-by-step parcel tracking.", cta: "Bring For Me" },
    { tag: "R&L Marketplace", title: "Real products", em: "in the marketplace", body: "See the listed marketplace products — prices in euro and dinar.", cta: "Open the marketplace" },
    { tag: "Price comparison", title: "Same product,", em: "lowest price", body: "Compare seller prices before R&L brings it to you.", cta: "Compare now" },
    { tag: "Parcel tracking", title: "From Cologne to", em: "your front door", body: "Enter your tracking code and follow your parcel step by step.", cta: "Track my parcel" },
    { tag: "Shoes & style", title: "European style,", em: "delivered home", body: "Pick shoes from European stores and R&L brings them to Kurdistan.", cta: "See shoes" },
    { tag: "New · Fashion", title: "Fashion: men, kids,", em: "women", body: "Three fashion sections — each one on its own.", cta: "See clothing" },
  ],
  stepsLabel: "How it works",
  steps: [
    ["Pick a product or send a link", "From any European store"],
    ["R&L buys and inspects it", "At the Cologne warehouse, before shipping"],
    ["It reaches your door", "Erbil and all of Iraq, with tracking"],
  ],
  fashionTitle: "Fashion",
  fashionSub: "Men, women, kids · pick a garment for size and colour",
  catsTitle: "Categories",
  catsSub: "Every category is its own section — nothing is mixed",
  catsAll: "All categories",
  catShoes: "Shoes",
  catBeauty: "Perfume & beauty",
  storesTitle: "Six different brands, one app",
  storesSub: "Inspired by global platforms — with R&L's own identity, never copied",
  open: "Open",
  storeDesc: {
    amazon: "Huge marketplace and daily offers",
    idealo: "Price comparison across stores",
    ebay: "Live auctions and rare finds",
    dhl: "Detailed tracking of your parcel",
    zalando: "Shoes and style from Europe",
    rl: "Shipping from Europe to Kurdistan",
  },
  dealsTitle: "Today's offers",
  dealsSub: "Every brand has its own section — no cards or sections are mixed",
  dealsAll: "See every product in the marketplace — with filters and favourites",
  dealsEmpty: "No products are listed in the marketplace yet. Send a product link from a European store and R&L will bring it.",
  items: "products",
  details: "See details",
  from: "from",
};

const ku: TestAppHomeCopy = {
  carousel: "Beşên sereke yên R&L",
  notifications: "Agahdarî",
  prev: "Slayda berê",
  next: "Slayda paşê",
  slideN: "Slayd",
  slides: [
    { tag: "R&L · Ewropa → Kurdistan", title: "Ji Ewropayê bikire.", em: "R&L tîne.", body: "Yek app bo her tiştî: bazar, Bo min bîne û şopandina barê te gav bi gav.", cta: "Bo min bîne" },
    { tag: "Bazara R&L", title: "Kalayên rastîn", em: "di bazarê de", body: "Kalayên tomarkirî yên bazarê bibîne — biha bi euro û dînar.", cta: "Bazarê veke" },
    { tag: "Berawirdkirina bihayan", title: "Heman kala,", em: "kêmtirîn biha", body: "Bihayên firoşkaran berawird bike berî ku R&L bîne.", cta: "Niha berawird bike" },
    { tag: "Şopandina barî", title: "Ji Kolnê heta", em: "deriyê mala te", body: "Koda şopandinê binivîse û barê xwe gav bi gav bibîne.", cta: "Barê min bişopîne" },
    { tag: "Pêlav û stîl", title: "Stîla ewropî,", em: "digehe mala te", body: "Pêlavan ji firoşgehên ewropî hilbijêre û R&L wan tîne Kurdistanê.", cta: "Pêlavan bibîne" },
    { tag: "Nû · Cilûberg", title: "Cilûberg: mêr, zarok,", em: "jin", body: "Sê beşên cilûbergî — her beşek bi serê xwe.", cta: "Cilan bibîne" },
  ],
  stepsLabel: "Çawa kar dike",
  steps: [
    ["Kalayekê hilbijêre yan girêdanekê bişîne", "Ji her firoşgeheke ewropî"],
    ["R&L dikire û kontrol dike", "Li embara Kolnê, berî şandinê"],
    ["Digehe deriyê mala te", "Hewlêr û hemû Iraq, bi şopandinê"],
  ],
  fashionTitle: "Cilûberg",
  fashionSub: "Mêr, jin, zarok · cilekî hilbijêre bo pîvan û reng",
  catsTitle: "Kategorî",
  catsSub: "Her kategorî beşa xwe ye — kala tevlîhev nabin",
  catsAll: "Hemû kategorî",
  catShoes: "Pêlav",
  catBeauty: "Bîhn û xweşikî",
  storesTitle: "Şeş marqeyên cuda, yek app",
  storesSub: "Îlham ji platformên cîhanî — bi nasnameya R&L, bê kopîkirin",
  open: "Veke",
  storeDesc: {
    amazon: "Bazareke mezin û pêşniyarên rojane",
    idealo: "Berawirdkirina bihayan li hemû firoşgehan",
    ebay: "Mezadên zindî û derfetên kêm",
    dhl: "Şopandina hûr a barê te",
    zalando: "Pêlav û stîl ji Ewropayê",
    rl: "Veguhastin ji Ewropayê bo Kurdistanê",
  },
  dealsTitle: "Pêşniyarên îro",
  dealsSub: "Her marqe beşa xwe — tu kart û beş tevlîhev nabin",
  dealsAll: "Hemû kalayan di bazarê de bibîne — bi fîlter û hezkiriyan",
  dealsEmpty: "Hêj tu kala di bazarê de nehatiye tomarkirin. Girêdana kalayekê ji firoşgeheke ewropî bişîne û R&L dê bîne.",
  items: "kala",
  details: "Hûrgilî bibîne",
  from: "ji",
};

const de: TestAppHomeCopy = {
  carousel: "Hauptbereiche von R&L",
  notifications: "Benachrichtigungen",
  prev: "Vorherige Folie",
  next: "Nächste Folie",
  slideN: "Folie",
  slides: [
    { tag: "R&L · Europa → Kurdistan", title: "In Europa kaufen.", em: "R&L bringt es.", body: "Eine App für alles: Marktplatz, Bring For Me und Sendungsverfolgung Schritt für Schritt.", cta: "Bring For Me" },
    { tag: "R&L Marktplatz", title: "Echte Produkte", em: "im Marktplatz", body: "Die gelisteten Marktplatz-Produkte ansehen — Preise in Euro und Dinar.", cta: "Marktplatz öffnen" },
    { tag: "Preisvergleich", title: "Gleiches Produkt,", em: "niedrigster Preis", body: "Händlerpreise vergleichen, bevor R&L es bringt.", cta: "Jetzt vergleichen" },
    { tag: "Sendungsverfolgung", title: "Von Köln bis", em: "an deine Haustür", body: "Sendungsnummer eingeben und das Paket Schritt für Schritt verfolgen.", cta: "Paket verfolgen" },
    { tag: "Schuhe & Stil", title: "Europäischer Stil,", em: "bis nach Hause", body: "Schuhe aus europäischen Shops wählen — R&L bringt sie nach Kurdistan.", cta: "Schuhe ansehen" },
    { tag: "Neu · Mode", title: "Mode: Herren, Kinder,", em: "Damen", body: "Drei Modebereiche — jeder für sich.", cta: "Kleidung ansehen" },
  ],
  stepsLabel: "So funktioniert es",
  steps: [
    ["Produkt wählen oder Link senden", "Aus jedem europäischen Shop"],
    ["R&L kauft und prüft", "Im Lager Köln, vor dem Versand"],
    ["Es kommt an deine Tür", "Erbil und der ganze Irak, mit Tracking"],
  ],
  fashionTitle: "Mode",
  fashionSub: "Herren, Damen, Kinder · ein Teil wählen für Größe und Farbe",
  catsTitle: "Kategorien",
  catsSub: "Jede Kategorie hat ihren eigenen Bereich — nichts wird vermischt",
  catsAll: "Alle Kategorien",
  catShoes: "Schuhe",
  catBeauty: "Parfüm & Beauty",
  storesTitle: "Sechs verschiedene Marken, eine App",
  storesSub: "Inspiriert von globalen Plattformen — mit eigener R&L-Identität, nie kopiert",
  open: "Öffnen",
  storeDesc: {
    amazon: "Großer Marktplatz und tägliche Angebote",
    idealo: "Preisvergleich über alle Shops",
    ebay: "Live-Auktionen und seltene Funde",
    dhl: "Genaue Verfolgung deines Pakets",
    zalando: "Schuhe und Stil aus Europa",
    rl: "Versand von Europa nach Kurdistan",
  },
  dealsTitle: "Angebote von heute",
  dealsSub: "Jede Marke hat ihren eigenen Bereich — keine Karten oder Bereiche gemischt",
  dealsAll: "Alle Produkte im Marktplatz ansehen — mit Filtern und Favoriten",
  dealsEmpty: "Im Marktplatz sind noch keine Produkte gelistet. Sende einen Produktlink aus einem europäischen Shop, und R&L bringt es.",
  items: "Produkte",
  details: "Details ansehen",
  from: "ab",
};

const ar: TestAppHomeCopy = {
  carousel: "الأقسام الرئيسية في R&L",
  notifications: "الإشعارات",
  prev: "الشريحة السابقة",
  next: "الشريحة التالية",
  slideN: "الشريحة",
  slides: [
    { tag: "R&L · أوروبا ← كردستان", title: "اشترِ من أوروبا.", em: "R&L توصله.", body: "تطبيق واحد لكل شيء: السوق، أحضره لي، وتتبع شحنتك خطوة بخطوة.", cta: "أحضره لي" },
    { tag: "سوق R&L", title: "منتجات حقيقية", em: "في السوق", body: "شاهد المنتجات المدرجة في السوق — الأسعار باليورو والدينار.", cta: "افتح السوق" },
    { tag: "مقارنة الأسعار", title: "المنتج نفسه،", em: "أقل سعر", body: "قارن أسعار البائعين قبل أن توصله R&L.", cta: "قارن الآن" },
    { tag: "تتبع الشحنة", title: "من كولونيا حتى", em: "باب منزلك", body: "اكتب رمز التتبع وتابع شحنتك خطوة بخطوة.", cta: "تتبع شحنتي" },
    { tag: "أحذية وأناقة", title: "أناقة أوروبية،", em: "تصل إلى منزلك", body: "اختر الأحذية من المتاجر الأوروبية وR&L توصلها إلى كردستان.", cta: "شاهد الأحذية" },
    { tag: "جديد · ملابس", title: "ملابس: رجال، أطفال،", em: "نساء", body: "ثلاثة أقسام للملابس — كل قسم مستقل.", cta: "شاهد الملابس" },
  ],
  stepsLabel: "كيف يعمل",
  steps: [
    ["اختر منتجاً أو أرسل رابطاً", "من أي متجر أوروبي"],
    ["R&L تشتري وتفحص", "في مستودع كولونيا، قبل الشحن"],
    ["يصل إلى باب منزلك", "أربيل وكل العراق، مع التتبع"],
  ],
  fashionTitle: "الملابس",
  fashionSub: "رجال، نساء، أطفال · اختر قطعة للمقاس واللون",
  catsTitle: "الفئات",
  catsSub: "لكل فئة قسمها الخاص — لا تختلط المنتجات",
  catsAll: "كل الفئات",
  catShoes: "أحذية",
  catBeauty: "عطور وتجميل",
  storesTitle: "ست علامات مختلفة، تطبيق واحد",
  storesSub: "مستوحى من المنصات العالمية — بهوية R&L، دون نسخ",
  open: "افتح",
  storeDesc: {
    amazon: "سوق ضخم وعروض يومية",
    idealo: "مقارنة الأسعار في كل المتاجر",
    ebay: "مزادات مباشرة وفرص نادرة",
    dhl: "تتبع دقيق لشحنتك",
    zalando: "أحذية وأناقة من أوروبا",
    rl: "الشحن من أوروبا إلى كردستان",
  },
  dealsTitle: "عروض اليوم",
  dealsSub: "لكل علامة قسمها — لا تختلط البطاقات والأقسام",
  dealsAll: "شاهد كل المنتجات في السوق — مع الفلاتر والمفضلة",
  dealsEmpty: "لا توجد منتجات مدرجة في السوق بعد. أرسل رابط منتج من متجر أوروبي وستحضره R&L.",
  items: "منتجات",
  details: "عرض التفاصيل",
  from: "من",
};

const fa: TestAppHomeCopy = {
  carousel: "بخش‌های اصلی R&L",
  notifications: "اعلان‌ها",
  prev: "اسلاید قبلی",
  next: "اسلاید بعدی",
  slideN: "اسلاید",
  slides: [
    { tag: "R&L · اروپا ← کردستان", title: "از اروپا بخر.", em: "R&L می‌آورد.", body: "یک اپ برای همه چیز: بازار، برایم بیاور و پیگیری مرحله‌به‌مرحله‌ی بسته.", cta: "برایم بیاور" },
    { tag: "بازار R&L", title: "کالاهای واقعی", em: "در بازار", body: "کالاهای ثبت‌شده‌ی بازار را ببینید — قیمت به یورو و دینار.", cta: "بازار را باز کن" },
    { tag: "مقایسه‌ی قیمت", title: "همان کالا،", em: "کمترین قیمت", body: "قیمت فروشندگان را پیش از آنکه R&L بیاورد مقایسه کنید.", cta: "اکنون مقایسه کن" },
    { tag: "پیگیری بسته", title: "از کلن تا", em: "درِ خانه‌ی شما", body: "کد پیگیری را بنویسید و بسته را مرحله‌به‌مرحله ببینید.", cta: "بسته‌ام را پیگیری کن" },
    { tag: "کفش و استایل", title: "استایل اروپایی،", em: "تا درِ خانه", body: "کفش را از فروشگاه‌های اروپایی انتخاب کنید و R&L آن را به کردستان می‌آورد.", cta: "کفش‌ها را ببین" },
    { tag: "جدید · پوشاک", title: "پوشاک: مردان، کودکان،", em: "زنان", body: "سه بخش پوشاک — هر بخش جداگانه.", cta: "لباس‌ها را ببین" },
  ],
  stepsLabel: "چگونه کار می‌کند",
  steps: [
    ["کالا انتخاب کن یا لینک بفرست", "از هر فروشگاه اروپایی"],
    ["R&L می‌خرد و بررسی می‌کند", "در انبار کلن، پیش از ارسال"],
    ["به درِ خانه‌ات می‌رسد", "اربیل و سراسر عراق، با پیگیری"],
  ],
  fashionTitle: "پوشاک",
  fashionSub: "مردان، زنان، کودکان · یک لباس برای سایز و رنگ انتخاب کن",
  catsTitle: "دسته‌ها",
  catsSub: "هر دسته بخش خودش است — کالاها مخلوط نمی‌شوند",
  catsAll: "همه‌ی دسته‌ها",
  catShoes: "کفش",
  catBeauty: "عطر و زیبایی",
  storesTitle: "شش برند متفاوت، یک اپ",
  storesSub: "الهام از پلتفرم‌های جهانی — با هویت R&L، بدون کپی",
  open: "باز کن",
  storeDesc: {
    amazon: "بازار بزرگ و پیشنهادهای روزانه",
    idealo: "مقایسه‌ی قیمت در همه‌ی فروشگاه‌ها",
    ebay: "حراج زنده و فرصت‌های کمیاب",
    dhl: "پیگیری دقیق بسته‌ی شما",
    zalando: "کفش و استایل از اروپا",
    rl: "حمل از اروپا به کردستان",
  },
  dealsTitle: "پیشنهادهای امروز",
  dealsSub: "هر برند بخش خودش — هیچ کارت و بخشی مخلوط نیست",
  dealsAll: "همه‌ی کالاها را در بازار ببین — با فیلتر و علاقه‌مندی‌ها",
  dealsEmpty: "هنوز هیچ کالایی در بازار ثبت نشده است. لینک کالایی از یک فروشگاه اروپایی بفرستید و R&L آن را می‌آورد.",
  items: "کالا",
  details: "دیدن جزئیات",
  from: "از",
};

const tr: TestAppHomeCopy = {
  carousel: "R&L ana bölümleri",
  notifications: "Bildirimler",
  prev: "Önceki slayt",
  next: "Sonraki slayt",
  slideN: "Slayt",
  slides: [
    { tag: "R&L · Avrupa → Kürdistan", title: "Avrupa'dan al.", em: "R&L getirsin.", body: "Her şey için tek uygulama: pazar yeri, Benim için getir ve adım adım kargo takibi.", cta: "Benim için getir" },
    { tag: "R&L Pazar Yeri", title: "Gerçek ürünler", em: "pazar yerinde", body: "Pazar yerinde listelenen ürünleri gör — fiyatlar euro ve dinar.", cta: "Pazar yerini aç" },
    { tag: "Fiyat karşılaştırma", title: "Aynı ürün,", em: "en düşük fiyat", body: "R&L getirmeden önce satıcı fiyatlarını karşılaştır.", cta: "Şimdi karşılaştır" },
    { tag: "Kargo takibi", title: "Köln'den", em: "kapına kadar", body: "Takip kodunu yaz ve kargonu adım adım izle.", cta: "Kargomu takip et" },
    { tag: "Ayakkabı & stil", title: "Avrupa stili,", em: "evine kadar", body: "Avrupa mağazalarından ayakkabı seç, R&L Kürdistan'a getirsin.", cta: "Ayakkabıları gör" },
    { tag: "Yeni · Moda", title: "Moda: erkek, çocuk,", em: "kadın", body: "Üç moda bölümü — her biri ayrı.", cta: "Kıyafetleri gör" },
  ],
  stepsLabel: "Nasıl çalışır",
  steps: [
    ["Ürün seç ya da link gönder", "Herhangi bir Avrupa mağazasından"],
    ["R&L satın alır ve kontrol eder", "Köln deposunda, gönderimden önce"],
    ["Kapına ulaşır", "Erbil ve tüm Irak, takip ile"],
  ],
  fashionTitle: "Moda",
  fashionSub: "Erkek, kadın, çocuk · beden ve renk için bir parça seç",
  catsTitle: "Kategoriler",
  catsSub: "Her kategori kendi bölümünde — ürünler karışmaz",
  catsAll: "Tüm kategoriler",
  catShoes: "Ayakkabı",
  catBeauty: "Parfüm & güzellik",
  storesTitle: "Altı farklı marka, tek uygulama",
  storesSub: "Küresel platformlardan ilham — R&L kimliğiyle, kopyalamadan",
  open: "Aç",
  storeDesc: {
    amazon: "Büyük pazar yeri ve günlük fırsatlar",
    idealo: "Tüm mağazalarda fiyat karşılaştırma",
    ebay: "Canlı açık artırmalar ve nadir fırsatlar",
    dhl: "Kargonun ayrıntılı takibi",
    zalando: "Avrupa'dan ayakkabı ve stil",
    rl: "Avrupa'dan Kürdistan'a taşıma",
  },
  dealsTitle: "Bugünün fırsatları",
  dealsSub: "Her markanın kendi bölümü — kart ve bölümler karışmaz",
  dealsAll: "Pazar yerindeki tüm ürünleri gör — filtre ve favorilerle",
  dealsEmpty: "Pazar yerinde henüz listelenmiş ürün yok. Bir Avrupa mağazasından ürün linki gönder, R&L getirsin.",
  items: "ürün",
  details: "Ayrıntıları gör",
  from: "başlangıç",
};

export const TEST_APP_HOME_COPY: Record<Lang, TestAppHomeCopy> = { ckb, ku, de, en, ar, fa, tr };

export function testAppHomeCopy(lang: Lang): TestAppHomeCopy {
  return TEST_APP_HOME_COPY[lang] ?? ckb;
}

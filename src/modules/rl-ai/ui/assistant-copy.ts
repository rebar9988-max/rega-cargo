import type { Lang } from "../../../lib/langs.ts";

/** TODO(translate-review): Native review of the new chat copy in ckb, ku, ar and fa. */
const BASE_COPY = {
  en: {
    title: "R&L Assistant",
    subtitle: "Shopping & shipping, together",
    open: "Open R&L chat",
    close: "Close chat",
    expand: "Expand chat",
    shrink: "Compact chat",
    clear: "New conversation",
    welcome: "How can I help?",
    intro: "Find a product, understand shipping, or follow your order.",
    placeholder: "Ask about shopping or shipping…",
    send: "Send message",
    stop: "Stop response",
    thinking: "Thinking…",
    searching: "Checking R&L sources…",
    consent: "I agree to send my messages to Cloudflare Workers AI.",
    privacy: "Messages stay in this open session. Do not share passwords or payment details.",
    language: "Chat language",
    suggestions: "Try asking",
    shop: "Find skincare products",
    ship: "How does shipping work?",
    track: "Track my order",
    compare: "Compare two products",
    photo: "Identify a product from a photo",
    support: "Contact customer service",
    account: "My account",
    market: "Marketplace",
    catalogue: "Browse stores",
    retry: "Try again",
    unavailable: "The assistant is unavailable. You can still use R&L services below.",
    rate: "The request limit was reached. Please try later.",
    blocked: "R&L cannot help with prohibited products.",
    invalid: "Please shorten your message or start a new conversation.",
    cancelled: "Response stopped.",
    greeting: "Hello! I can help you find products and navigate R&L services. What do you need?",
    searchReply:
      "Here are matches from R&L. Store and catalogue links are discovery suggestions; they do not confirm stock.",
    noMatches: "No matching products were found. Try a brand or a more specific product name.",
    marketUnavailable:
      "Live marketplace data is unavailable. Catalogue suggestions below do not confirm prices or availability.",
    shippingReply:
      "R&L helps you buy from European stores or ship purchases through its Cologne warehouse. Shipping uses the greater of actual and volumetric weight. For an estimate, enter the destination, weight and dimensions in the calculator. Customs and delivery dates need confirmation.",
    trackingReply:
      "Use your R&L reference to view recorded order events. Sign-in is required for private order details.",
    signin: "Sign in through your account to access your order securely.",
    missingOrder:
      "This order is unavailable for your account. Check the reference in your account.",
    orderUnavailable:
      "Order information could not be loaded. Open your account or contact support.",
    linkReply:
      "This product link is supported. Live product details are not configured, so I cannot verify its price or availability.",
    badLink:
      "Please use a full HTTPS product link from Amazon, eBay or AliExpress. Shortened and private links are unsupported.",
    compareReply:
      "Compare the verified marketplace matches below. A missing price means no confirmed offer; store suggestions do not prove availability. Which features matter most to you?",
    supportReply:
      "R&L customer service can help with purchases, shipping, customs and account questions. Open the contact page to choose a contact method.",
    accountReply:
      "Your account is the secure place for requests, confirmed quotes and order details. Actions such as accepting quotes require your confirmation there.",
    identifyReply:
      "Use the existing photo assistant. It asks for consent, removes photo metadata and suggests a product identity without inventing prices.",
    disclaimer: "R&L is not an official partner of the listed brands or stores.",
    reference: "Order reference",
    verified: "Recorded order events",
    price: "Verified offer · IQD",
    newChat: "Start fresh",
    clearConfirm: "Clear this conversation?",
  },
  ckb: {
    title: "یاریدەدەری R&L",
    subtitle: "کڕین و گەیاندن، پێکەوە",
    open: "کردنەوەی چاتی R&L",
    close: "داخستنی چات",
    expand: "گەورەکردنی چات",
    shrink: "بچووککردنەوەی چات",
    clear: "گفتوگۆی نوێ",
    welcome: "چۆن یارمەتیت بدەم؟",
    intro: "کاڵا بدۆزەوە، لە گەیاندن تێبگە یان داواکارییەکەت شوێن بکەوە.",
    placeholder: "دەربارەی کڕین یان گەیاندن بپرسە…",
    send: "ناردنی پەیام",
    stop: "ڕاگرتنی وەڵام",
    thinking: "بیر دەکەمەوە…",
    searching: "سەرچاوەکانی R&L دەپشکنم…",
    consent: "ڕازیم پەیامەکانم بۆ Cloudflare Workers AI بنێردرێن.",
    privacy: "پەیامەکان لەم دانیشتنە کراوەیەدا دەمێننەوە. وشەی نهێنی یان زانیاریی پارەدان مەنووسە.",
    language: "زمانی چات",
    suggestions: "ئەم پرسیارانە تاقی بکەرەوە",
    shop: "بەرهەمی چاودێری پێست بدۆزەوە",
    ship: "گەیاندن چۆن کار دەکات؟",
    track: "داواکارییەکەم شوێن بکەوە",
    compare: "دوو کاڵا بەراورد بکە",
    photo: "کاڵا لە وێنەوە بناسەوە",
    support: "پەیوەندی بە خزمەتگوزاریی کڕیاران",
    account: "ئەکاونتەکەم",
    market: "بازاڕ",
    catalogue: "بینینی فرۆشگاکان",
    retry: "دووبارە هەوڵ بدەرەوە",
    unavailable:
      "یاریدەدەر بەردەست نییە. هێشتا دەتوانیت خزمەتگوزارییەکانی R&Lـی خوارەوە بەکاربهێنیت.",
    rate: "گەیشتیتە سنووری داواکاری. دواتر هەوڵ بدەرەوە.",
    blocked: "R&L ناتوانێت لە کاڵای قەدەغەکراودا یارمەتی بدات.",
    invalid: "پەیامەکەت کورت بکەرەوە یان گفتوگۆیەکی نوێ دەست پێ بکە.",
    cancelled: "وەڵامەکە ڕاگیرا.",
    greeting:
      "سڵاو! دەتوانم لە دۆزینەوەی کاڵا و بەکارهێنانی خزمەتگوزارییەکانی R&L یارمەتیت بدەم. پێویستت بە چییە؟",
    searchReply:
      "ئەمە ئەنجامەکانی R&Lـن. بەستەری فرۆشگا و کەتەلۆگ پێشنیاری گەڕانن؛ بەردەستبوونی کاڵا پشتڕاست ناکەنەوە.",
    noMatches: "کاڵای گونجاو نەدۆزرایەوە. ناوی براند یان ناوێکی وردتری کاڵا بنووسە.",
    marketUnavailable:
      "داتای ڕاستەوخۆی بازاڕ بەردەست نییە. پێشنیارەکانی کەتەلۆگ نرخ یان بەردەستبوون پشتڕاست ناکەنەوە.",
    shippingReply:
      "R&L یارمەتیت دەدات لە فرۆشگاکانی ئەوروپا بکڕیت یان کڕینەکانت لە ڕێی کۆگای کۆڵن بنێریت. گەیاندن بە گەورەترینی کێشی ڕاستەقینە و قەبارەیی هەژمار دەکرێت. بۆ خەمڵاندن، شوێن، کێش و ڕەهەندەکان لە ژمێرەرەکە بنووسە. گومرگ و کاتی گەیاندن پێویستیان بە پشتڕاستکردنەوە هەیە.",
    trackingReply:
      "بە کۆدی R&L ڕووداوە تۆمارکراوەکانی داواکاری ببینە. بۆ وردەکاریی تایبەتی دەبێت بچیتە ژوورەوە.",
    signin: "لە ئەکاونتەکەتەوە بچۆ ژوورەوە بۆ بینینی پارێزراوی داواکارییەکەت.",
    missingOrder: "ئەم داواکارییە بۆ ئەکاونتەکەت بەردەست نییە. کۆدەکە لە ئەکاونتەکەت بپشکنە.",
    orderUnavailable:
      "زانیاریی داواکاری بار نەکرا. ئەکاونتەکەت بکەرەوە یان پەیوەندی بە پشتگیری بکە.",
    linkReply:
      "ئەم بەستەری کاڵایە پشتگیری دەکرێت. وردەکاریی ڕاستەوخۆ ڕێک نەخراوە، بۆیە نرخ یان بەردەستبوون پشتڕاست ناکەمەوە.",
    badLink:
      "بەستەری تەواوی HTTPSـی کاڵا لە Amazon، eBay یان AliExpress بنووسە. بەستەری کورتکراوە و تایبەتی پشتگیری ناکرێن.",
    compareReply:
      "ئەنجامە پشتڕاستکراوەکانی بازاڕ لە خوارەوە بەراورد بکە. نەبوونی نرخ واتە ئۆفەرێکی پشتڕاستکراو نییە؛ پێشنیاری فرۆشگا بەردەستبوون ناسەلمێنێت. کام تایبەتمەندی بۆت گرنگترە؟",
    supportReply:
      "خزمەتگوزاریی کڕیارانی R&L لە کڕین، گەیاندن، گومرگ و پرسیاری ئەکاونت یارمەتیت دەدات. پەڕەی پەیوەندی بکەرەوە بۆ هەڵبژاردنی ڕێگای پەیوەندی.",
    accountReply:
      "ئەکاونتەکەت شوێنی پارێزراوی داواکاری، نرخە پشتڕاستکراوەکان و وردەکارییەکانە. کردارەکانی وەک پەسەندکردنی نرخ، پێویستیان بە ڕەزامەندیی تۆ لەوێ هەیە.",
    identifyReply:
      "یاریدەدەری وێنەی ئێستا بەکاربهێنە. ڕەزامەندی دەوێت، زانیاریی شاراوەی وێنە دەسڕێتەوە و ناسنامەی کاڵا پێشنیار دەکات بێ دروستکردنی نرخ.",
    disclaimer: "R&L هاوبەشی فەرمیی ئەم براند و فرۆشگایانە نییە.",
    reference: "کۆدی داواکاری",
    verified: "ڕووداوە تۆمارکراوەکانی داواکاری",
    price: "ئۆفەری پشتڕاستکراو · IQD",
    newChat: "دەستپێکردنەوە",
    clearConfirm: "ئەم گفتوگۆیە بسڕدرێتەوە؟",
  },
  ar: {
    title: "مساعد R&L",
    subtitle: "التسوق والشحن معًا",
    open: "فتح محادثة R&L",
    close: "إغلاق المحادثة",
    expand: "توسيع المحادثة",
    shrink: "تصغير المحادثة",
    clear: "محادثة جديدة",
    welcome: "كيف أساعدك؟",
    intro: "ابحث عن منتج أو تعرّف على الشحن أو تابع طلبك.",
    placeholder: "اسأل عن التسوق أو الشحن…",
    send: "إرسال الرسالة",
    stop: "إيقاف الرد",
    thinking: "أفكر…",
    searching: "أتحقق من مصادر R&L…",
    consent: "أوافق على إرسال رسائلي إلى Cloudflare Workers AI.",
    privacy: "تبقى الرسائل في هذه الجلسة المفتوحة. لا تشارك كلمات المرور أو بيانات الدفع.",
    language: "لغة المحادثة",
    suggestions: "جرّب السؤال",
    shop: "ابحث عن منتجات العناية بالبشرة",
    ship: "كيف يعمل الشحن؟",
    track: "تتبع طلبي",
    compare: "قارن منتجين",
    photo: "تعرّف على منتج من صورة",
    support: "تواصل مع خدمة العملاء",
    account: "حسابي",
    market: "السوق",
    catalogue: "تصفح المتاجر",
    retry: "حاول مجددًا",
    unavailable: "المساعد غير متاح. يمكنك استخدام خدمات R&L أدناه.",
    rate: "تم بلوغ حد الطلبات. حاول لاحقًا.",
    blocked: "لا يمكن لـ R&L المساعدة في المنتجات المحظورة.",
    invalid: "اختصر رسالتك أو ابدأ محادثة جديدة.",
    cancelled: "تم إيقاف الرد.",
    greeting: "مرحبًا! أساعدك في العثور على المنتجات واستخدام خدمات R&L. ماذا تحتاج؟",
    searchReply: "هذه نتائج R&L. روابط المتاجر والكتالوج اقتراحات للبحث ولا تؤكد توفر المخزون.",
    noMatches: "لم نعثر على منتجات مطابقة. جرّب علامة تجارية أو اسم منتج أدق.",
    marketUnavailable:
      "بيانات السوق المباشرة غير متاحة. اقتراحات الكتالوج لا تؤكد الأسعار أو التوفر.",
    shippingReply:
      "تساعدك R&L في الشراء من المتاجر الأوروبية أو شحن مشترياتك عبر مستودع كولونيا. يعتمد الشحن على الأكبر من الوزن الفعلي والحجمي. أدخل الوجهة والوزن والأبعاد في الحاسبة للتقدير. الجمارك ومواعيد التسليم تحتاج تأكيدًا.",
    trackingReply: "استخدم مرجع R&L لعرض أحداث الطلب المسجلة. تسجيل الدخول مطلوب للتفاصيل الخاصة.",
    signin: "سجّل الدخول عبر حسابك للوصول الآمن إلى طلبك.",
    missingOrder: "هذا الطلب غير متاح لحسابك. تحقق من المرجع في حسابك.",
    orderUnavailable: "تعذر تحميل معلومات الطلب. افتح حسابك أو تواصل مع الدعم.",
    linkReply:
      "رابط المنتج مدعوم. تفاصيل المنتج المباشرة غير مهيأة؛ لا يمكنني تأكيد السعر أو التوفر.",
    badLink:
      "استخدم رابط منتج HTTPS كاملًا من Amazon أو eBay أو AliExpress. الروابط المختصرة والخاصة غير مدعومة.",
    compareReply:
      "قارن نتائج السوق الموثقة أدناه. غياب السعر يعني عدم وجود عرض مؤكد؛ اقتراحات المتاجر لا تثبت التوفر. ما الميزات الأهم لك؟",
    supportReply:
      "تساعد خدمة عملاء R&L في الشراء والشحن والجمارك والحساب. افتح صفحة التواصل لاختيار وسيلة الاتصال.",
    accountReply:
      "حسابك هو المكان الآمن للطلبات وعروض الأسعار المؤكدة والتفاصيل. قبول عروض الأسعار يحتاج تأكيدك هناك.",
    identifyReply:
      "استخدم مساعد الصور الحالي. يطلب الموافقة ويزيل بيانات الصورة الوصفية ويقترح هوية المنتج دون اختلاق أسعار.",
    disclaimer: "R&L ليست شريكًا رسميًا للعلامات أو المتاجر المدرجة.",
    reference: "مرجع الطلب",
    verified: "أحداث الطلب المسجلة",
    price: "عرض موثق · IQD",
    newChat: "ابدأ من جديد",
    clearConfirm: "مسح هذه المحادثة؟",
  },
  fa: {
    title: "دستیار R&L",
    subtitle: "خرید و ارسال، در کنار هم",
    open: "باز کردن گفتگوی R&L",
    close: "بستن گفتگو",
    expand: "بزرگ کردن گفتگو",
    shrink: "کوچک کردن گفتگو",
    clear: "گفتگوی جدید",
    welcome: "چطور کمک کنم؟",
    intro: "محصول پیدا کنید، درباره ارسال بدانید یا سفارشتان را پیگیری کنید.",
    placeholder: "درباره خرید یا ارسال بپرسید…",
    send: "ارسال پیام",
    stop: "توقف پاسخ",
    thinking: "در حال فکر کردن…",
    searching: "بررسی منابع R&L…",
    consent: "با ارسال پیام‌هایم به Cloudflare Workers AI موافقم.",
    privacy: "پیام‌ها در همین نشست باز می‌مانند. رمز یا اطلاعات پرداخت را ننویسید.",
    language: "زبان گفتگو",
    suggestions: "این پرسش‌ها را امتحان کنید",
    shop: "محصولات مراقبت پوست پیدا کن",
    ship: "ارسال چگونه انجام می‌شود؟",
    track: "سفارشم را پیگیری کن",
    compare: "دو محصول را مقایسه کن",
    photo: "محصول را از عکس شناسایی کن",
    support: "تماس با خدمات مشتریان",
    account: "حساب من",
    market: "بازار",
    catalogue: "مرور فروشگاه‌ها",
    retry: "تلاش دوباره",
    unavailable: "دستیار در دسترس نیست. می‌توانید از خدمات R&L زیر استفاده کنید.",
    rate: "به سقف درخواست رسیدید. بعداً تلاش کنید.",
    blocked: "R&L نمی‌تواند درباره محصولات ممنوع کمک کند.",
    invalid: "پیام را کوتاه کنید یا گفتگوی جدید شروع کنید.",
    cancelled: "پاسخ متوقف شد.",
    greeting: "سلام! در پیدا کردن محصول و استفاده از خدمات R&L کمک می‌کنم. چه نیاز دارید؟",
    searchReply:
      "این‌ها نتایج R&L هستند. پیوند فروشگاه و کاتالوگ پیشنهاد جستجو است و موجودی را تأیید نمی‌کند.",
    noMatches: "محصول مطابق پیدا نشد. نام برند یا محصول دقیق‌تری بنویسید.",
    marketUnavailable:
      "داده زنده بازار در دسترس نیست. پیشنهادهای کاتالوگ قیمت یا موجودی را تأیید نمی‌کنند.",
    shippingReply:
      "R&L برای خرید از فروشگاه‌های اروپا یا ارسال خرید از انبار کلن کمک می‌کند. هزینه ارسال با بیشترِ وزن واقعی و حجمی محاسبه می‌شود. مقصد، وزن و ابعاد را در محاسبه‌گر وارد کنید. گمرک و زمان تحویل نیاز به تأیید دارند.",
    trackingReply:
      "برای دیدن رویدادهای ثبت‌شده از کد R&L استفاده کنید. جزئیات خصوصی نیاز به ورود دارند.",
    signin: "برای دسترسی امن به سفارش از حساب خود وارد شوید.",
    missingOrder: "این سفارش برای حساب شما در دسترس نیست. کد را در حساب بررسی کنید.",
    orderUnavailable: "اطلاعات سفارش بارگیری نشد. حساب را باز کنید یا با پشتیبانی تماس بگیرید.",
    linkReply:
      "پیوند محصول پشتیبانی می‌شود. اطلاعات زنده تنظیم نشده؛ قیمت یا موجودی را نمی‌توانم تأیید کنم.",
    badLink:
      "پیوند کامل HTTPS محصول Amazon، eBay یا AliExpress را وارد کنید. پیوند کوتاه یا خصوصی پشتیبانی نمی‌شود.",
    compareReply:
      "نتایج تأییدشده بازار را مقایسه کنید. نبود قیمت یعنی پیشنهاد تأییدشده‌ای نیست؛ پیشنهاد فروشگاه موجودی را اثبات نمی‌کند. چه ویژگی‌هایی مهم‌تر است؟",
    supportReply:
      "خدمات مشتریان R&L در خرید، ارسال، گمرک و حساب کمک می‌کند. برای انتخاب راه تماس صفحه تماس را باز کنید.",
    accountReply:
      "حساب شما جای امن درخواست‌ها، قیمت‌های تأییدشده و جزئیات سفارش است. پذیرش قیمت نیاز به تأیید شما در آنجا دارد.",
    identifyReply:
      "از دستیار عکس موجود استفاده کنید. رضایت می‌گیرد، فراداده عکس را حذف می‌کند و بدون ساختن قیمت هویت محصول را پیشنهاد می‌دهد.",
    disclaimer: "R&L شریک رسمی برندها یا فروشگاه‌های فهرست‌شده نیست.",
    reference: "کد سفارش",
    verified: "رویدادهای ثبت‌شده سفارش",
    price: "پیشنهاد تأییدشده · IQD",
    newChat: "شروع دوباره",
    clearConfirm: "این گفتگو پاک شود؟",
  },
  de: {
    title: "R&L Assistent",
    subtitle: "Einkaufen und Versand, zusammen",
    open: "R&L Chat öffnen",
    close: "Chat schließen",
    expand: "Chat vergrößern",
    shrink: "Chat verkleinern",
    clear: "Neues Gespräch",
    welcome: "Wie kann ich helfen?",
    intro: "Produkte finden, Versand verstehen oder eine Bestellung verfolgen.",
    placeholder: "Frage zum Einkauf oder Versand…",
    send: "Nachricht senden",
    stop: "Antwort stoppen",
    thinking: "Ich denke nach…",
    searching: "R&L Quellen werden geprüft…",
    consent: "Ich stimme zu, meine Nachrichten an Cloudflare Workers AI zu senden.",
    privacy:
      "Nachrichten bleiben in dieser offenen Sitzung. Keine Passwörter oder Zahlungsdaten teilen.",
    language: "Chatsprache",
    suggestions: "Zum Beispiel",
    shop: "Hautpflegeprodukte finden",
    ship: "Wie funktioniert der Versand?",
    track: "Meine Bestellung verfolgen",
    compare: "Zwei Produkte vergleichen",
    photo: "Ein Produkt auf einem Foto erkennen",
    support: "Kundenservice kontaktieren",
    account: "Mein Konto",
    market: "Marktplatz",
    catalogue: "Shops ansehen",
    retry: "Erneut versuchen",
    unavailable: "Der Assistent ist nicht verfügbar. Die R&L Dienste unten bleiben erreichbar.",
    rate: "Das Anfragelimit wurde erreicht. Bitte später versuchen.",
    blocked: "R&L kann bei verbotenen Produkten nicht helfen.",
    invalid: "Nachricht kürzen oder ein neues Gespräch beginnen.",
    cancelled: "Antwort gestoppt.",
    greeting: "Hallo! Ich helfe bei der Produktsuche und den R&L Diensten. Was brauchst du?",
    searchReply:
      "Das sind Treffer von R&L. Shop- und Kataloglinks sind Suchvorschläge und bestätigen keinen Lagerbestand.",
    noMatches:
      "Keine passenden Produkte gefunden. Versuche eine Marke oder einen genaueren Produktnamen.",
    marketUnavailable:
      "Live-Marktplatzdaten sind nicht verfügbar. Katalogvorschläge bestätigen weder Preise noch Verfügbarkeit.",
    shippingReply:
      "R&L hilft beim Einkauf in europäischen Shops oder beim Versand über das Lager in Köln. Es zählt das höhere tatsächliche oder Volumengewicht. Ziel, Gewicht und Maße im Rechner eingeben. Zoll und Liefertermine müssen bestätigt werden.",
    trackingReply:
      "Mit der R&L Referenz sind erfasste Bestellereignisse sichtbar. Private Details erfordern eine Anmeldung.",
    signin: "Melde dich über dein Konto an, um sicher auf deine Bestellung zuzugreifen.",
    missingOrder:
      "Diese Bestellung ist für dein Konto nicht verfügbar. Prüfe die Referenz im Konto.",
    orderUnavailable:
      "Bestelldaten konnten nicht geladen werden. Konto öffnen oder Support kontaktieren.",
    linkReply:
      "Dieser Produktlink wird unterstützt. Live-Produktdaten sind nicht eingerichtet; Preis und Verfügbarkeit kann ich nicht bestätigen.",
    badLink:
      "Vollständigen HTTPS-Produktlink von Amazon, eBay oder AliExpress verwenden. Kurzlinks und private Links werden nicht unterstützt.",
    compareReply:
      "Vergleiche die bestätigten Marktplatztreffer unten. Ohne Preis gibt es kein bestätigtes Angebot; Shopvorschläge belegen keine Verfügbarkeit. Welche Merkmale sind dir wichtig?",
    supportReply:
      "Der R&L Kundenservice hilft bei Einkauf, Versand, Zoll und Kontofragen. Wähle auf der Kontaktseite einen Kontaktweg.",
    accountReply:
      "Dein Konto ist der sichere Ort für Anfragen, bestätigte Angebote und Bestelldetails. Aktionen wie die Angebotsannahme erfordern dort deine Bestätigung.",
    identifyReply:
      "Nutze den vorhandenen Fotoassistenten. Er fragt nach Zustimmung, entfernt Metadaten und schlägt eine Produktidentität ohne erfundene Preise vor.",
    disclaimer: "R&L ist kein offizieller Partner der genannten Marken oder Shops.",
    reference: "Bestellreferenz",
    verified: "Erfasste Bestellereignisse",
    price: "Bestätigtes Angebot · IQD",
    newChat: "Neu beginnen",
    clearConfirm: "Dieses Gespräch löschen?",
  },
  ku: {
    title: "Alîkarê R&L",
    subtitle: "Kirrîn û şandin, bi hev re",
    open: "Sohbeta R&L veke",
    close: "Sohbetê bigire",
    expand: "Sohbetê mezin bike",
    shrink: "Sohbetê biçûk bike",
    clear: "Sohbeteke nû",
    welcome: "Çawa alîkariyê bikim?",
    intro: "Hilberek bibîne, şandinê fêm bike an fermanê bişopîne.",
    placeholder: "Li ser kirrîn an şandinê bipirse…",
    send: "Peyamê bişîne",
    stop: "Bersivê rawestîne",
    thinking: "Ez difikirim…",
    searching: "Çavkaniyên R&L tên kontrolkirin…",
    consent: "Ez razî me ku peyamên min ji Cloudflare Workers AI re bên şandin.",
    privacy: "Peyam di vê danişîna vekirî de dimînin. Şîfre an agahiyên dayînê nenivîse.",
    language: "Zimanê sohbetê",
    suggestions: "Van pirsan biceribîne",
    shop: "Hilberên lênihêrîna çermê bibîne",
    ship: "Şandin çawa dixebite?",
    track: "Fermana min bişopîne",
    compare: "Du hilberan berawird bike",
    photo: "Hilberê ji wêneyê nas bike",
    support: "Bi xizmeta xerîdaran re têkilî",
    account: "Hesabê min",
    market: "Bazar",
    catalogue: "Firoşgehan bibîne",
    retry: "Dîsa biceribîne",
    unavailable: "Alîkar ne amade ye. Tu dikarî xizmetên R&L yên jêr bikar bînî.",
    rate: "Sînorê daxwazan hat. Paşê biceribîne.",
    blocked: "R&L nikare li ser hilberên qedexe alîkariyê bike.",
    invalid: "Peyamê kurt bike an sohbeteke nû dest pê bike.",
    cancelled: "Bersiv hat rawestandin.",
    greeting:
      "Silav! Ez di dîtina hilberan û bikaranîna xizmetên R&L de alîkariyê dikim. Çi hewce ye?",
    searchReply:
      "Ev encamên R&L ne. Girêdanên firoşgeh û katalogê pêşniyarên lêgerînê ne; stokê piştrast nakin.",
    noMatches: "Hilberên lihevhatî nehatin dîtin. Navekî brand an hilberekî hûrtir binivîse.",
    marketUnavailable:
      "Daneyên zindî yên bazarê ne amade ne. Pêşniyarên katalogê biha an hebûnê piştrast nakin.",
    shippingReply:
      "R&L ji bo kirrîna ji firoşgehên Ewropayê an şandina bi depoya Kölnê alîkariyê dike. Şandin giraniya rastîn an ya qebareyî, ya mezintir, bikar tîne. Ji bo texmînê cih, giranî û pîvanan di hesabkerê de binivîse. Gumrik û dema gihandinê divê bên piştrastkirin.",
    trackingReply:
      "Bi koda R&L bûyerên fermana tomarkirî bibîne. Agahiyên taybet ketina hesabê dixwazin.",
    signin: "Bi hesabê xwe bikeve ji bo gihîştina ewle ya fermanê.",
    missingOrder: "Ev ferman ji bo hesabê te ne amade ye. Kodê di hesabê de kontrol bike.",
    orderUnavailable:
      "Agahiyên fermanê nehatin barkirin. Hesabê veke an bi piştgiriyê re têkilî bike.",
    linkReply:
      "Girêdana hilberê tê piştgirîkirin. Agahiyên zindî nehatiye saz kirin; biha an hebûnê piştrast nakim.",
    badLink:
      "Girêdana tam a HTTPS ya Amazon, eBay an AliExpress bikar bîne. Girêdanên kurt û taybet nayên piştgirîkirin.",
    compareReply:
      "Encamên piştrastkirî yên bazarê berawird bike. Bê biha tê wateya bê pêşniyara piştrastkirî; pêşniyarên firoşgehê hebûnê îspat nakin. Kîjan taybetmendî girîngtir e?",
    supportReply:
      "Xizmeta xerîdarên R&L di kirrîn, şandin, gumrik û hesabê de alîkariyê dike. Rûpela têkiliyê veke û rêya têkiliyê hilbijêre.",
    accountReply:
      "Hesab cihê ewle yê daxwaz, pêşniyarên piştrastkirî û fermanan e. Qebûlkirina pêşniyarê li wir erêkirina te dixwaze.",
    identifyReply:
      "Alîkarê wêneyê yê heyî bikar bîne. Razîbûnê dixwaze, metadata jê dibe û nasnameya hilberê bê bihayên çêkirî pêşniyar dike.",
    disclaimer: "R&L ne hevkarê fermî yê brand û firoşgehên navnîşê ye.",
    reference: "Koda fermanê",
    verified: "Bûyerên fermana tomarkirî",
    price: "Pêşniyara piştrastkirî · IQD",
    newChat: "Ji nû ve dest pê bike",
    clearConfirm: "Vê sohbetê jê bibe?",
  },
  tr: {
    title: "R&L Asistanı",
    subtitle: "Alışveriş ve gönderim, birlikte",
    open: "R&L sohbetini aç",
    close: "Sohbeti kapat",
    expand: "Sohbeti genişlet",
    shrink: "Sohbeti küçült",
    clear: "Yeni konuşma",
    welcome: "Nasıl yardımcı olayım?",
    intro: "Ürün bulun, gönderimi öğrenin veya siparişinizi takip edin.",
    placeholder: "Alışveriş veya gönderim hakkında sorun…",
    send: "Mesaj gönder",
    stop: "Yanıtı durdur",
    thinking: "Düşünüyorum…",
    searching: "R&L kaynakları kontrol ediliyor…",
    consent: "Mesajlarımın Cloudflare Workers AI hizmetine gönderilmesini kabul ediyorum.",
    privacy: "Mesajlar bu açık oturumda kalır. Şifre veya ödeme bilgisi paylaşmayın.",
    language: "Sohbet dili",
    suggestions: "Şunları sorun",
    shop: "Cilt bakım ürünleri bul",
    ship: "Gönderim nasıl işliyor?",
    track: "Siparişimi takip et",
    compare: "İki ürünü karşılaştır",
    photo: "Fotoğraftan ürün tanı",
    support: "Müşteri hizmetleriyle iletişim",
    account: "Hesabım",
    market: "Pazar",
    catalogue: "Mağazalara göz at",
    retry: "Tekrar dene",
    unavailable: "Asistan kullanılamıyor. Aşağıdaki R&L hizmetlerini kullanabilirsiniz.",
    rate: "İstek sınırına ulaşıldı. Lütfen daha sonra deneyin.",
    blocked: "R&L yasaklı ürünlerde yardımcı olamaz.",
    invalid: "Mesajınızı kısaltın veya yeni bir konuşma başlatın.",
    cancelled: "Yanıt durduruldu.",
    greeting:
      "Merhaba! Ürün bulmanıza ve R&L hizmetlerini kullanmanıza yardımcı olurum. Neye ihtiyacınız var?",
    searchReply:
      "Bunlar R&L sonuçlarıdır. Mağaza ve katalog bağlantıları arama önerisidir; stoku doğrulamaz.",
    noMatches: "Eşleşen ürün bulunamadı. Marka veya daha ayrıntılı ürün adı deneyin.",
    marketUnavailable:
      "Canlı pazar verileri kullanılamıyor. Katalog önerileri fiyatı veya bulunabilirliği doğrulamaz.",
    shippingReply:
      "R&L Avrupa mağazalarından alışveriş veya Köln deposundan gönderim için yardımcı olur. Gönderimde gerçek ve hacimsel ağırlığın büyük olanı kullanılır. Tahmin için hesaplayıcıya varış yeri, ağırlık ve ölçüleri girin. Gümrük ve teslimat tarihleri onay gerektirir.",
    trackingReply:
      "Kayıtlı sipariş olaylarını R&L referansıyla görüntüleyin. Özel ayrıntılar için giriş gereklidir.",
    signin: "Siparişinize güvenle erişmek için hesabınızdan giriş yapın.",
    missingOrder: "Bu sipariş hesabınız için kullanılamıyor. Hesabınızdaki referansı kontrol edin.",
    orderUnavailable: "Sipariş bilgileri yüklenemedi. Hesabı açın veya destekle iletişime geçin.",
    linkReply:
      "Bu ürün bağlantısı destekleniyor. Canlı bilgiler yapılandırılmadığı için fiyatı veya bulunabilirliği doğrulayamam.",
    badLink:
      "Amazon, eBay veya AliExpress tam HTTPS ürün bağlantısı kullanın. Kısa ve özel bağlantılar desteklenmez.",
    compareReply:
      "Aşağıdaki doğrulanmış pazar sonuçlarını karşılaştırın. Fiyat yoksa doğrulanmış teklif yoktur; mağaza önerileri bulunabilirliği kanıtlamaz. Hangi özellikler sizin için önemli?",
    supportReply:
      "R&L müşteri hizmetleri alışveriş, gönderim, gümrük ve hesap konularında yardımcı olur. İletişim yöntemini seçmek için iletişim sayfasını açın.",
    accountReply:
      "Hesabınız talepler, doğrulanmış teklifler ve sipariş ayrıntıları için güvenli yerdir. Teklif kabulü gibi işlemler orada onayınızı gerektirir.",
    identifyReply:
      "Mevcut fotoğraf asistanını kullanın. Onay ister, fotoğraf meta verilerini kaldırır ve fiyat uydurmadan ürün kimliği önerir.",
    disclaimer: "R&L listedeki marka veya mağazaların resmî ortağı değildir.",
    reference: "Sipariş referansı",
    verified: "Kayıtlı sipariş olayları",
    price: "Doğrulanmış teklif · IQD",
    newChat: "Yeniden başla",
    clearConfirm: "Bu konuşma silinsin mi?",
  },
} satisfies Record<Lang, Record<string, string>>;

const EXTRA = {
  en: {
    subtitle: "Customer assistant",
    start: "Chat with R&L AI",
    shop: "Find a product",
    bring: "Bring For Me",
    how: "How do I order?",
    refusal:
      "Sorry, I only help with R&L services. I can assist with the marketplace, product requests and delivery.",
    askProduct: "Which product would you like to find or compare?",
    bringReply:
      "Send the product link through Bring For Me. R&L checks availability and cost before you approve a purchase.",
    howReply:
      "Send the product link with Bring For Me. No account is needed. R&L sends you the full price and buys only after you approve it. Already bought it yourself? Then R&L only ships it.",
    process: "Identify this photo",
    remove: "Remove photo",
  },
  ckb: {
    subtitle: "یاریدەدەری زیرەکی کڕیار",
    start: "گفتوگۆ لەگەڵ R&L AI",
    shop: "کاڵایەکم بۆ بدۆزەوە",
    compare: "بەراوردی دوو کاڵام بۆ بکە",
    bring: "کاڵام بۆ بهێنەوە",
    track: "داواکارییەکەم لە کوێیە؟",
    how: "چۆن کاڵا داوا بکەم؟",
    intro: "بەخێربێیت بۆ R&L AI. دەتوانم لە دۆزینەوەی کاڵا، داواکردن و گەیاندن یارمەتیت بدەم.",
    refusal:
      "ببورە، من تەنها بۆ یارمەتیدانت لە خزمەتگوزارییەکانی R&L دامەزراوم. دەتوانم لە بازاڕ، داواکردنی کاڵا و گەیاندن یارمەتیت بدەم.",
    askProduct: "کام کاڵا دەوێت بدۆزیتەوە یان بەراوردی بکەیت؟",
    bringReply:
      "لینکی کاڵاکە لە ڕێی کاڵام بۆ بهێنەوە بنێرە. R&L بەردەستبوون و تێچوو دەپشکنێت پێش ئەوەی کڕین پەسەند بکەیت.",
    howReply:
      "لینکی کاڵاکە لە ڕێی «کاڵام بۆ بهێنەوە» بنێرە؛ هەژمار پێویست نییە. R&L نرخی تەواوت بۆ دەنێرێت و تەنها دوای پەسەندکردنی تۆ دەیکڕێت. ئەگەر خۆت کڕیوتە، R&L تەنها دەیگوازێتەوە.",
    noMatches: "ئێستا زانیاریی پشتڕاستکراوەم بۆ ئەم کاڵایە نییە.",
    process: "ئەم وێنەیە بناسەوە",
    remove: "وێنەکە لاببە",
  },
  ar: {
    subtitle: "مساعد العملاء",
    start: "تحدث مع R&L AI",
    shop: "ابحث عن منتج",
    bring: "اشتري لي",
    how: "كيف أطلب منتجاً؟",
    refusal: "عذراً، أساعد فقط في خدمات R&L: السوق وطلبات المنتجات والتوصيل.",
    askProduct: "ما المنتج الذي تريد البحث عنه أو مقارنته؟",
    bringReply:
      "أرسل رابط المنتج عبر خدمة اشتري لي. تتحقق R&L من توفره وتكلفته قبل موافقتك على الشراء.",
    howReply:
      "أرسل رابط المنتج عبر خدمة اشتري لي؛ لا حاجة إلى حساب. ترسل لك R&L السعر الكامل ولا تشتري إلا بعد موافقتك. إذا اشتريته بنفسك فإن R&L تنقله فقط.",
    process: "التعرف على هذه الصورة",
    remove: "حذف الصورة",
  },
  ku: {
    subtitle: "Alîkarê xerîdaran",
    start: "Bi R&L AI re biaxive",
    shop: "Berhemekê bibîne",
    bring: "Ji min re bîne",
    how: "Ez çawa sipariş dikim؟",
    refusal:
      "Bibore, ez tenê ji bo xizmetên R&L alîkarî dikim: bazar, daxwaza berheman û gihandin.",
    askProduct: "Tu kîjan berhemê dixwazî bibînî an berawird bikî?",
    bringReply:
      "Girêdana berhemê di daxwazê de bişîne. R&L berî pejirandina kirînê berdestbûn û lêçûnê kontrol dike.",
    howReply:
      "Girêdana berhemê di daxwazê de bişîne; hesab ne pêwîst e. R&L bihayê tevahî ji te re dişîne û tenê piştî pejirandina te dikire. Heke te bi xwe kiriye, R&L tenê dibe.",
    process: "Wêneyê nas bike",
    remove: "Wêneyê rake",
  },
  de: {
    subtitle: "Kundenassistent",
    start: "Mit R&L AI chatten",
    shop: "Ein Produkt finden",
    bring: "Für mich bestellen",
    how: "Wie bestelle ich?",
    refusal: "Entschuldigung, ich helfe nur bei R&L: Marktplatz, Produktanfragen und Lieferung.",
    askProduct: "Welches Produkt möchten Sie finden oder vergleichen?",
    bringReply:
      "Senden Sie den Produktlink als Anfrage. R&L prüft Verfügbarkeit und Kosten vor Ihrer Kaufbestätigung.",
    howReply:
      "Schicken Sie den Link zum Produkt. Sie brauchen kein Konto. R&L schickt Ihnen den ganzen Preis. R&L kauft erst, wenn Sie Ja sagen. Haben Sie schon selbst gekauft? Dann bringt R&L nur das Paket.",
    process: "Foto erkennen",
    remove: "Foto entfernen",
  },
  fa: {
    subtitle: "دستیار مشتری",
    start: "گفتگو با R&L AI",
    shop: "یک محصول پیدا کن",
    bring: "برای من بخر",
    how: "چطور سفارش بدهم؟",
    refusal: "ببخشید، فقط در خدمات R&L کمک می‌کنم: بازار، درخواست محصول و ارسال.",
    askProduct: "کدام محصول را می‌خواهید پیدا یا مقایسه کنید؟",
    bringReply:
      "لینک محصول را در درخواست ارسال کنید. R&L موجودی و هزینه را پیش از تأیید خرید بررسی می‌کند.",
    howReply:
      "لینک محصول را در درخواست بفرستید؛ حساب لازم نیست. R&L قیمت کامل را می‌فرستد و فقط پس از تأیید شما می‌خرد. اگر خودتان خریده‌اید، R&L فقط آن را حمل می‌کند.",
    process: "شناسایی این عکس",
    remove: "حذف عکس",
  },
  tr: {
    subtitle: "Müşteri asistanı",
    start: "R&L AI ile sohbet et",
    shop: "Bir ürün bul",
    bring: "Benim için getir",
    how: "Nasıl sipariş veririm?",
    refusal:
      "Üzgünüm, yalnızca R&L hizmetlerine yardımcı olurum: pazar, ürün talepleri ve teslimat.",
    askProduct: "Hangi ürünü bulmak veya karşılaştırmak istiyorsunuz?",
    bringReply:
      "Ürün bağlantısını talep formunda gönderin. R&L, satın alma onayınızdan önce stok ve maliyeti kontrol eder.",
    howReply:
      "Ürün bağlantısını talep formunda gönderin; hesap gerekmez. R&L size toplam fiyatı gönderir ve yalnızca siz onayladıktan sonra satın alır. Kendiniz aldıysanız R&L yalnızca taşır.",
    process: "Bu fotoğrafı tanı",
    remove: "Fotoğrafı kaldır",
  },
} satisfies Record<Lang, Record<string, string>>;
export const CHAT_COPY = Object.fromEntries(
  Object.keys(BASE_COPY).map((key) => {
    const lang = key as Lang;
    return [lang, { ...BASE_COPY[lang], ...EXTRA[lang], title: "R&L AI" }];
  }),
) as { [L in Lang]: Omit<typeof BASE_COPY.en, "title"> & typeof EXTRA.en & { title: string } };
export type ChatCopyKey = keyof typeof CHAT_COPY.en;

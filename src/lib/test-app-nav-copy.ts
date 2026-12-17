import type { Lang } from "./langs.ts";

/**
 * Copy for the desktop top navigation and the box scanner migrated from the owner's approved
 * R&L Test App. The Sorani lines are the Test App's own text. The scanner only reads a code
 * and opens the existing /track lookup; it stores nothing and sends the code nowhere else.
 */
export type TestAppNavCopy = {
  topNav: string;
  scan: string;
  scanTitle: string;
  scanOpening: string;
  scanHint: string;
  scanNoCamera: string;
  scanDenied: string;
  scanNoDetector: string;
  scanManual: string;
  scanGo: string;
  scanEmpty: string;
  scanTorch: string;
  scanPause: string;
  scanFlip: string;
};

const ckb: TestAppNavCopy = {
  topNav: "ناڤیگەیشن",
  scan: "سكانی سندووق — باركۆد یان QR",
  scanTitle: "سكانی سندووق",
  scanOpening: "كامێراكە دەكرێتەوە…",
  scanHint: "باركۆد یان كۆدی QR ی پاكەت سكان بكە",
  scanNoCamera: "كامێرا لەم ئامێرەدا بەردەست نییە. كۆدی شوێنپێكردنەكە بە دەست بنووسە.",
  scanDenied: "ڕێگەپێدانی كامێرا نەدرا. كۆدی شوێنپێكردنەكە بە دەست بنووسە.",
  scanNoDetector: "كامێراكە كرایەوە، بەڵام خوێندنەوەی خۆكار لەم وێبگەڕەدا نییە. كۆدەكە بە دەست بنووسە.",
  scanManual: "یان كۆدی شوێنپێكردن بنووسە…",
  scanGo: "شوێنپێ بكە",
  scanEmpty: "تکایە كۆدەكە بنووسە",
  scanTorch: "چرای كامێرا",
  scanPause: "وەستاندن / دەستپێكردنەوە",
  scanFlip: "گۆڕینی كامێرا",
};

const en: TestAppNavCopy = {
  topNav: "Navigation",
  scan: "Scan a box — barcode or QR",
  scanTitle: "Scan a box",
  scanOpening: "Opening the camera…",
  scanHint: "Scan the parcel's barcode or QR code",
  scanNoCamera: "No camera is available on this device. Type the tracking code instead.",
  scanDenied: "Camera permission was not given. Type the tracking code instead.",
  scanNoDetector: "The camera is on, but this browser cannot read codes automatically. Type the code instead.",
  scanManual: "Or type the tracking code…",
  scanGo: "Track",
  scanEmpty: "Please type the code",
  scanTorch: "Camera light",
  scanPause: "Pause / resume",
  scanFlip: "Switch camera",
};

const ku: TestAppNavCopy = {
  topNav: "Navîgasyon",
  scan: "Sindoqê skan bike — barkod an QR",
  scanTitle: "Skankirina sindoqê",
  scanOpening: "Kamera vedibe…",
  scanHint: "Barkod an koda QR ya pakêtê skan bike",
  scanNoCamera: "Li vê amûrê kamera tune. Koda şopandinê bi destan binivîse.",
  scanDenied: "Destûra kamerayê nehat dayîn. Koda şopandinê bi destan binivîse.",
  scanNoDetector: "Kamera vebû, lê ev gerok kodan bixweber naxwîne. Kodê bi destan binivîse.",
  scanManual: "An koda şopandinê binivîse…",
  scanGo: "Bişopîne",
  scanEmpty: "Ji kerema xwe kodê binivîse",
  scanTorch: "Ronahiya kamerayê",
  scanPause: "Rawestîne / bidomîne",
  scanFlip: "Kamerayê biguherîne",
};

const de: TestAppNavCopy = {
  topNav: "Navigation",
  scan: "Paket scannen — Barcode oder QR",
  scanTitle: "Paket scannen",
  scanOpening: "Kamera wird geöffnet…",
  scanHint: "Barcode oder QR-Code des Pakets scannen",
  scanNoCamera: "Auf diesem Gerät ist keine Kamera verfügbar. Sendungsnummer bitte eintippen.",
  scanDenied: "Kamerazugriff wurde nicht erlaubt. Sendungsnummer bitte eintippen.",
  scanNoDetector: "Die Kamera ist an, aber dieser Browser kann Codes nicht automatisch lesen. Bitte eintippen.",
  scanManual: "Oder Sendungsnummer eingeben…",
  scanGo: "Verfolgen",
  scanEmpty: "Bitte Code eingeben",
  scanTorch: "Kameralicht",
  scanPause: "Pause / fortsetzen",
  scanFlip: "Kamera wechseln",
};

const ar: TestAppNavCopy = {
  topNav: "التنقل",
  scan: "مسح الطرد — باركود أو QR",
  scanTitle: "مسح الطرد",
  scanOpening: "جارٍ فتح الكاميرا…",
  scanHint: "امسح باركود الطرد أو رمز QR",
  scanNoCamera: "لا توجد كاميرا على هذا الجهاز. اكتب رمز التتبع يدويًا.",
  scanDenied: "لم يُمنح إذن الكاميرا. اكتب رمز التتبع يدويًا.",
  scanNoDetector: "الكاميرا تعمل، لكن هذا المتصفح لا يقرأ الرموز تلقائيًا. اكتب الرمز يدويًا.",
  scanManual: "أو اكتب رمز التتبع…",
  scanGo: "تتبّع",
  scanEmpty: "يرجى كتابة الرمز",
  scanTorch: "ضوء الكاميرا",
  scanPause: "إيقاف / استئناف",
  scanFlip: "تبديل الكاميرا",
};

const fa: TestAppNavCopy = {
  topNav: "ناوبری",
  scan: "اسکن بسته — بارکد یا QR",
  scanTitle: "اسکن بسته",
  scanOpening: "دوربین در حال باز شدن است…",
  scanHint: "بارکد یا کد QR بسته را اسکن کنید",
  scanNoCamera: "دوربینی روی این دستگاه نیست. کد رهگیری را دستی وارد کنید.",
  scanDenied: "اجازهٔ دوربین داده نشد. کد رهگیری را دستی وارد کنید.",
  scanNoDetector: "دوربین روشن است، اما این مرورگر کدها را خودکار نمی‌خواند. کد را دستی وارد کنید.",
  scanManual: "یا کد رهگیری را بنویسید…",
  scanGo: "رهگیری",
  scanEmpty: "لطفاً کد را بنویسید",
  scanTorch: "چراغ دوربین",
  scanPause: "توقف / ادامه",
  scanFlip: "تعویض دوربین",
};

const tr: TestAppNavCopy = {
  topNav: "Gezinme",
  scan: "Koli tara — barkod veya QR",
  scanTitle: "Koli tara",
  scanOpening: "Kamera açılıyor…",
  scanHint: "Paketin barkodunu veya QR kodunu tarayın",
  scanNoCamera: "Bu cihazda kamera yok. Takip kodunu elle yazın.",
  scanDenied: "Kamera izni verilmedi. Takip kodunu elle yazın.",
  scanNoDetector: "Kamera açık, ancak bu tarayıcı kodları otomatik okuyamıyor. Kodu elle yazın.",
  scanManual: "Veya takip kodunu yazın…",
  scanGo: "Takip et",
  scanEmpty: "Lütfen kodu yazın",
  scanTorch: "Kamera ışığı",
  scanPause: "Duraklat / devam et",
  scanFlip: "Kamerayı değiştir",
};

const COPY: Record<Lang, TestAppNavCopy> = { ckb, en, ku, de, ar, fa, tr };

export function testAppNavCopy(lang: Lang): TestAppNavCopy {
  return COPY[lang] ?? ckb;
}

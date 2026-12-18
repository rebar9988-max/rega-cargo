import type { Lang } from "./langs.ts";

/** Price Finder copy. ckb/ar/en are the directive languages; the rest mirror them. */
const en = {
  title: "Price Finder",
  lede: "Compare verified prices across merchants, open the official product page, or ask R&L to bring it for you.",
  providerNote:
    "Live merchant feeds need provider approval (Kelkoo, Awin, ADCELL, idealo Partner). Until then only verified catalogue prices are shown here; external store prices stay on the merchant site.",
  merchant: "Merchant",
  checked: "Price checked",
  variant: "Variant",
  official: "Official product page",
  bring: "Bring For Me",
  noPrice: "No verified price yet",
  shippingUnknown: "Delivery calculated by the merchant",
  stale: "Check the merchant page for the current price",
  searchStores: "Search this on official stores",
  disclosure:
    "Prices belong to the named merchant and can change; the merchant checkout price controls. R&L service and Europe–Kurdistan delivery are separate.",
  cheapest: "Cheapest",
};
export type PriceFinderCopy = typeof en;
const ckb: PriceFinderCopy = {
  title: "دۆزەرەوەی نرخ",
  lede: "نرخی پشتڕاستکراو لە نێوان فرۆشیارەکان بەراورد بکە، پەڕەی ڕەسەنی کاڵاکە بکەرەوە، یان داوا لە R&L بکە بۆت بهێنێت.",
  providerNote:
    "فیدی زیندووی فرۆشیارەکان پێویستی بە پەسەندکردنی دابینکەر هەیە (Kelkoo، Awin، ADCELL، idealo Partner). تا ئەو کاتە تەنها نرخی پشتڕاستکراوی کەتەلۆگ لێرە دەردەکەوێت؛ نرخی فرۆشگا دەرەکییەکان لە ماڵپەڕی فرۆشیارەکە دەمێنێتەوە.",
  merchant: "فرۆشیار",
  checked: "نرخ پشکنراوە",
  variant: "جۆر / قیاس",
  official: "پەڕەی ڕەسەنی کاڵا",
  bring: "کاڵام بۆ بهێنەوە",
  noPrice: "هێشتا نرخی پشتڕاستکراو نییە",
  shippingUnknown: "گەیاندن لەلایەن فرۆشیارەوە دەژمێردرێت",
  stale: "بۆ نرخی ئێستا پەڕەی فرۆشیارەکە بپشکنە",
  searchStores: "ئەمە لە فرۆشگا ڕەسەنەکان بگەڕێ",
  disclosure:
    "نرخەکان هی فرۆشیاری ناوبراون و دەگۆڕدرێن؛ نرخی کۆتایی فرۆشیارەکە بڕیاردەرە. خزمەتگوزاری R&L و گەیاندنی ئەوروپا–کوردستان جیاوازن.",
  cheapest: "هەرزانترین",
};
const ar: PriceFinderCopy = {
  title: "مكتشف الأسعار",
  lede: "قارن الأسعار الموثقة بين التجار، وافتح صفحة المنتج الرسمية، أو اطلب من R&L إحضاره لك.",
  providerNote:
    "تحتاج خلاصات التجار المباشرة إلى موافقة المزود (Kelkoo وAwin وADCELL وidealo Partner). حتى ذلك الحين تظهر هنا أسعار الكتالوج الموثقة فقط؛ وتبقى أسعار المتاجر الخارجية على موقع التاجر.",
  merchant: "التاجر",
  checked: "تم فحص السعر",
  variant: "النوع / المقاس",
  official: "صفحة المنتج الرسمية",
  bring: "احضره لي",
  noPrice: "لا يوجد سعر موثق بعد",
  shippingUnknown: "يحسب التاجر التوصيل",
  stale: "تحقق من صفحة التاجر للسعر الحالي",
  searchStores: "ابحث عن هذا في المتاجر الرسمية",
  disclosure:
    "الأسعار تعود للتاجر المذكور وقد تتغير؛ سعر إتمام الشراء لدى التاجر هو المعتمد. خدمة R&L والتوصيل من أوروبا إلى كردستان منفصلان.",
  cheapest: "الأرخص",
};
const COPY: Record<Lang, PriceFinderCopy> = {
  ckb,
  ar,
  en,
  ku: { ...en, title: "Dîtina bihayan", bring: "Ji bo min bîne", cheapest: "Herî erzan" },
  de: { ...en, title: "Preisfinder", bring: "Bring For Me", cheapest: "Günstigster" },
  fa: { ...en, title: "یابنده قیمت", bring: "برایم بیاور", cheapest: "ارزان‌ترین" },
  tr: { ...en, title: "Fiyat Bulucu", bring: "Benim İçin Getir", cheapest: "En ucuz" },
};
export function priceFinderCopy(lang: Lang): PriceFinderCopy {
  return COPY[lang] ?? ckb;
}

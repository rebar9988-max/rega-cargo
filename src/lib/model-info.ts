import type { Lang } from "@/lib/langs";

/** Real model data entered by the owner in the admin product editor. Never invented. */
export type ModelInfo = {
  name: string | null;
  heightCm: number | null;
  bustCm: number | null;
  waistCm: number | null;
  hipCm: number | null;
  weightKg: number | null;
  wearsSize: string | null;
  photo: string | null;
};

export const MODEL_SIZES = ["XS", "S", "M", "L", "XL"] as const;

export function hasModelInfo(model: ModelInfo | null | undefined): model is ModelInfo {
  if (!model) return false;
  return Boolean(
    model.name ||
      model.heightCm ||
      model.bustCm ||
      model.waistCm ||
      model.hipCm ||
      model.weightKg ||
      model.wearsSize,
  );
}

export const cmToIn = (cm: number) => cm / 2.54;
export const kgToLb = (kg: number) => kg * 2.2046226218;

const round1 = (value: number) => Math.round(value * 10) / 10;

/** Height as feet/inches for the imperial toggle, e.g. 170cm -> 5'7". */
export function heightImperial(cm: number): string {
  const totalIn = cmToIn(cm);
  const feet = Math.floor(totalIn / 12);
  const inches = Math.round(totalIn - feet * 12);
  return inches === 12 ? `${feet + 1}'0"` : `${feet}'${inches}"`;
}

export function formatMeasure(cm: number, imperial: boolean): string {
  return imperial ? `${round1(cmToIn(cm))} in` : `${round1(cm)} cm`;
}

export function formatWeight(kg: number, imperial: boolean): string {
  return imperial ? `${round1(kgToLb(kg))} lb` : `${round1(kg)} kg`;
}

export type CustomerMeasurements = {
  heightCm: number;
  weightKg: number;
  bustCm: number;
  waistCm: number;
  hipCm: number;
};

export const MEASUREMENT_RANGES: Record<keyof CustomerMeasurements, [number, number]> = {
  heightCm: [120, 220],
  weightKg: [30, 200],
  bustCm: [60, 160],
  waistCm: [45, 160],
  hipCm: [60, 170],
};

export const clampMeasurement = (key: keyof CustomerMeasurements, value: number) => {
  const [min, max] = MEASUREMENT_RANGES[key];
  return Math.min(max, Math.max(min, Math.round(value * 10) / 10));
};

/**
 * Transparent size chart (cm), each row is the garment's nominal measurement:
 * the recommended size is the smallest size whose bust, waist AND hip all
 * cover the customer's measurements, so the garment fits every measurement.
 * XS 80/62/88 · S 84/66/92 · M 88/70/96 · L 94/76/102 · XL above. A customer
 * with exactly a size's measurements gets that size, which matches the example
 * models (84/66/92 -> S, 78/60/86 -> XS).
 */
const SIZE_CHART: Array<{ size: string; bust: number; waist: number; hip: number }> = [
  { size: "XS", bust: 80, waist: 62, hip: 88 },
  { size: "S", bust: 84, waist: 66, hip: 92 },
  { size: "M", bust: 88, waist: 70, hip: 96 },
  { size: "L", bust: 94, waist: 76, hip: 102 },
  { size: "XL", bust: Infinity, waist: Infinity, hip: Infinity },
];

export function recommendSize(m: Pick<CustomerMeasurements, "bustCm" | "waistCm" | "hipCm">): string {
  const row = SIZE_CHART.find((r) => m.bustCm <= r.bust && m.waistCm <= r.waist && m.hipCm <= r.hip);
  return row?.size ?? "XL";
}

export const inToCm = (inches: number) => inches * 2.54;
export const lbToKg = (lb: number) => lb / 2.2046226218;

type Copy = {
  title: string;
  wears: string;
  height: string;
  bust: string;
  waist: string;
  hip: string;
  weight: string;
  size: string;
  modelSize: string;
  previewTitle: string;
  previewNote: string;
  previewExample: string;
  exampleBadge: string;
  exampleNote: string;
  exampleToggleNote: string;
  aiBadge: string;
  adBadge: string;
  showcaseTitle: string;
  productTitle: string;
  addToCart: string;
  demoNote: string;
  deliveryLine: string;
  returnsLine: string;
  shipsLine: string;
  descriptionLine: string;
  fabricLine: string;
  modelNames: [string, string, string];
  yourSize: string;
  recommended: string;
  applyRecommended: string;
  taller: string;
  shorter: string;
  sameHeight: string;
  heavier: string;
  lighter: string;
  sameWeight: string;
  sameSizeAsModel: string;
  sizeUpFromModel: string;
  sizeDownFromModel: string;
  reset: string;
  staysOnDevice: string;
};

const COPY: Record<Lang, Copy> = {
  ckb: {
    title: "زانیاری مۆدێلەکە",
    wears: "قیاسی لەبەرکراو",
    height: "باڵا",
    bust: "سنگ",
    waist: "کەمەر",
    hip: "حەوز",
    weight: "کێش",
    size: "قیاس هەڵبژێرە",
    modelSize: "قیاسی مۆدێلەکە",
    previewTitle: "زانیاری مۆدێل لە پەڕەی کاڵا",
    previewNote:
      "بۆ هەر کاڵایەکی جلوبەرگ لە بەشی بەڕێوەبردن (Admin ← products) خانەکانی model_name، model_height_cm، model_bust_cm، model_waist_cm، model_hip_cm، model_weight_kg، model_wears_size و model_photo پڕ بکەرەوە. کارتەکە تەنها کاتێک دەردەکەوێت کە زانیاریی ڕاستەقینە هەبێت.",
    previewExample: "پێشبینین — نموونە",
    exampleBadge: "نموونە",
    exampleNote: "ئەمە نموونەیە بۆ نیشاندانی تایبەتمەندییەکە؛ زانیاریی ڕاستەقینەی مۆدێلی هەر کاڵایەک لە پەڕەی کاڵاکە دەردەکەوێت.",
    exampleToggleNote: "نموونەکە لە پەڕەی سەرەکی دەردەکەوێت؛ بۆ شاردنەوەی لە کۆنترۆڵی نرخەکاندا model_info.example_card بکە بە off.",
    aiBadge: "مۆدێلی ژیری دەستکرد",
    adBadge: "نموونە · ڕیکلام",
    showcaseTitle: "جلەکە لەسەر مۆدێلەکە ببینە",
    productTitle: "قاتی سووری ئافرەتان",
    addToCart: "زیاد بکە بۆ سەبەتە",
    demoNote: "نموونەیە — هیچ داواکارییەکی ڕاستەقینە دروست نابێت.",
    deliveryLine: "گەیاندن لە ئەوروپاوە بۆ کوردستان",
    returnsLine: "گەڕاندنەوە بەپێی مەرجەکانی فرۆشگا",
    shipsLine: "لە کۆگای کۆڵنەوە دەنێردرێت",
    descriptionLine: "قاتی سووری کلاسیک بە بڕینی ڕێک و جوان.",
    fabricLine: "قوماش: نموونە — تێکەڵەی خوری",
    modelNames: ["مۆدێلی نموونە 1", "مۆدێلی نموونە 2", "مۆدێلی نموونە 3"],
    yourSize: "قیاسەکەت بنووسە",
    recommended: "قیاسی پێشنیارکراو بۆ تۆ",
    applyRecommended: "ئەم قیاسە هەڵبژێرە",
    taller: "باڵات لە مۆدێلەکە بەرزترە بە",
    shorter: "باڵات لە مۆدێلەکە کورتترە بە",
    sameHeight: "باڵات وەک مۆدێلەکەیە",
    heavier: "کێشت لە مۆدێلەکە قورسترە بە",
    lighter: "کێشت لە مۆدێلەکە سووکترە بە",
    sameWeight: "کێشت وەک مۆدێلەکەیە",
    sameSizeAsModel: "هەمان قیاسی مۆدێلەکە بۆ تۆ گونجاوە",
    sizeUpFromModel: "قیاسێک گەورەتر لە مۆدێلەکە بۆ تۆ گونجاوە",
    sizeDownFromModel: "قیاسێک بچووکتر لە مۆدێلەکە بۆ تۆ گونجاوە",
    reset: "گەڕاندنەوە",
    staysOnDevice: "قیاسەکانت تەنها لەسەر ئامێرەکەت دەمێننەوە و نانێردرێن.",
  },
  ku: {
    title: "Agahiya modelê",
    wears: "Mezinahiya li xwe kirî",
    height: "Bilindî",
    bust: "Sîng",
    waist: "Kember",
    hip: "Hip",
    weight: "Giranî",
    size: "Mezinahiyê hilbijêre",
    modelSize: "Mezinahiya modelê",
    previewTitle: "Agahiya modelê li rûpela berhemê",
    previewNote:
      "Ji bo her berhemeke cilûberg di Admin ← products de qadên model_name, model_height_cm, model_bust_cm, model_waist_cm, model_hip_cm, model_weight_kg, model_wears_size û model_photo dagire. Kart tenê dema agahiya rast hebe xuya dibe.",
    previewExample: "Pêşdîtin — mînak",
    exampleBadge: "Mînak",
    exampleNote: "Ev mînak e ji bo nîşandana taybetmendiyê; agahiya rast a modelê li rûpela her berhemê xuya dibe.",
    exampleToggleNote: "Mînak li rûpela sereke xuya dibe; ji bo veşartinê di kontrola nirxan de model_info.example_card bike off.",
    aiBadge: "Modela AI",
    adBadge: "Mînak · Reklam",
    showcaseTitle: "Cilê li ser modelê bibîne",
    productTitle: "Kostûma sor a jinan",
    addToCart: "Têxe selikê",
    demoNote: "Mînak e — tu daxwazeke rast çênabe.",
    deliveryLine: "Gihandin ji Ewropayê bo Kurdistanê",
    returnsLine: "Vegerandin li gorî şertên firoşgehê",
    shipsLine: "Ji depoya Kölnê tê şandin",
    descriptionLine: "Kostûma sor a klasîk bi birîna rast.",
    fabricLine: "Qumaş: mînak — têkelê hirî",
    modelNames: ["Modela mînak 1", "Modela mînak 2", "Modela mînak 3"],
    yourSize: "Pîvana xwe binivîse",
    recommended: "Mezinahiya pêşniyarkirî ji bo te",
    applyRecommended: "Vê mezinahiyê hilbijêre",
    taller: "Tu ji modelê bilindtir î bi",
    shorter: "Tu ji modelê kurttir î bi",
    sameHeight: "Bilindiya te wek a modelê ye",
    heavier: "Tu ji modelê girantir î bi",
    lighter: "Tu ji modelê siviktir î bi",
    sameWeight: "Giraniya te wek a modelê ye",
    sameSizeAsModel: "Heman mezinahiya modelê ji bo te guncaw e",
    sizeUpFromModel: "Mezinahiyek ji modelê mezintir ji bo te guncaw e",
    sizeDownFromModel: "Mezinahiyek ji modelê biçûktir ji bo te guncaw e",
    reset: "Vegerîne",
    staysOnDevice: "Pîvanên te tenê li ser amûra te dimînin û nayên şandin.",
  },
  ar: {
    title: "معلومات العارضة",
    wears: "المقاس الملبوس",
    height: "الطول",
    bust: "الصدر",
    waist: "الخصر",
    hip: "الورك",
    weight: "الوزن",
    size: "اختر المقاس",
    modelSize: "مقاس العارضة",
    previewTitle: "معلومات العارضة في صفحة المنتج",
    previewNote:
      "لكل منتج ملابس، املأ حقول model_name وmodel_height_cm وmodel_bust_cm وmodel_waist_cm وmodel_hip_cm وmodel_weight_kg وmodel_wears_size وmodel_photo في Admin ← products. لا تظهر البطاقة إلا عند وجود بيانات حقيقية.",
    previewExample: "معاينة — مثال",
    exampleBadge: "مثال",
    exampleNote: "هذا مثال لعرض الميزة؛ معلومات العارضة الحقيقية تظهر في صفحة كل منتج.",
    exampleToggleNote: "يظهر المثال في الصفحة الرئيسية؛ لإخفائه اجعل model_info.example_card على off في التحكم بالأسعار.",
    aiBadge: "عارضة بالذكاء الاصطناعي",
    adBadge: "مثال · إعلان",
    showcaseTitle: "شاهدي القطعة على العارضة",
    productTitle: "بدلة نسائية حمراء",
    addToCart: "أضيفي إلى السلة",
    demoNote: "مثال — لا يتم إنشاء أي طلب حقيقي.",
    deliveryLine: "توصيل من أوروبا إلى كردستان",
    returnsLine: "الإرجاع وفق شروط المتجر",
    shipsLine: "يُشحن من مستودع كولونيا",
    descriptionLine: "بدلة حمراء كلاسيكية بقصّة أنيقة.",
    fabricLine: "القماش: مثال — مزيج صوف",
    modelNames: ["عارضة مثال 1", "عارضة مثال 2", "عارضة مثال 3"],
    yourSize: "اكتبي مقاساتك",
    recommended: "المقاس المقترح لك",
    applyRecommended: "اختاري هذا المقاس",
    taller: "أنت أطول من العارضة بـ",
    shorter: "أنت أقصر من العارضة بـ",
    sameHeight: "طولك مثل العارضة",
    heavier: "وزنك أثقل من العارضة بـ",
    lighter: "وزنك أخف من العارضة بـ",
    sameWeight: "وزنك مثل العارضة",
    sameSizeAsModel: "نفس مقاس العارضة يناسبك",
    sizeUpFromModel: "مقاس أكبر من العارضة يناسبك",
    sizeDownFromModel: "مقاس أصغر من العارضة يناسبك",
    reset: "إعادة تعيين",
    staysOnDevice: "مقاساتك تبقى على جهازك فقط ولا تُرسل.",
  },
  fa: {
    title: "اطلاعات مدل",
    wears: "سایز پوشیده‌شده",
    height: "قد",
    bust: "سینه",
    waist: "کمر",
    hip: "باسن",
    weight: "وزن",
    size: "سایز را انتخاب کنید",
    modelSize: "سایز مدل",
    previewTitle: "اطلاعات مدل در صفحه محصول",
    previewNote:
      "برای هر محصول پوشاک، فیلدهای model_name، model_height_cm، model_bust_cm، model_waist_cm، model_hip_cm، model_weight_kg، model_wears_size و model_photo را در Admin ← products پر کنید. کارت فقط وقتی داده واقعی باشد نمایش داده می‌شود.",
    previewExample: "پیش‌نمایش — نمونه",
    exampleBadge: "نمونه",
    exampleNote: "این نمونه برای نمایش ویژگی است؛ اطلاعات واقعی مدل در صفحه هر محصول نمایش داده می‌شود.",
    exampleToggleNote: "نمونه در صفحه اصلی نمایش داده می‌شود؛ برای پنهان‌کردن، model_info.example_card را در کنترل قیمت‌ها off کنید.",
    aiBadge: "مدل هوش مصنوعی",
    adBadge: "نمونه · تبلیغ",
    showcaseTitle: "لباس را روی مدل ببینید",
    productTitle: "کت‌وشلوار قرمز زنانه",
    addToCart: "افزودن به سبد",
    demoNote: "نمونه است — هیچ سفارش واقعی ایجاد نمی‌شود.",
    deliveryLine: "ارسال از اروپا به کردستان",
    returnsLine: "بازگشت طبق شرایط فروشگاه",
    shipsLine: "از انبار کلن ارسال می‌شود",
    descriptionLine: "کت‌وشلوار قرمز کلاسیک با برش شیک.",
    fabricLine: "پارچه: نمونه — ترکیب پشم",
    modelNames: ["مدل نمونه 1", "مدل نمونه 2", "مدل نمونه 3"],
    yourSize: "اندازه‌های خود را بنویسید",
    recommended: "سایز پیشنهادی برای شما",
    applyRecommended: "این سایز را انتخاب کنید",
    taller: "قد شما از مدل بلندتر است به اندازه",
    shorter: "قد شما از مدل کوتاه‌تر است به اندازه",
    sameHeight: "قد شما مثل مدل است",
    heavier: "وزن شما از مدل سنگین‌تر است به اندازه",
    lighter: "وزن شما از مدل سبک‌تر است به اندازه",
    sameWeight: "وزن شما مثل مدل است",
    sameSizeAsModel: "همان سایز مدل برای شما مناسب است",
    sizeUpFromModel: "یک سایز بزرگ‌تر از مدل برای شما مناسب است",
    sizeDownFromModel: "یک سایز کوچک‌تر از مدل برای شما مناسب است",
    reset: "بازنشانی",
    staysOnDevice: "اندازه‌های شما فقط روی دستگاهتان می‌ماند و ارسال نمی‌شود.",
  },
  en: {
    title: "Model information",
    wears: "Wears size",
    height: "Height",
    bust: "Bust",
    waist: "Waist",
    hip: "Hip",
    weight: "Weight",
    size: "Choose size",
    modelSize: "Model's size",
    previewTitle: "Model information on the product page",
    previewNote:
      "For each clothing product, fill model_name, model_height_cm, model_bust_cm, model_waist_cm, model_hip_cm, model_weight_kg, model_wears_size and model_photo in Admin → products. The card appears only when real data is present.",
    previewExample: "Preview — example",
    exampleBadge: "Example",
    exampleNote: "This is an example showing the feature; each product’s real model information appears on its product page.",
    exampleToggleNote: "The example shows on the homepage; to hide it, set model_info.example_card to off in price control.",
    aiBadge: "AI-generated model",
    adBadge: "Example · Advertising",
    showcaseTitle: "See it on the model",
    productTitle: "Women's red suit",
    addToCart: "Add to cart",
    demoNote: "Example only — no real order is created.",
    deliveryLine: "Delivery from Europe to Kurdistan",
    returnsLine: "Returns under the store's terms",
    shipsLine: "Ships from the Cologne warehouse",
    descriptionLine: "Classic red suit with a tailored fit.",
    fabricLine: "Fabric: example — wool blend",
    modelNames: ["Example model 1", "Example model 2", "Example model 3"],
    yourSize: "Enter your measurements",
    recommended: "Recommended size for you",
    applyRecommended: "Choose this size",
    taller: "You are taller than the model by",
    shorter: "You are shorter than the model by",
    sameHeight: "You are the same height as the model",
    heavier: "You are heavier than the model by",
    lighter: "You are lighter than the model by",
    sameWeight: "You weigh the same as the model",
    sameSizeAsModel: "The model's size should fit you",
    sizeUpFromModel: "One size up from the model should fit you",
    sizeDownFromModel: "One size down from the model should fit you",
    reset: "Reset",
    staysOnDevice: "Your measurements stay on your device and are never sent.",
  },
  de: {
    title: "Model-Informationen",
    wears: "Trägt Größe",
    height: "Größe",
    bust: "Brust",
    waist: "Taille",
    hip: "Hüfte",
    weight: "Gewicht",
    size: "Größe wählen",
    modelSize: "Größe des Models",
    previewTitle: "Model-Informationen auf der Produktseite",
    previewNote:
      "Für jedes Kleidungsstück model_name, model_height_cm, model_bust_cm, model_waist_cm, model_hip_cm, model_weight_kg, model_wears_size und model_photo unter Admin → products ausfüllen. Die Karte erscheint nur mit echten Daten.",
    previewExample: "Vorschau — Beispiel",
    exampleBadge: "Beispiel",
    exampleNote: "Dies ist ein Beispiel zur Anzeige der Funktion; die echten Model-Informationen erscheinen auf jeder Produktseite.",
    exampleToggleNote: "Das Beispiel erscheint auf der Startseite; zum Ausblenden model_info.example_card in der Preiskontrolle auf off setzen.",
    aiBadge: "KI-generiertes Model",
    adBadge: "Beispiel · Werbung",
    showcaseTitle: "Am Model ansehen",
    productTitle: "Roter Damenanzug",
    addToCart: "In den Warenkorb",
    demoNote: "Nur ein Beispiel — es wird keine echte Bestellung erstellt.",
    deliveryLine: "Lieferung von Europa nach Kurdistan",
    returnsLine: "Rückgabe gemäß den Bedingungen des Shops",
    shipsLine: "Versand ab Lager Köln",
    descriptionLine: "Klassischer roter Anzug mit taillierter Passform.",
    fabricLine: "Stoff: Beispiel — Wollmischung",
    modelNames: ["Beispiel-Model 1", "Beispiel-Model 2", "Beispiel-Model 3"],
    yourSize: "Deine Maße eingeben",
    recommended: "Empfohlene Größe für dich",
    applyRecommended: "Diese Größe wählen",
    taller: "Du bist größer als das Model um",
    shorter: "Du bist kleiner als das Model um",
    sameHeight: "Du bist gleich groß wie das Model",
    heavier: "Du bist schwerer als das Model um",
    lighter: "Du bist leichter als das Model um",
    sameWeight: "Du wiegst gleich viel wie das Model",
    sameSizeAsModel: "Die Größe des Models sollte dir passen",
    sizeUpFromModel: "Eine Größe größer als das Model sollte dir passen",
    sizeDownFromModel: "Eine Größe kleiner als das Model sollte dir passen",
    reset: "Zurücksetzen",
    staysOnDevice: "Deine Maße bleiben auf deinem Gerät und werden nie gesendet.",
  },
  tr: {
    title: "Model bilgisi",
    wears: "Giydiği beden",
    height: "Boy",
    bust: "Göğüs",
    waist: "Bel",
    hip: "Kalça",
    weight: "Ağırlık",
    size: "Beden seçin",
    modelSize: "Modelin bedeni",
    previewTitle: "Ürün sayfasında model bilgisi",
    previewNote:
      "Her giyim ürünü için Admin → products bölümünde model_name, model_height_cm, model_bust_cm, model_waist_cm, model_hip_cm, model_weight_kg, model_wears_size ve model_photo alanlarını doldurun. Kart yalnızca gerçek veri varken görünür.",
    previewExample: "Önizleme — örnek",
    exampleBadge: "Örnek",
    exampleNote: "Bu, özelliği gösteren bir örnektir; her ürünün gerçek model bilgisi ürün sayfasında görünür.",
    exampleToggleNote: "Örnek ana sayfada görünür; gizlemek için fiyat kontrolünde model_info.example_card değerini off yapın.",
    aiBadge: "Yapay zekâ modeli",
    adBadge: "Örnek · Reklam",
    showcaseTitle: "Model üzerinde görün",
    productTitle: "Kadın kırmızı takım",
    addToCart: "Sepete ekle",
    demoNote: "Örnektir — gerçek sipariş oluşturulmaz.",
    deliveryLine: "Avrupa'dan Kürdistan'a teslimat",
    returnsLine: "İade, mağaza şartlarına göre",
    shipsLine: "Köln deposundan gönderilir",
    descriptionLine: "Klasik kırmızı takım, zarif kesim.",
    fabricLine: "Kumaş: örnek — yün karışımı",
    modelNames: ["Örnek model 1", "Örnek model 2", "Örnek model 3"],
    yourSize: "Ölçülerinizi yazın",
    recommended: "Sizin için önerilen beden",
    applyRecommended: "Bu bedeni seçin",
    taller: "Modelden daha uzunsunuz:",
    shorter: "Modelden daha kısasınız:",
    sameHeight: "Boyunuz modelle aynı",
    heavier: "Modelden daha ağırsınız:",
    lighter: "Modelden daha hafifsiniz:",
    sameWeight: "Kilonuz modelle aynı",
    sameSizeAsModel: "Modelin bedeni size uygun",
    sizeUpFromModel: "Modelden bir beden büyük size uygun",
    sizeDownFromModel: "Modelden bir beden küçük size uygun",
    reset: "Sıfırla",
    staysOnDevice: "Ölçüleriniz yalnızca cihazınızda kalır, gönderilmez.",
  },
};

export function modelInfoCopy(lang: Lang): Copy {
  return COPY[lang] ?? COPY.ckb;
}

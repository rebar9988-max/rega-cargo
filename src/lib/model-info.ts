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
  },
};

export function modelInfoCopy(lang: Lang): Copy {
  return COPY[lang] ?? COPY.ckb;
}

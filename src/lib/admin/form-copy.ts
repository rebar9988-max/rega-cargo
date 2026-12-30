import type { Lang } from "../langs.ts";

/** Labels of the product and offer forms in the existing platform editor. */
type FormCopy = {
  photo: string;
  photoFailed: string;
  description: string;
  status: string;
  approved: string;
  pending: string;
  removed: string;
  publish: string;
  hide: string;
  product: string;
  loadProducts: string;
  priceIqd: string;
  shippingIqd: string;
  steps: string;
  categories: Record<"electronics" | "home" | "beauty" | "fashion" | "baby" | "sports", string>;
};
export const ADMIN_FORM_COPY: Record<Lang, FormCopy> = {
  ckb: {
    photo: "وێنەی ڕاستەقینەی کاڵاکە", photoFailed: "وێنەکە بەکارنەهات. وێنەیەکی تر هەڵبژێرە.", description: "وەسف", status: "دۆخ",
    approved: "بڵاوکراوە", pending: "چاوەڕوان", removed: "شاردراوە", publish: "بڵاوکردنەوە", hide: "شاردنەوە", product: "کاڵا",
    loadProducts: "هێنانی کاڵاکان", priceIqd: "نرخ (دینار)", shippingIqd: "گەیاندن (دینار)",
    steps: "1) کاڵاکە زیاد بکە. 2) لە «ئۆفەرەکان» نرخەکەی دابنێ. 3) هەردووکیان بڵاو بکەرەوە.",
    categories: { electronics: "ئەلیکترۆنی", home: "ماڵ", beauty: "جوانکاری", fashion: "جلوبەرگ", baby: "منداڵ", sports: "وەرزش" },
  },
  ku: {
    photo: "Wêneya rastîn a berhemê", photoFailed: "Wêne nehat bikaranîn. Wêneyeke din hilbijêre.", description: "Danasîn", status: "Rewş",
    approved: "Weşandî", pending: "Li bendê", removed: "Veşartî", publish: "Biweşîne", hide: "Veşêre", product: "Berhem",
    loadProducts: "Berheman bîne", priceIqd: "Biha (dînar)", shippingIqd: "Şandin (dînar)",
    steps: "1) Berhemê zêde bike. 2) Di «Pêşkêş» de bihayê wê binivîse. 3) Herduyan biweşîne.",
    categories: { electronics: "Elektronîk", home: "Mal", beauty: "Xweşikî", fashion: "Cilûberg", baby: "Zarok", sports: "Werziş" },
  },
  en: {
    photo: "Real product photo", photoFailed: "This photo could not be used. Choose another one.", description: "Description", status: "Status",
    approved: "Published", pending: "Waiting", removed: "Hidden", publish: "Publish", hide: "Hide", product: "Product",
    loadProducts: "Load products", priceIqd: "Price (IQD)", shippingIqd: "Shipping (IQD)",
    steps: "1) Add the product. 2) Set its price under “Offers”. 3) Publish both.",
    categories: { electronics: "Electronics", home: "Home", beauty: "Beauty", fashion: "Fashion", baby: "Baby", sports: "Sports" },
  },
  de: {
    photo: "Echtes Foto vom Produkt", photoFailed: "Das Foto geht nicht. Bitte ein anderes Foto wählen.", description: "Text zum Produkt", status: "Status",
    approved: "Sichtbar", pending: "Wartet", removed: "Versteckt", publish: "Zeigen", hide: "Verstecken", product: "Produkt",
    loadProducts: "Produkte laden", priceIqd: "Preis (IQD)", shippingIqd: "Versand (IQD)",
    steps: "1) Produkt hinzufügen. 2) Preis bei „Angebote“ schreiben. 3) Beides zeigen.",
    categories: { electronics: "Elektronik", home: "Haus", beauty: "Beauty", fashion: "Mode", baby: "Baby", sports: "Sport" },
  },
  ar: {
    photo: "صورة حقيقية للمنتج", photoFailed: "تعذر استخدام الصورة. اختر صورة أخرى.", description: "الوصف", status: "الحالة",
    approved: "منشور", pending: "بانتظار", removed: "مخفي", publish: "نشر", hide: "إخفاء", product: "المنتج",
    loadProducts: "تحميل المنتجات", priceIqd: "السعر (دينار)", shippingIqd: "الشحن (دينار)",
    steps: "1) أضف المنتج. 2) ضع سعره في «العروض». 3) انشر الاثنين.",
    categories: { electronics: "إلكترونيات", home: "المنزل", beauty: "التجميل", fashion: "أزياء", baby: "الأطفال", sports: "رياضة" },
  },
  fa: {
    photo: "عکس واقعی کالا", photoFailed: "این عکس قابل استفاده نیست. عکس دیگری انتخاب کنید.", description: "توضیح", status: "وضعیت",
    approved: "منتشرشده", pending: "در انتظار", removed: "پنهان", publish: "انتشار", hide: "پنهان کردن", product: "کالا",
    loadProducts: "بارگیری کالاها", priceIqd: "قیمت (دینار)", shippingIqd: "ارسال (دینار)",
    steps: "1) کالا را اضافه کنید. 2) قیمت آن را در «پیشنهادها» بنویسید. 3) هر دو را منتشر کنید.",
    categories: { electronics: "الکترونیک", home: "خانه", beauty: "زیبایی", fashion: "پوشاک", baby: "کودک", sports: "ورزش" },
  },
  tr: {
    photo: "Ürünün gerçek fotoğrafı", photoFailed: "Bu fotoğraf kullanılamadı. Başka bir fotoğraf seçin.", description: "Açıklama", status: "Durum",
    approved: "Yayında", pending: "Bekliyor", removed: "Gizli", publish: "Yayınla", hide: "Gizle", product: "Ürün",
    loadProducts: "Ürünleri yükle", priceIqd: "Fiyat (IQD)", shippingIqd: "Kargo (IQD)",
    steps: "1) Ürünü ekleyin. 2) Fiyatını “Teklifler” bölümünde yazın. 3) İkisini de yayınlayın.",
    categories: { electronics: "Elektronik", home: "Ev", beauty: "Güzellik", fashion: "Moda", baby: "Bebek", sports: "Spor" },
  },
};

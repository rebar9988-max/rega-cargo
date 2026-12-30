import type { Lang } from "../langs.ts";

/** Direct request without an account: contact fields, the plain statement and the staff action. */
type GuestCopy = {
  name: string;
  email: string;
  contactHint: string;
  badName: string;
  badEmail: string;
  notice: string;
  /** Staff only: the customer said yes to the full quote by phone, WhatsApp or email. */
  approved: string;
};
export const GUEST_COPY: Record<Lang, GuestCopy> = {
  ckb: {
    name: "ناوت",
    email: "ئیمەیڵ",
    contactHint: "ژمارەی تەلەفۆن یان ئیمەیڵ بنووسە؛ یەکێکیان بەسە.",
    badName: "تکایە ناوت بنووسە.",
    badEmail: "ئیمەیڵەکە دروست نییە.",
    notice:
      "ئەمە تەنها داواکارییە، نەک کڕینی پشتڕاستکراو. هیچ پارەیەک وەرناگیرێت. پێویست بە چوونەژوورەوە ناکات. نرخی تەواوت بۆ دەنێرین و تەنها دوای پەسەندکردنی تۆ دەست پێدەکەین.",
    approved: "کڕیار نرخی تەواوی پەسەند کرد (تەلەفۆن، واتسئاپ یان ئیمەیڵ)",
  },
  ku: {
    name: "Navê te",
    email: "E-name",
    contactHint: "Hejmara telefonê an e-nameyê binivîse; yek ji wan bes e.",
    badName: "Ji kerema xwe navê xwe binivîse.",
    badEmail: "E-name ne rast e.",
    notice:
      "Ev tenê daxwazek e, ne kirîneke piştrastkirî ye. Tu pere nayê wergirtin. Têketin ne pêwîst e. Em bihayê tevahî ji te re dişînin û tenê piştî pejirandina te dest pê dikin.",
    approved: "Xerîdar bihayê tevahî pejirand (telefon, WhatsApp an e-name)",
  },
  en: {
    name: "Your name",
    email: "Email",
    contactHint: "Give a phone number or an email address. One of them is enough.",
    badName: "Please enter your name.",
    badEmail: "This email address is not valid.",
    notice:
      "This is a request, not a confirmed purchase. No payment is taken. You do not need to sign in. We send you the full price and start only after you approve it.",
    approved: "Customer approved the full quote (phone, WhatsApp or email)",
  },
  de: {
    name: "Ihr Name",
    email: "E-Mail",
    contactHint: "Bitte schreiben Sie Ihre Telefonnummer oder Ihre E-Mail. Eins ist genug.",
    badName: "Bitte schreiben Sie Ihren Namen.",
    badEmail: "Die E-Mail-Adresse ist nicht richtig.",
    notice:
      "Das ist nur eine Anfrage. Sie kaufen jetzt nichts. Sie bezahlen jetzt nichts. Sie brauchen kein Konto. Wir schicken Ihnen den ganzen Preis. Wir beginnen erst, wenn Sie Ja sagen.",
    approved: "Kunde sagt Ja zum ganzen Preis (Telefon, WhatsApp oder E-Mail)",
  },
  ar: {
    name: "اسمك",
    email: "البريد الإلكتروني",
    contactHint: "اكتب رقم هاتف أو بريدًا إلكترونيًا؛ واحد منهما يكفي.",
    badName: "يرجى كتابة اسمك.",
    badEmail: "البريد الإلكتروني غير صحيح.",
    notice:
      "هذا طلب فقط وليس شراءً مؤكدًا. لا يتم أخذ أي مبلغ. لا حاجة إلى تسجيل الدخول. نرسل لك السعر الكامل ولا نبدأ إلا بعد موافقتك.",
    approved: "وافق العميل على السعر الكامل (هاتف أو واتساب أو بريد)",
  },
  fa: {
    name: "نام شما",
    email: "ایمیل",
    contactHint: "شمارهٔ تلفن یا ایمیل بنویسید؛ یکی از آن‌ها کافی است.",
    badName: "لطفاً نام خود را بنویسید.",
    badEmail: "ایمیل درست نیست.",
    notice:
      "این فقط یک درخواست است، نه خرید قطعی. هیچ پولی گرفته نمی‌شود. نیازی به ورود نیست. قیمت کامل را برایتان می‌فرستیم و فقط پس از تأیید شما شروع می‌کنیم.",
    approved: "مشتری قیمت کامل را تأیید کرد (تلفن، واتس‌اپ یا ایمیل)",
  },
  tr: {
    name: "Adınız",
    email: "E-posta",
    contactHint: "Telefon numarası veya e-posta yazın; biri yeterlidir.",
    badName: "Lütfen adınızı yazın.",
    badEmail: "E-posta adresi geçerli değil.",
    notice:
      "Bu yalnızca bir taleptir, onaylanmış bir satın alma değildir. Ödeme alınmaz. Giriş yapmanız gerekmez. Size toplam fiyatı göndeririz ve yalnızca siz onayladıktan sonra başlarız.",
    approved: "Müşteri toplam fiyatı onayladı (telefon, WhatsApp veya e-posta)",
  },
};

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Calculator, Check, Clipboard, Delete, History, X } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import {
  calculateFinance,
  formatFixed,
  formatRounded,
  type FinanceInputs,
  type FinanceMode,
} from "@/lib/finance/calculator";
import type { Lang } from "@/lib/langs";

type Copy = {
  title: string;
  subtitle: string;
  open: string;
  close: string;
  clear: string;
  calculate: string;
  copy: string;
  copied: string;
  history: string;
  clearHistory: string;
  noHistory: string;
  safety: string;
  amount: string;
  rate: string;
  paid: string;
  percent: string;
  cost: string;
  sell: string;
  base: string;
  distance: string;
  perUnit: string;
  starting: string;
  income: string;
  expenses: string;
  manualRate: string;
  exchangeNote: string;
  from: string;
  to: string;
  error: string;
  divisionError: string;
  modes: Record<FinanceMode, string>;
  keyboardHelp: string;
};

const COPY: Record<Lang, Copy> = {
  ckb: {
    title: "حاسبەی دارایی",
    subtitle: "حسابەکان تەنها لەم ئامێرەدا دەمێننەوە",
    open: "کردنەوەی حاسبە",
    close: "داخستنی حاسبە",
    clear: "پاککردنەوە",
    calculate: "حسابکردن",
    copy: "کۆپیکردن",
    copied: "کۆپی کرا",
    history: "مێژووی حساب",
    clearHistory: "سڕینەوەی مێژوو",
    noHistory: "هێشتا حسابێک نییە",
    safety: "ئەم حاسبە هیچ باڵانس، کاشێر یان مامەڵەیەک ناگۆڕێت.",
    amount: "بڕ",
    rate: "ڕێژەی سەدی",
    paid: "پارەی دراو",
    percent: "ڕێژەی سەدی",
    cost: "نرخی کڕین / دەستپێک",
    sell: "نرخی فرۆشتن / پارەی دراو",
    base: "کرێی بنەڕەت",
    distance: "دووری / یەکە",
    perUnit: "کرێ بۆ هەر یەکە",
    starting: "باڵانسی سەرەتایی",
    income: "داهات",
    expenses: "خەرجی",
    manualRate: "نرخی دەستی",
    exchangeNote: "ئەم نرخە دەستییە؛ نرخی بازاڕ نییە.",
    from: "لە دراوی",
    to: "بۆ دراوی",
    error: "ژمارە یان شێوازی حسابکردن دروست نییە.",
    divisionError: "دابەشکردن بە سفر ناکرێت.",
    modes: {
      basic: "سەرەتایی",
      percentage: "سەدی",
      profit: "قازانج / زیان",
      discount: "داشکاندن",
      tax: "باج",
      sellingPrice: "نرخی فرۆشتن",
      delivery: "گەیاندن",
      debt: "قەرز",
      settlement: "تەسفیە",
      exchange: "گۆڕینەوە",
    },
    keyboardHelp: "Enter: حسابکردن · Escape: داخستن",
  },
  ku: {
    title: "Hesabkerê darayî",
    subtitle: "Hesab tenê li vê amûrê dimînin",
    open: "Hesabkerê veke",
    close: "Hesabkerê bigire",
    clear: "Paqij bike",
    calculate: "Hesab bike",
    copy: "Kopî bike",
    copied: "Hat kopîkirin",
    history: "Dîroka hesabê",
    clearHistory: "Dîrokê paqij bike",
    noHistory: "Hêj hesab tune",
    safety: "Ev hesabker balansa, kasê an danûstendinek naguherîne.",
    amount: "Miqdar",
    rate: "Rêjeya sedî",
    paid: "Pereya dayî",
    percent: "Rêjeya sedî",
    cost: "Mesrefa kirînê / destpêkê",
    sell: "Nirxa firotanê / pereya dayî",
    base: "Lêçûna bingehîn",
    distance: "Dûrî / yekî",
    perUnit: "Lêçûn ji bo her yekî",
    starting: "Balansa destpêkê",
    income: "Dahat",
    expenses: "Mesref",
    manualRate: "Rêjeya destan",
    exchangeNote: "Ev rêjeya destan e; rêjeya bazarê nîne.",
    from: "Ji pereya",
    to: "Bo pereya",
    error: "Hejmara an awayê hesabê ne rast e.",
    divisionError: "Li ser sifir nayê dabeşkirin.",
    modes: {
      basic: "Bingehîn",
      percentage: "Sedî",
      profit: "Qezenc / zirar",
      discount: "Daxistin",
      tax: "Bac",
      sellingPrice: "Nirxa firotanê",
      delivery: "Radestkirin",
      debt: "Deyn",
      settlement: "Hesabê mehane",
      exchange: "Guherîn",
    },
    keyboardHelp: "Enter: hesab bike · Escape: bigire",
  },
  de: {
    title: "Finanzrechner",
    subtitle: "Berechnungen bleiben auf diesem Gerät",
    open: "Rechner öffnen",
    close: "Rechner schließen",
    clear: "Löschen",
    calculate: "Berechnen",
    copy: "Kopieren",
    copied: "Kopiert",
    history: "Verlauf",
    clearHistory: "Verlauf löschen",
    noHistory: "Noch keine Berechnungen",
    safety: "Dieser Rechner ändert keine Salden, Kasse oder Buchungen.",
    amount: "Betrag",
    rate: "Prozentsatz",
    paid: "Bezahlt",
    percent: "Prozentsatz",
    cost: "Einkaufspreis / Startwert",
    sell: "Verkaufspreis / bezahlt",
    base: "Grundgebühr",
    distance: "Entfernung / Einheiten",
    perUnit: "Gebühr je Einheit",
    starting: "Anfangssaldo",
    income: "Einnahmen",
    expenses: "Ausgaben",
    manualRate: "Manueller Kurs",
    exchangeNote: "Manuell eingegebener Kurs; kein Marktpreis.",
    from: "Von Währung",
    to: "In Währung",
    error: "Ungültige Zahl oder Berechnung.",
    divisionError: "Division durch null ist nicht möglich.",
    modes: {
      basic: "Standard",
      percentage: "Prozent",
      profit: "Gewinn / Verlust",
      discount: "Rabatt",
      tax: "Steuer",
      sellingPrice: "Verkaufspreis",
      delivery: "Lieferung",
      debt: "Offen",
      settlement: "Abschluss",
      exchange: "Umrechnung",
    },
    keyboardHelp: "Enter: berechnen · Escape: schließen",
  },
  en: {
    title: "Finance calculator",
    subtitle: "Calculations stay on this device",
    open: "Open calculator",
    close: "Close calculator",
    clear: "Clear",
    calculate: "Calculate",
    copy: "Copy",
    copied: "Copied",
    history: "History",
    clearHistory: "Clear history",
    noHistory: "No calculations yet",
    safety: "This calculator never changes balances, cashier funds, or transactions.",
    amount: "Amount",
    rate: "Percentage",
    paid: "Paid",
    percent: "Percentage",
    cost: "Purchase cost / starting value",
    sell: "Selling price / paid",
    base: "Base fee",
    distance: "Distance / units",
    perUnit: "Fee per unit",
    starting: "Opening balance",
    income: "Income",
    expenses: "Expenses",
    manualRate: "Manual rate",
    exchangeNote: "User-entered rate; this is not a market quote.",
    from: "From currency",
    to: "To currency",
    error: "Enter valid numbers and a valid calculation.",
    divisionError: "Division by zero is not allowed.",
    modes: {
      basic: "Basic",
      percentage: "Percent",
      profit: "Profit / loss",
      discount: "Discount",
      tax: "Tax",
      sellingPrice: "Selling price",
      delivery: "Delivery",
      debt: "Outstanding",
      settlement: "Settlement",
      exchange: "Conversion",
    },
    keyboardHelp: "Enter: calculate · Escape: close",
  },
  ar: {
    title: "حاسبة مالية",
    subtitle: "تبقى الحسابات على هذا الجهاز",
    open: "افتح الحاسبة",
    close: "أغلق الحاسبة",
    clear: "مسح",
    calculate: "احسب",
    copy: "نسخ",
    copied: "تم النسخ",
    history: "السجل",
    clearHistory: "مسح السجل",
    noHistory: "لا توجد حسابات بعد",
    safety: "لا تغيّر هذه الحاسبة الأرصدة أو الصندوق أو المعاملات.",
    amount: "المبلغ",
    rate: "النسبة المئوية",
    paid: "المدفوع",
    percent: "النسبة المئوية",
    cost: "تكلفة الشراء / قيمة البداية",
    sell: "سعر البيع / المدفوع",
    base: "الرسوم الأساسية",
    distance: "المسافة / الوحدات",
    perUnit: "الرسوم لكل وحدة",
    starting: "الرصيد الافتتاحي",
    income: "الدخل",
    expenses: "المصروفات",
    manualRate: "سعر يدوي",
    exchangeNote: "سعر أدخله المستخدم وليس سعر السوق.",
    from: "من العملة",
    to: "إلى العملة",
    error: "أدخل أرقاماً وعملية صحيحة.",
    divisionError: "لا يمكن القسمة على صفر.",
    modes: {
      basic: "أساسي",
      percentage: "نسبة",
      profit: "ربح / خسارة",
      discount: "خصم",
      tax: "ضريبة",
      sellingPrice: "سعر البيع",
      delivery: "توصيل",
      debt: "مستحق",
      settlement: "تسوية",
      exchange: "تحويل",
    },
    keyboardHelp: "Enter: احسب · Escape: إغلاق",
  },
  fa: {
    title: "ماشین‌حساب مالی",
    subtitle: "محاسبات روی همین دستگاه می‌مانند",
    open: "بازکردن ماشین‌حساب",
    close: "بستن ماشین‌حساب",
    clear: "پاک‌کردن",
    calculate: "محاسبه",
    copy: "کپی",
    copied: "کپی شد",
    history: "تاریخچه",
    clearHistory: "پاک‌کردن تاریخچه",
    noHistory: "هنوز محاسبه‌ای نیست",
    safety: "این ماشین‌حساب موجودی، صندوق یا تراکنش‌ها را تغییر نمی‌دهد.",
    amount: "مبلغ",
    rate: "درصد",
    paid: "پرداخت‌شده",
    percent: "درصد",
    cost: "هزینه خرید / مقدار اولیه",
    sell: "قیمت فروش / پرداخت‌شده",
    base: "هزینه پایه",
    distance: "مسافت / واحدها",
    perUnit: "هزینه هر واحد",
    starting: "موجودی آغازین",
    income: "درآمد",
    expenses: "هزینه‌ها",
    manualRate: "نرخ دستی",
    exchangeNote: "نرخ واردشده توسط شما است؛ نرخ بازار نیست.",
    from: "از ارز",
    to: "به ارز",
    error: "عدد یا محاسبه معتبر نیست.",
    divisionError: "تقسیم بر صفر ممکن نیست.",
    modes: {
      basic: "معمولی",
      percentage: "درصد",
      profit: "سود / زیان",
      discount: "تخفیف",
      tax: "مالیات",
      sellingPrice: "قیمت فروش",
      delivery: "ارسال",
      debt: "مانده",
      settlement: "تسویه",
      exchange: "تبدیل",
    },
    keyboardHelp: "Enter: محاسبه · Escape: بستن",
  },
  tr: {
    title: "Finans hesap makinesi",
    subtitle: "Hesaplamalar bu cihazda kalır",
    open: "Hesap makinesini aç",
    close: "Hesap makinesini kapat",
    clear: "Temizle",
    calculate: "Hesapla",
    copy: "Kopyala",
    copied: "Kopyalandı",
    history: "Geçmiş",
    clearHistory: "Geçmişi temizle",
    noHistory: "Henüz hesaplama yok",
    safety: "Bu hesap makinesi bakiyeleri, kasayı veya işlemleri değiştirmez.",
    amount: "Tutar",
    rate: "Yüzde",
    paid: "Ödenen",
    percent: "Yüzde",
    cost: "Alış maliyeti / başlangıç değeri",
    sell: "Satış fiyatı / ödenen",
    base: "Temel ücret",
    distance: "Mesafe / birim",
    perUnit: "Birim başı ücret",
    starting: "Açılış bakiyesi",
    income: "Gelir",
    expenses: "Giderler",
    manualRate: "Manuel kur",
    exchangeNote: "Kullanıcının girdiği kurdur; piyasa kuru değildir.",
    from: "Kaynak para birimi",
    to: "Hedef para birimi",
    error: "Geçerli sayı ve işlem girin.",
    divisionError: "Sıfıra bölünemez.",
    modes: {
      basic: "Temel",
      percentage: "Yüzde",
      profit: "Kâr / zarar",
      discount: "İndirim",
      tax: "Vergi",
      sellingPrice: "Satış fiyatı",
      delivery: "Teslimat",
      debt: "Kalan borç",
      settlement: "Mutabakat",
      exchange: "Dönüştürme",
    },
    keyboardHelp: "Enter: hesapla · Escape: kapat",
  },
};

type Entry = { value: string; summary: string; unit: string; createdAt: number };
const STORAGE_KEY = "rl-finance-calculator-history-v1";
const modes: FinanceMode[] = [
  "basic",
  "percentage",
  "profit",
  "discount",
  "tax",
  "sellingPrice",
  "delivery",
  "debt",
  "settlement",
  "exchange",
];
const currencies = ["EUR", "USD", "IQD"] as const;
const emptyInputs: FinanceInputs = { amount: "", secondary: "", third: "" };

function modeFields(mode: FinanceMode, c: Copy): [string, string, string?] {
  switch (mode) {
    case "percentage":
      return [c.amount, c.percent];
    case "profit":
      return [c.sell, c.cost];
    case "discount":
    case "tax":
    case "sellingPrice":
      return [c.amount, c.percent];
    case "delivery":
      return [c.base, c.distance, c.perUnit];
    case "debt":
      return [c.amount, c.paid];
    case "settlement":
      return [c.starting, c.income, c.expenses];
    case "exchange":
      return [c.amount, c.manualRate];
    default:
      return [c.amount, "", undefined];
  }
}

export function FinancialCalculator() {
  const { lang } = useI18n();
  const c = COPY[lang];
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<FinanceMode>("basic");
  const [expression, setExpression] = useState("");
  const [inputs, setInputs] = useState<FinanceInputs>(emptyInputs);
  const [result, setResult] = useState("");
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const [history, setHistory] = useState<Entry[]>([]);
  const [fromCurrency, setFromCurrency] = useState<(typeof currencies)[number]>("EUR");
  const [toCurrency, setToCurrency] = useState<(typeof currencies)[number]>("IQD");
  const panelRef = useRef<HTMLElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const fields = useMemo(() => modeFields(mode, c), [mode, c]);

  const runCalculation = useCallback(() => {
    try {
      const calculation = calculateFinance(mode, inputs, expression);
      const precision = mode === "exchange" ? (toCurrency === "IQD" ? 0 : 2) : 6;
      const value =
        mode === "exchange"
          ? formatRounded(calculation, precision)
          : formatFixed(calculation, precision);
      setResult(value);
      setError("");
      setCopied(false);
      const summary =
        mode === "basic"
          ? expression
          : mode === "exchange"
            ? `${inputs.amount} ${fromCurrency} → ${toCurrency} (${inputs.secondary})`
            : `${c.modes[mode]} · ${inputs.amount} · ${inputs.secondary}${inputs.third ? ` · ${inputs.third}` : ""}`;
      const next = [
        { value, summary, unit: mode === "exchange" ? toCurrency : "", createdAt: Date.now() },
        ...history,
      ].slice(0, 20);
      setHistory(next);
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        /* Continue without persistence. */
      }
    } catch (reason) {
      const code = (reason as Error).message;
      setError(code === "division-by-zero" ? c.divisionError : c.error);
      setResult("");
    }
  }, [c, expression, fromCurrency, history, inputs, mode, toCurrency]);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed: unknown = JSON.parse(saved);
        if (Array.isArray(parsed))
          setHistory(
            parsed
              .filter(
                (row): row is Entry =>
                  typeof row?.value === "string" &&
                  typeof row?.summary === "string" &&
                  typeof row?.unit === "string" &&
                  typeof row?.createdAt === "number",
              )
              .slice(0, 20),
          );
      }
    } catch {
      /* Local history is optional and may be unavailable in private browsing. */
    }
  }, []);

  useEffect(() => {
    if (open) panelRef.current?.focus();
  }, [open]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.defaultPrevented) return;
      if (open && event.key === "Escape") {
        setOpen(false);
        window.setTimeout(() => triggerRef.current?.focus(), 0);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  function closeCalculator() {
    setOpen(false);
    window.setTimeout(() => triggerRef.current?.focus(), 0);
  }

  function clearCalculator() {
    setExpression("");
    setInputs(emptyInputs);
    setResult("");
    setError("");
    setCopied(false);
  }

  function updateInput(key: keyof FinanceInputs, value: string) {
    setInputs((current) => ({ ...current, [key]: value }));
    setResult("");
    setError("");
  }

  async function copyResult() {
    if (!result) return;
    try {
      await navigator.clipboard.writeText(result);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setError(c.error);
    }
  }

  const append = (value: string) => {
    setExpression((current) => current + value);
    setResult("");
    setError("");
  };

  return (
    <div className="fixed inset-x-4 bottom-20 z-50 md:inset-x-auto md:end-4">
      {open ? (
        <section
          ref={panelRef}
          tabIndex={-1}
          role="dialog"
          aria-modal="false"
          aria-labelledby="finance-calculator-title"
          className="mx-auto flex max-h-96 w-full max-w-sm flex-col overflow-hidden rounded-3xl border border-white/80 bg-white/95 shadow-[0_20px_70px_rgba(80,20,30,0.22)] outline-none backdrop-blur-xl md:mx-0"
        >
          <header className="flex items-center justify-between gap-3 border-b border-rose-100 bg-gradient-to-br from-rose-50 via-white to-white px-4 py-3">
            <div className="flex min-w-0 items-center gap-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-rose-100 text-rose-700 shadow-inner">
                <Calculator aria-hidden="true" className="size-5" />
              </span>
              <div className="min-w-0">
                <h2 id="finance-calculator-title" className="font-bold text-slate-900">
                  {c.title}
                </h2>
                <p className="text-xs text-slate-500">{c.subtitle}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={closeCalculator}
              aria-label={c.close}
              className="flex size-10 shrink-0 items-center justify-center rounded-full text-slate-600 transition hover:bg-rose-50 focus-visible:outline-2 focus-visible:outline-rose-600"
            >
              <X aria-hidden="true" className="size-5" />
            </button>
          </header>
          <div className="flex-1 space-y-3 overflow-y-auto p-4">
            <div className="grid grid-cols-2 gap-2" role="group" aria-label={c.title}>
              {modes.map((item) => (
                <button
                  key={item}
                  type="button"
                  aria-pressed={mode === item}
                  onClick={() => {
                    setMode(item);
                    setError("");
                    setResult("");
                  }}
                  className={`min-h-10 rounded-xl border px-2 py-2 text-start text-xs font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-600 motion-reduce:transition-none ${mode === item ? "border-rose-700 bg-rose-700 text-white shadow-md" : "border-rose-100 bg-white text-slate-700 hover:border-rose-300 hover:bg-rose-50"}`}
                >
                  {c.modes[item]}
                </button>
              ))}
            </div>
            {mode === "basic" ? (
              <>
                <input
                  aria-label={c.title}
                  dir="ltr"
                  inputMode="decimal"
                  value={expression}
                  onChange={(event) => {
                    setExpression(event.target.value);
                    setResult("");
                    setError("");
                  }}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") {
                      event.preventDefault();
                      runCalculation();
                    }
                  }}
                  placeholder="0 + 0"
                  className="h-14 w-full rounded-2xl border border-rose-100 bg-rose-50/60 px-4 text-end text-2xl font-bold tabular-nums text-slate-900 outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-100"
                />
                <div className="grid grid-cols-4 gap-2" role="group" aria-label={c.title}>
                  {[
                    "7",
                    "8",
                    "9",
                    "/",
                    "4",
                    "5",
                    "6",
                    "*",
                    "1",
                    "2",
                    "3",
                    "-",
                    "0",
                    ".",
                    "(",
                    "+",
                    ")",
                    "⌫",
                    "00",
                    "=",
                  ].map((key) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() =>
                        key === "="
                          ? runCalculation()
                          : key === "⌫"
                            ? (setExpression((value) => value.slice(0, -1)), setResult(""))
                            : append(key)
                      }
                      className={`min-h-11 rounded-xl border border-rose-100 font-semibold text-slate-800 transition hover:border-rose-300 hover:bg-rose-50 focus-visible:outline-2 focus-visible:outline-rose-600 ${key === "=" ? "bg-rose-700 text-white hover:bg-rose-800" : "bg-white"}`}
                    >
                      {key === "⌫" ? <Delete aria-hidden="true" className="mx-auto size-4" /> : key}
                    </button>
                  ))}
                </div>
              </>
            ) : (
              <div className="space-y-2">
                {fields.map((label, index) =>
                  label ? (
                    <label
                      key={`${mode}-${index}`}
                      className="block space-y-1 text-xs font-semibold text-slate-600"
                    >
                      <span>{label}</span>
                      <input
                        dir="ltr"
                        inputMode="decimal"
                        value={
                          index === 0
                            ? inputs.amount
                            : index === 1
                              ? inputs.secondary
                              : inputs.third
                        }
                        onChange={(event) =>
                          updateInput(
                            index === 0 ? "amount" : index === 1 ? "secondary" : "third",
                            event.target.value,
                          )
                        }
                        className="h-11 w-full rounded-xl border border-rose-100 bg-white px-3 text-start text-base tabular-nums text-slate-900 outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-100"
                      />
                    </label>
                  ) : null,
                )}
                {mode === "exchange" ? (
                  <>
                    <div className="grid grid-cols-2 gap-2">
                      <label className="space-y-1 text-xs font-semibold text-slate-600">
                        <span>{c.from}</span>
                        <select
                          value={fromCurrency}
                          onChange={(event) => {
                            setFromCurrency(event.target.value as (typeof currencies)[number]);
                            setResult("");
                          }}
                          className="h-11 w-full rounded-xl border border-rose-100 bg-white px-3 text-base text-slate-900 outline-none focus:border-rose-500"
                        >
                          {currencies.map((code) => (
                            <option key={code}>{code}</option>
                          ))}
                        </select>
                      </label>
                      <label className="space-y-1 text-xs font-semibold text-slate-600">
                        <span>{c.to}</span>
                        <select
                          value={toCurrency}
                          onChange={(event) => {
                            setToCurrency(event.target.value as (typeof currencies)[number]);
                            setResult("");
                          }}
                          className="h-11 w-full rounded-xl border border-rose-100 bg-white px-3 text-base text-slate-900 outline-none focus:border-rose-500"
                        >
                          {currencies.map((code) => (
                            <option key={code}>{code}</option>
                          ))}
                        </select>
                      </label>
                    </div>
                    <p className="rounded-xl bg-amber-50 px-3 py-2 text-xs leading-5 text-amber-900">
                      {c.exchangeNote}
                    </p>
                  </>
                ) : null}
              </div>
            )}
            {result ? (
              <div
                aria-live="polite"
                className="flex items-center justify-between gap-3 rounded-2xl border border-rose-100 bg-rose-50/70 px-4 py-3"
              >
                <strong
                  dir="ltr"
                  className="min-w-0 break-all text-2xl font-bold tabular-nums text-rose-800"
                >
                  {result} {mode === "exchange" ? toCurrency : ""}
                </strong>
                <button
                  type="button"
                  onClick={copyResult}
                  aria-label={copied ? c.copied : c.copy}
                  className="flex min-h-10 shrink-0 items-center gap-2 rounded-xl bg-white px-3 text-xs font-semibold text-rose-800 shadow-sm focus-visible:outline-2 focus-visible:outline-rose-600"
                >
                  {copied ? (
                    <Check aria-hidden="true" className="size-4" />
                  ) : (
                    <Clipboard aria-hidden="true" className="size-4" />
                  )}
                  <span>{copied ? c.copied : c.copy}</span>
                </button>
              </div>
            ) : null}
            {error ? (
              <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-800">
                {error}
              </p>
            ) : null}
            <p className="text-xs leading-5 text-slate-500">{c.safety}</p>
            <section
              aria-labelledby="finance-history-title"
              className="border-t border-rose-100 pt-3"
            >
              <div className="mb-2 flex items-center justify-between gap-2">
                <h3
                  id="finance-history-title"
                  className="flex items-center gap-2 text-xs font-bold text-slate-700"
                >
                  <History aria-hidden="true" className="size-4 text-rose-700" />
                  {c.history}
                </h3>
                {history.length ? (
                  <button
                    type="button"
                    onClick={() => {
                      setHistory([]);
                      try {
                        window.localStorage.removeItem(STORAGE_KEY);
                      } catch {
                        /* Optional local persistence. */
                      }
                    }}
                    className="text-xs font-semibold text-rose-700 underline underline-offset-2"
                  >
                    {c.clearHistory}
                  </button>
                ) : null}
              </div>
              {history.length ? (
                <ul className="space-y-1">
                  {history.slice(0, 5).map((entry, index) => (
                    <li
                      key={`${entry.createdAt}-${index}`}
                      className="flex items-center justify-between gap-3 rounded-lg bg-slate-50 px-3 py-2 text-sm"
                    >
                      <span className="min-w-0">
                        <span className="block truncate text-xs text-slate-500">
                          {entry.summary}
                        </span>
                        <time className="text-xs text-slate-400">
                          {new Date(entry.createdAt).toLocaleTimeString(lang)}
                        </time>
                      </span>
                      <bdi dir="ltr" className="shrink-0 font-semibold tabular-nums text-slate-800">
                        {entry.value} {entry.unit}
                      </bdi>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-xs text-slate-500">{c.noHistory}</p>
              )}
            </section>
          </div>
          <footer className="grid grid-cols-2 gap-2 border-t border-rose-100 bg-white px-4 py-3">
            <button
              type="button"
              onClick={clearCalculator}
              className="min-h-11 rounded-xl border border-rose-100 bg-white px-3 text-sm font-semibold text-slate-700 hover:bg-rose-50 focus-visible:outline-2 focus-visible:outline-rose-600"
            >
              {c.clear}
            </button>
            <button
              type="button"
              onClick={runCalculation}
              className="min-h-11 rounded-xl bg-rose-700 px-3 text-sm font-bold text-white shadow-md transition hover:bg-rose-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-700 motion-reduce:transition-none"
            >
              {c.calculate}
            </button>
          </footer>
        </section>
      ) : null}
      <div className="mt-3 flex flex-col items-end gap-1">
        {open ? null : (
          <button
            ref={triggerRef}
            type="button"
            onClick={() => setOpen(true)}
            aria-label={c.open}
            aria-haspopup="dialog"
            className="flex min-h-14 items-center gap-3 rounded-full border border-white/80 bg-gradient-to-br from-rose-700 to-red-800 px-5 text-sm font-bold text-white shadow-[0_12px_36px_rgba(120,20,35,0.3)] transition hover:-translate-y-0.5 hover:shadow-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-700 motion-reduce:transition-none"
          >
            <Calculator aria-hidden="true" className="size-5" />
            <span>{c.open}</span>
          </button>
        )}
        <span className="rounded-full bg-white/90 px-2 py-1 text-xs text-slate-500 shadow-sm">
          {c.keyboardHelp}
        </span>
      </div>
    </div>
  );
}

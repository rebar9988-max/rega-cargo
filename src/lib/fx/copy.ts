import type { Lang } from "../langs.ts";
import type { RateSource } from "./rate.ts";

/** Rate line under the dinar amounts. Never says "today": the real date is always shown. */
type RateCopy = { line: string; source: Record<RateSource, string>; stale: string };
export const RATE_COPY: Record<Lang, RateCopy> = {
  ckb: {
    line: "دینار بە نرخی 1 € = {rate} IQD، دوایین نوێکردنەوە {date}. سەرچاوە: {source}.",
    source: { owner: "R&L", frankfurter: "Frankfurter (frankfurter.dev)", builtin: "R&L" },
    stale: "ئەم نرخە لە 24 کاتژمێر کۆنترە. نرخی کۆتایی پێش پەسەندکردن پشتڕاست دەکرێتەوە.",
  },
  ku: {
    line: "IQD bi 1 € = {rate} IQD, nûkirina dawî {date}. Çavkanî: {source}.",
    source: { owner: "R&L", frankfurter: "Frankfurter (frankfurter.dev)", builtin: "R&L" },
    stale: "Ev nirx ji 24 saetan kevntir e. Bihayê dawî berî pejirandinê tê piştrastkirin.",
  },
  en: {
    line: "IQD at 1 € = {rate} IQD, last updated {date}. Source: {source}.",
    source: { owner: "R&L", frankfurter: "Frankfurter (frankfurter.dev)", builtin: "R&L" },
    stale: "This rate is older than 24 hours. The final price is confirmed before you approve it.",
  },
  de: {
    line: "1 € = {rate} IQD. Letztes Update: {date}. Quelle: {source}.",
    source: { owner: "R&L", frankfurter: "Frankfurter (frankfurter.dev)", builtin: "R&L" },
    stale: "Dieser Kurs ist älter als 24 Stunden. Wir sagen Ihnen den genauen Preis, bevor Sie Ja sagen.",
  },
  ar: {
    line: "الدينار بسعر 1 € = {rate} IQD، آخر تحديث {date}. المصدر: {source}.",
    source: { owner: "R&L", frankfurter: "Frankfurter (frankfurter.dev)", builtin: "R&L" },
    stale: "هذا السعر أقدم من 24 ساعة. يُؤكَّد السعر النهائي قبل موافقتك.",
  },
  fa: {
    line: "دینار با نرخ 1 € = {rate} IQD، آخرین به‌روزرسانی {date}. منبع: {source}.",
    source: { owner: "R&L", frankfurter: "Frankfurter (frankfurter.dev)", builtin: "R&L" },
    stale: "این نرخ بیش از 24 ساعت قدمت دارد. قیمت نهایی پیش از تأیید شما قطعی می‌شود.",
  },
  tr: {
    line: "1 € = {rate} IQD, son güncelleme {date}. Kaynak: {source}.",
    source: { owner: "R&L", frankfurter: "Frankfurter (frankfurter.dev)", builtin: "R&L" },
    stale: "Bu kur 24 saatten eski. Kesin fiyat, siz onaylamadan önce doğrulanır.",
  },
};

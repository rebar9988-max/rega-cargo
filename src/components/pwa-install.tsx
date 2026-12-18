import { useEffect, useState } from "react";
import { useI18n, type Lang } from "@/lib/i18n";

/**
 * Install card for the R&L web app (PWA).
 * - Android/Chrome: captures beforeinstallprompt and offers a real install button.
 * - iOS Safari: no prompt API exists, so it shows Share → Add to Home Screen guidance.
 * - Hidden when already installed (standalone), on admin routes, and for 30 days
 *   after dismissal (remembered on this device only).
 */

type InstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

const DISMISS_KEY = "rl-pwa-install-dismissed";
const DISMISS_MS = 30 * 24 * 60 * 60 * 1000;

const COPY: Record<Lang, { title: string; body: string; install: string; later: string; ios: string }> = {
  ckb: {
    title: "ئەپی R&L دابەزێنە",
    body: "وەک ئەپ لەسەر مۆبایلەکەت دایبنێ، خێراتر و بەبێ ئینتەرنێتیش دەکرێتەوە.",
    install: "دابەزاندن",
    later: "دوایتر",
    ios: "دوگمەی هاوبەشکردن (Share) دابگرە، ئینجا «Add to Home Screen» هەڵبژێرە.",
  },
  ku: {
    title: "Sepana R&L saz bike",
    body: "Wek sepan li ser telefona xwe saz bike; zûtir vedibe û bê înternet jî dixebite.",
    install: "Saz bike",
    later: "Paşê",
    ios: "Bişkoja parvekirinê (Share) bitikîne, paşê «Add to Home Screen» hilbijêre.",
  },
  ar: {
    title: "ثبّت تطبيق R&L",
    body: "ثبّته كتطبيق على هاتفك: يفتح أسرع ويعمل حتى بدون إنترنت.",
    install: "تثبيت",
    later: "لاحقاً",
    ios: "اضغط زر المشاركة (Share) ثم اختر «Add to Home Screen».",
  },
  fa: {
    title: "اپ R&L را نصب کنید",
    body: "آن را مانند یک اپ روی گوشی نصب کنید؛ سریع‌تر باز می‌شود و بدون اینترنت هم کار می‌کند.",
    install: "نصب",
    later: "بعداً",
    ios: "دکمهٔ اشتراک‌گذاری (Share) را بزنید، سپس «Add to Home Screen» را انتخاب کنید.",
  },
  en: {
    title: "Install the R&L app",
    body: "Add R&L to your phone as an app — it opens faster and works offline too.",
    install: "Install",
    later: "Later",
    ios: "Tap the Share button, then choose “Add to Home Screen”.",
  },
  de: {
    title: "R&L App installieren",
    body: "R&L als App auf dem Handy installieren — öffnet schneller und funktioniert auch offline.",
    install: "Installieren",
    later: "Später",
    ios: "Tippe auf Teilen (Share) und wähle dann „Add to Home Screen“.",
  },
  tr: {
    title: "R&L uygulamasını yükle",
    body: "R&L'yi telefonuna uygulama olarak ekle — daha hızlı açılır, çevrimdışı da çalışır.",
    install: "Yükle",
    later: "Sonra",
    ios: "Paylaş (Share) düğmesine dokun, sonra “Add to Home Screen” seçeneğini seç.",
  },
};

function isStandalone(): boolean {
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    (navigator as { standalone?: boolean }).standalone === true
  );
}

function isIosSafari(): boolean {
  const ua = navigator.userAgent;
  const ios = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  return ios && /Safari/.test(ua) && !/CriOS|FxiOS|EdgiOS/.test(ua);
}

export function PwaInstallCard() {
  const { lang } = useI18n();
  const [promptEvent, setPromptEvent] = useState<InstallPromptEvent | null>(null);
  const [showIos, setShowIos] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (isStandalone()) return;
    if (/^\/(dr|admin)(\/|$)/.test(location.pathname)) return;
    try {
      const dismissed = Number(localStorage.getItem(DISMISS_KEY) ?? 0);
      if (dismissed && Date.now() - dismissed < DISMISS_MS) return;
    } catch {
      // storage unavailable: still offer install once
    }
    const onPrompt = (event: Event) => {
      event.preventDefault();
      setPromptEvent(event as InstallPromptEvent);
      setVisible(true);
    };
    window.addEventListener("beforeinstallprompt", onPrompt);
    let timer: number | undefined;
    if (isIosSafari()) {
      timer = window.setTimeout(() => {
        setShowIos(true);
        setVisible(true);
      }, 2500);
    }
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      if (timer) window.clearTimeout(timer);
    };
  }, []);

  if (!visible || (!promptEvent && !showIos)) return null;
  const t = COPY[lang] ?? COPY.ckb;

  const dismiss = () => {
    setVisible(false);
    try {
      localStorage.setItem(DISMISS_KEY, String(Date.now()));
    } catch {
      // ignore
    }
  };

  const install = async () => {
    if (!promptEvent) return;
    await promptEvent.prompt();
    const choice = await promptEvent.userChoice.catch(() => null);
    setPromptEvent(null);
    if (choice?.outcome === "accepted") setVisible(false);
    else dismiss();
  };

  return (
    <div className="fixed inset-x-4 bottom-24 z-50 mx-auto max-w-md rounded-3xl border border-neutral-200 bg-white p-4 shadow-xl md:bottom-6">
      <div className="flex items-start gap-3">
        <img src="/icon-192.png" alt="R&L" width="48" height="48" className="h-12 w-12 shrink-0 rounded-2xl" />
        <div className="min-w-0 flex-1">
          <p className="text-base font-bold text-neutral-900">{t.title}</p>
          <p className="mt-1 text-sm leading-6 text-neutral-600">{showIos && !promptEvent ? t.ios : t.body}</p>
          <div className="mt-3 flex items-center gap-2">
            {promptEvent ? (
              <button
                type="button"
                onClick={install}
                className="h-11 rounded-full bg-[#c40308] px-5 text-sm font-bold text-white"
              >
                {t.install}
              </button>
            ) : null}
            <button
              type="button"
              onClick={dismiss}
              className="h-11 rounded-full border border-neutral-300 px-5 text-sm font-semibold text-neutral-700"
            >
              {t.later}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

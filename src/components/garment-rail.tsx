import { Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { useI18n } from "@/lib/i18n";
import { LANGS, type Lang } from "@/lib/langs";
import { GARMENT_IMAGES, KIDS_IMAGES, RAIL_COPY, WOMEN_IMAGES, WOMEN_KIDS_COPY } from "@/lib/garment-rail-data";
import { JOURNEY_COPY } from "@/lib/journey-copy";

const SIZES = ["XS", "S", "M", "L", "XL"] as const;
const TITLES = {
  ckb: { men: "جلی پیاوان", kids: "جلی منداڵان", women: "جلی ژنان" },
  ku: { men: "Cilên mêran", kids: "Cilên zarokan", women: "Cilên jinan" },
  de: { men: "Herrenbekleidung", kids: "Kinderbekleidung", women: "Damenbekleidung" },
  en: { men: "Men's clothing", kids: "Children's clothing", women: "Women's clothing" },
  ar: { men: "ملابس رجالية", kids: "ملابس أطفال", women: "ملابس نسائية" },
  fa: { men: "پوشاک مردانه", kids: "پوشاک کودکان", women: "پوشاک زنانه" },
  tr: { men: "Erkek giyim", kids: "Çocuk giyim", women: "Kadın giyim" },
} as const;

/** Copy that only the hanging rail needs (video-matched rail, 2026-12-17). */
const UI: Record<Lang, { view: string; back: string; selected: string; caption: string }> = {
  ckb: { view: "وردەکاری ببینە", back: "گەڕانەوە بۆ ڕاکە", selected: "هەڵبژێردرا", caption: "سوایپ · هەڵبژاردن · گەڕان" },
  ku: { view: "Hûrguliyan bibîne", back: "Vegere ser rêzê", selected: "hilbijartî", caption: "Bikşîne · Hilbijêre · Bigere" },
  de: { view: "Details ansehen", back: "Zurück zur Stange", selected: "ausgewählt", caption: "Wischen · Wählen · Entdecken" },
  en: { view: "View details", back: "Back to the rail", selected: "selected", caption: "Scroll · Select · Explore" },
  ar: { view: "عرض التفاصيل", back: "العودة إلى الرف", selected: "محدد", caption: "مرّر · اختر · استكشف" },
  fa: { view: "مشاهده جزئیات", back: "بازگشت به رگال", selected: "انتخاب شد", caption: "بکشید · انتخاب · کاوش" },
  tr: { view: "Ayrıntıları gör", back: "Askıya dön", selected: "seçildi", caption: "Kaydır · Seç · Keşfet" },
};

type RailItem = { src: string; name: string; fabric: string; colour: string };

const pad = (n: number) => String(n).padStart(2, "0");
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

/**
 * Slot geometry (percent of stage width) for a garment `pos` places away from
 * the front one: the front hangs large on the left, the rest bunch up the rail
 * to the right, smaller and tighter, exactly like the reference video.
 */
const RAIL = {
  compact: { x1: 3, y1: 7, x2: 99, y2: 30 },
  wide: { x1: 4, y1: 7, x2: 98, y2: 22 },
} as const;
const railY = (x: number, compact: boolean) => {
  const r = compact ? RAIL.compact : RAIL.wide;
  return r.y1 + ((x - r.x1) / (r.x2 - r.x1)) * (r.y2 - r.y1);
};

/**
 * Slot geometry (percent of stage width) for a garment `pos` places away from
 * the front one: the front hangs large on the left, the rest recede in
 * perspective down a diagonal rail, each a little smaller and tighter.
 */
function slot(pos: number, compact: boolean) {
  const front = compact ? 27 : 26;
  const first = compact ? 55 : 52;
  const gap0 = compact ? 7.4 : 6.8;
  const shrink = 0.82;
  // x of behind slot k (k >= 1): first + gap0 * (1 - shrink^(k-1)) / (1 - shrink)
  const behindX = (k: number) => first + (gap0 * (1 - Math.pow(shrink, k - 1))) / (1 - shrink);
  const behindS = (k: number) => 0.8 * Math.pow(0.93, k - 1);
  let x: number;
  let s: number;
  if (pos <= 0) {
    x = front + pos * (compact ? 42 : 36);
    s = 1;
  } else if (pos <= 1) {
    x = front + (first - front) * pos;
    s = 1 - 0.2 * pos;
  } else {
    x = behindX(pos);
    s = behindS(pos);
  }
  return { x, y: railY(x, compact), s };
}

function RailSection({ title, items, sizes, sub, cat = "fashion" }: { title: string; items: RailItem[]; sizes: readonly string[]; sub?: string; cat?: string }) {
  const { lang } = useI18n();
  const c = RAIL_COPY[lang];
  const u = UI[lang];
  const j = JOURNEY_COPY[lang];
  const textDir = LANGS.find((l) => l.id === lang)?.dir ?? "rtl";
  const count = items.length;
  const [active, setActive] = useState(0);
  const [detail, setDetail] = useState(false);
  const [size, setSize] = useState<string>(sizes[2] ?? sizes[0]);
  const [drag, setDrag] = useState(0);
  const [compact, setCompact] = useState(true);
  const [stageW, setStageW] = useState(360);
  const [intro, setIntro] = useState<"idle" | "pending" | "in">("idle");
  const stageRef = useRef<HTMLDivElement>(null);
  const start = useRef<{ x: number; t: number } | null>(null);
  const moved = useRef(false);

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const measure = () => {
      setStageW(el.clientWidth || 360);
      setCompact(el.clientWidth < 560);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    if (typeof IntersectionObserver === "undefined" || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      return () => ro.disconnect();
    }
    const r = el.getBoundingClientRect();
    if (r.top < window.innerHeight * 0.9 && r.bottom > 0) return () => ro.disconnect();
    setIntro("pending");
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setIntro("in");
          io.disconnect();
        }
      },
      { threshold: 0.25 },
    );
    io.observe(el);
    return () => {
      ro.disconnect();
      io.disconnect();
    };
  }, []);

  const go = (next: number) => setActive(clamp(next, 0, count - 1));
  const garment = items[active];
  const shift = drag / Math.max(160, stageW * 0.42);

  return (
    <section className="rl-hr" aria-label={title} data-detail={detail || undefined} data-rtl={textDir === "rtl" || undefined}>
      <div className="rl-hr-card" dir="ltr">
        <div className="rl-hr-top">
          <span className="rl-hr-brand">R&amp;L</span>
          <h2 dir={textDir}>{title}</h2>
          <span className="rl-hr-count" aria-live="polite">
            {pad(active + 1)} / {pad(count)}
          </span>
        </div>

        <div className="rl-hr-body">
          <div className="rl-hr-progress" aria-hidden="true">
            <span>{pad(1)}</span>
            <i>
              <b style={{ height: `${((active + 1) / count) * 100}%` }} />
            </i>
            <span>{pad(count)}</span>
          </div>

          <div
            ref={stageRef}
            className="rl-hr-stage"
            data-intro={intro === "idle" ? undefined : intro}
            role="group"
            aria-roledescription="carousel"
            aria-label={title}
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === "ArrowRight") go(active + 1);
              else if (e.key === "ArrowLeft") go(active - 1);
              else if (e.key === "Escape") setDetail(false);
              else if (e.key === "Enter" && !detail) setDetail(true);
            }}
            onPointerDown={(e) => {
              start.current = { x: e.clientX, t: Date.now() };
              moved.current = false;
            }}
            onPointerMove={(e) => {
              if (!start.current) return;
              const dx = e.clientX - start.current.x;
              if (Math.abs(dx) > 6) moved.current = true;
              setDrag(dx);
            }}
            onPointerUp={(e) => {
              if (!start.current) return;
              const dx = e.clientX - start.current.x;
              const v = dx / Math.max(1, Date.now() - start.current.t);
              start.current = null;
              setDrag(0);
              if (dx < -36 || v < -0.4) go(active + 1);
              else if (dx > 36 || v > 0.4) go(active - 1);
            }}
            onPointerCancel={() => {
              start.current = null;
              setDrag(0);
            }}
          >
            <svg className="rl-hr-rail" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
              <line {...(() => {
                const r = compact ? RAIL.compact : RAIL.wide;
                return { x1: r.x1, y1: r.y1, x2: r.x2, y2: r.y2 };
              })()} />
            </svg>

            {items.map((item, i) => {
              const pos = i - active - shift;
              let { x, y, s } = slot(pos, compact);
              let opacity = pos < 0 ? clamp(1 + pos * 1.6, 0, 1) : pos > 9.2 ? 0 : 1;
              if (detail) {
                if (i === active) {
                  x = 50;
                  y = railY(50, compact);
                  s = compact ? 1.04 : 1.02;
                } else {
                  opacity = 0;
                  x += pos > 0 ? 14 : -14;
                }
              }
              const front = i === active;
              return (
                <button
                  key={item.src}
                  type="button"
                  className="rl-hr-g"
                  data-front={front || undefined}
                  aria-label={front ? `${item.name} — ${u.view}` : item.name}
                  aria-current={front || undefined}
                  tabIndex={opacity < 0.1 ? -1 : 0}
                  style={{
                    left: `${x.toFixed(3)}%`,
                    top: `${y.toFixed(3)}%`,
                    transform: `translateX(-50%) scale(${s.toFixed(4)})`,
                    opacity: Number(opacity.toFixed(3)),
                    zIndex: Math.round(100 - Math.abs(pos) * 10),
                    pointerEvents: opacity < 0.1 ? "none" : undefined,
                    transition: drag ? "none" : undefined,
                    ["--k" as string]: Math.max(0, i - active),
                    ["--d" as string]: clamp(pos, 0, 8).toFixed(2),
                  }}
                  onDragStart={(e) => e.preventDefault()}
                  onClick={() => {
                    if (moved.current) return;
                    if (front) setDetail(!detail);
                    else go(i);
                  }}
                >
                  <span className="rl-hr-g-in">
                    <img src={item.src} alt="" loading="lazy" decoding="async" draggable={false} />
                  </span>
                </button>
              );
            })}

            {detail ? (
              <div className="rl-hr-detail-bar">
                <button type="button" className="rl-hr-pill" onClick={() => setDetail(false)}>
                  <span dir={textDir}>{u.back}</span>
                  <span aria-hidden="true">×</span>
                </button>
                <span className="rl-hr-arrows">
                  <button type="button" aria-label={c.prev} disabled={active === 0} onClick={() => go(active - 1)}>
                    ←
                  </button>
                  <button type="button" aria-label={c.next} disabled={active === count - 1} onClick={() => go(active + 1)}>
                    →
                  </button>
                </span>
              </div>
            ) : null}
          </div>

          <div className="rl-hr-panel" key={`${active}-${detail ? "d" : "r"}`}>
            <p className="rl-hr-mono rl-hr-kicker">
              <span>
                {pad(active + 1)} / {pad(count)}
              </span>
              {detail ? (
                <>
                  <span aria-hidden="true">—</span>
                  <span className="rl-hr-sec" dir={textDir}>
                    {title}
                  </span>
                </>
              ) : null}
            </p>
            <h3 dir={textDir}>
              <span>{garment.name}</span>
              <em>{garment.fabric}</em>
            </h3>
            {!detail ? <hr /> : null}
            <dl className="rl-hr-specs">
              <div>
                <dt>{c.fabric}</dt>
                <dd dir={textDir}>{garment.fabric}</dd>
              </div>
              <div>
                <dt>{c.colour}</dt>
                <dd dir={textDir}>{garment.colour}</dd>
              </div>
              <div>
                <dt>{c.sizes}</dt>
                <dd>{sizes.join(" / ")}</dd>
              </div>
            </dl>

            {detail ? (
              <>
                <div className="rl-hr-size-head">
                  <span>{c.sizes}</span>
                  <span dir={textDir}>
                    {size} · {garment.colour} {u.selected}
                  </span>
                </div>
                <div className="rl-hr-sizes" role="group" aria-label={c.sizes}>
                  {sizes.map((sz) => (
                    <button key={sz} type="button" aria-pressed={size === sz} data-active={size === sz || undefined} onClick={() => setSize(sz)}>
                      {sz}
                    </button>
                  ))}
                </div>
                <Link to="/stores/request" search={{ intent: "buy", store: undefined, item: undefined }} className="rl-hr-cta">
                  <span dir={textDir}>{j.bring}</span>
                </Link>
                <Link to="/stores" search={{ cat, sub }} className="rl-hr-link">
                  <span dir={textDir}>{c.detail}</span> ↗
                </Link>
              </>
            ) : (
              <button type="button" className="rl-hr-link" onClick={() => setDetail(true)}>
                <span dir={textDir}>{u.view}</span> ↗
              </button>
            )}
          </div>
        </div>

        <div className="rl-hr-foot">
          <p className="rl-hr-mono" dir={textDir}>
            <b>R&amp;L</b> · {title} · {u.caption}
          </p>
          <div className="rl-hr-pager">
            <button type="button" aria-label={c.prev} disabled={active === 0} onClick={() => go(active - 1)}>
              ←
            </button>
            <span className="rl-hr-mono">
              {pad(active + 1)} / {pad(count)}
            </span>
            <button type="button" aria-label={c.next} disabled={active === count - 1} onClick={() => go(active + 1)}>
              →
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

const WOMEN_CUT = WOMEN_IMAGES.map((p) => p.replace(".webp", "-cut.webp"));
const KIDS_CUT = KIDS_IMAGES.map((p) => p.replace(".webp", "-cut.webp"));

/** Exactly three fashion sections (owner): men, women, kids — never mixed. */
export function GarmentRail() {
  const { lang } = useI18n();
  const c = RAIL_COPY[lang];
  const wk = WOMEN_KIDS_COPY[lang];
  const t = TITLES[lang];
  const men: RailItem[] = GARMENT_IMAGES.map((src, i) => ({ src, ...c.garments[i] }));
  const women: RailItem[] = WOMEN_CUT.map((src, i) => ({ src, ...wk.women[i] }));
  const kids: RailItem[] = KIDS_CUT.map((src, i) => ({ src, ...wk.kids[i] }));
  return (
    <>
      <RailSection title={t.men} items={men} sizes={SIZES} sub="men" />
      <RailSection title={t.women} items={women} sizes={SIZES} sub="women" />
      <RailSection title={t.kids} items={kids} sizes={wk.kidSizes} sub="kids-clothing" cat="baby" />
    </>
  );
}

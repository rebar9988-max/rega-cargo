import { Link } from "@tanstack/react-router";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Icon } from "./ui";
import { useI18n } from "@/lib/i18n";
import { GARMENT_IMAGES, RAIL_COPY } from "@/lib/garment-rail-data";
import { JOURNEY_COPY } from "@/lib/journey-copy";
import { catalogueCopy } from "@/lib/catalogue-copy";

const SIZES = ["S", "M", "L", "XL"] as const;
const SUBS = ["women", "men", "shoes", "bags"] as const;

/**
 * Diagonal garment rail: the front garment hangs large, the rest recede up a
 * metal rail with depth. Drag/swipe, tap a garment behind, use the buttons or
 * arrow keys. No prices: the panel links to the real fashion catalogue and
 * Bring For Me instead.
 */
export function GarmentRail() {
  const { lang } = useI18n();
  const c = RAIL_COPY[lang];
  const j = JOURNEY_COPY[lang];
  const cc = catalogueCopy(lang);
  const count = GARMENT_IMAGES.length;
  const [active, setActive] = useState(0);
  const [size, setSize] = useState<(typeof SIZES)[number]>("M");
  const [drag, setDrag] = useState(0);
  const start = useRef<{ x: number; t: number } | null>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const [stageW, setStageW] = useState(520);
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setStageW(el.clientWidth));
    ro.observe(el);
    setStageW(el.clientWidth);
    return () => ro.disconnect();
  }, []);
  const moved = useRef(false);

  const go = (next: number) => setActive(Math.max(0, Math.min(count - 1, next)));
  const garment = c.garments[active];
  // Rail geometry from actual hanger-hook positions. Garment box: right:2%,
  // top:2.9rem, width min(50%,13.5rem); hook at its top centre, moved by the
  // same translate the garment gets (scale is about that centre).
  const garmentW = Math.min(stageW * 0.5, 216);
  const hookX0 = stageW * 0.98 - garmentW / 2;
  const hookY0 = 46.4;
  const hookFor = (i: number) => {
    const pos = i - active - drag / 110;
    const depth = pos >= 0 ? Math.min(pos, 4.5) : pos;
    return { x: hookX0 - depth * 29, y: hookY0 - depth * 9, pos };
  };
  const visibleHooks = GARMENT_IMAGES.map((_, i) => hookFor(i)).filter(
    (h) => h.pos >= -0.7 && h.pos <= 7,
  );
  const railStart = visibleHooks[0] ?? hookFor(active);
  const railEnd = visibleHooks[visibleHooks.length - 1] ?? hookFor(active);
  const railDx = railEnd.x - railStart.x;
  const railDy = railEnd.y - railStart.y;
  const railLen = Math.hypot(railDx, railDy) || 1;
  const cap = 10;
  const railX1 = railStart.x - (railDx / railLen) * cap;
  const railY1 = railStart.y - (railDy / railLen) * cap;
  const railX2 = railEnd.x + (railDx / railLen) * cap;
  const railY2 = railEnd.y + (railDy / railLen) * cap;

  return (
    <section className="rl-ref-section rl-rail" aria-labelledby="rl-ref-fashion">
      <div className="rl-ref-head">
        <h2 id="rl-ref-fashion">{c.title}</h2>
        <span className="rl-rail-counter" dir="ltr">
          {active + 1} / {count}
        </span>
      </div>
      <div className="rl-rail-layout">
        <div
          ref={stageRef}
          className="rl-rail-stage"
          dir="ltr"
          role="group"
          aria-roledescription="carousel"
          aria-label={c.title}
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === "ArrowRight") go(active + 1);
            else if (e.key === "ArrowLeft") go(active - 1);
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
            const dt = Math.max(1, Date.now() - start.current.t);
            const velocity = dx / dt;
            start.current = null;
            setDrag(0);
            if (dx < -36 || velocity < -0.4) go(active + 1);
            else if (dx > 36 || velocity > 0.4) go(active - 1);
          }}
          onPointerCancel={() => {
            start.current = null;
            setDrag(0);
          }}
        >
          <svg className="rl-rail-svg" aria-hidden="true" width="100%" height="100%">
            <line x1={railX1} y1={railY1} x2={railX2} y2={railY2} stroke="#8a8a8a" strokeWidth="4" strokeLinecap="round" />
            <line x1={railX1} y1={railY1 - 1} x2={railX2} y2={railY2 - 1} stroke="#d4d4d4" strokeWidth="1.5" strokeLinecap="round" />
            <circle cx={railX1} cy={railY1} r="4" fill="#737373" />
            <circle cx={railX2} cy={railY2} r="4" fill="#737373" />
          </svg>
          {GARMENT_IMAGES.map((src, i) => {
            const pos = i - active - drag / 110;
            const behind = pos >= 0;
            const scale = behind ? Math.max(0.66, 1 - pos * 0.05) : Math.max(0.9, 1 + pos * 0.04);
            // Cap the receding rise/shift so hangers are never clipped by the
            // stage top/left edges (polish 6: decapitated garments).
            const depth = behind ? Math.min(pos, 4.5) : pos;
            const opacity = behind ? 1 : Math.max(0, 1 + pos * 1.4);
            return (
              <button
                key={c.garments[i].name}
                type="button"
                className="rl-rail-garment"
                data-front={i === active || undefined}
                aria-label={c.garments[i].name}
                aria-current={i === active || undefined}
                tabIndex={i === active ? -1 : 0}
                style={{
                  transform: `translate(${-depth * 29}px, ${-depth * 9}px) scale(${scale})`,
                  opacity,
                  zIndex: 20 - Math.round(Math.abs(pos) * 2) - (behind ? 0 : 5),
                  pointerEvents: opacity < 0.1 ? "none" : undefined,
                }}
                onPointerDown={(e) => e.currentTarget.setPointerCapture?.(e.pointerId)}
                onDragStart={(e) => e.preventDefault()}
                onClick={() => {
                  if (!moved.current) go(i);
                }}
              >
                <span className="rl-rail-hook" aria-hidden="true" />
                <img src={src} alt="" loading="lazy" decoding="async" draggable={false} />
              </button>
            );
          })}
          <span className="rl-rail-floor" aria-hidden="true" />
        </div>
        <div className="rl-rail-panel">
          <h3 dir="auto">{garment.name}</h3>
          <dl className="rl-rail-rows">
            <div>
              <dt>{c.fabric}</dt>
              <dd dir="auto">{garment.fabric}</dd>
            </div>
            <div>
              <dt>{c.colour}</dt>
              <dd dir="auto">{garment.colour}</dd>
            </div>
          </dl>
          <div className="rl-rail-sizes" role="group" aria-label={c.sizes}>
            <span>{c.sizes}</span>
            {SIZES.map((s) => (
              <button
                key={s}
                type="button"
                dir="ltr"
                aria-pressed={size === s}
                data-active={size === s || undefined}
                onClick={() => setSize(s)}
              >
                {s}
              </button>
            ))}
          </div>
          <div className="rl-rail-actions">
            <Link
              to="/stores/request"
              search={{ intent: "buy", store: undefined, item: undefined }}
              className="rl-ref-btn"
              data-variant="primary"
            >
              <span dir="auto">{j.bring}</span>
              <Icon as={ArrowRight} />
            </Link>
            <Link to="/stores" search={{ cat: "fashion" }} className="rl-ref-btn" data-variant="light">
              <span dir="auto">{c.detail}</span>
            </Link>
          </div>
          <div className="rl-rail-controls">
            <button type="button" aria-label={c.prev} disabled={active === 0} onClick={() => go(active - 1)}>
              <Icon as={ChevronRight} />
            </button>
            <span dir="auto">{c.hint}</span>
            <button
              type="button"
              aria-label={c.next}
              disabled={active === count - 1}
              onClick={() => go(active + 1)}
            >
              <Icon as={ChevronLeft} />
            </button>
          </div>
        </div>
      </div>
      <ul className="rl-rail-chips">
        {SUBS.map((sub) => (
          <li key={sub}>
            <Link to="/stores" search={{ cat: "fashion", sub }} dir="auto">
              {cc.subs.fashion[sub]}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

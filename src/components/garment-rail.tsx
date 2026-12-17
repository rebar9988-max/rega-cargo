import { Link } from "@tanstack/react-router";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { useRef, useState } from "react";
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
  const moved = useRef(false);

  const go = (next: number) => setActive(Math.max(0, Math.min(count - 1, next)));
  const garment = c.garments[active];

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
          <span className="rl-rail-bar" aria-hidden="true" />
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

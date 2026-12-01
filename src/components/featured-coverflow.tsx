import { Children, useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

/**
 * Homepage Coverflow — works with the existing catalogue cards, URLs and verified prices.
 * This is a progressive enhancement: the first item is visible on the server and motion is
 * optional. No external carousel bundle, image service or fabricated product data.
 */
export function FeaturedCoverflow({
  children,
  label,
}: {
  children: ReactNode;
  label: string;
}) {
  const slides = Children.toArray(children);
  const count = slides.length;
  const [active, setActive] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);
  const paused = useRef(false);
  const interactionUntil = useRef(0);
  const start = useRef<{ x: number; y: number } | null>(null);
  const ignoreClick = useRef(false);

  const move = useCallback(
    (direction: number) => {
      if (count < 2) return;
      interactionUntil.current = Date.now() + 7000;
      setActive((current) => (current + direction + count) % count);
    },
    [count],
  );

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (count < 2 || reducedMotion) return;
    const interval = window.setInterval(() => {
      if (!paused.current && !document.hidden && Date.now() > interactionUntil.current) {
        setActive((current) => (current + 1) % count);
      }
    }, 4200);
    return () => window.clearInterval(interval);
  }, [count, reducedMotion]);

  if (!count) return null;
  const selected = active % count;

  return (
    <div
      className="rl-coverflow"
      role="region"
      aria-roledescription="carousel"
      aria-label={label}
      onMouseEnter={() => { paused.current = true; }}
      onMouseLeave={() => { paused.current = false; }}
      onFocusCapture={() => { paused.current = true; }}
      onBlurCapture={() => { paused.current = false; }}
      onKeyDown={(event) => {
        if (event.key === "ArrowRight") {
          event.preventDefault();
          move(1);
        } else if (event.key === "ArrowLeft") {
          event.preventDefault();
          move(-1);
        }
      }}
    >
      <ul
        className="rl-coverflow-track"
        aria-live="off"
        onPointerDown={(event) => {
          if (event.pointerType === "mouse" && event.button !== 0) return;
          start.current = { x: event.clientX, y: event.clientY };
        }}
        onPointerUp={(event) => {
          const from = start.current;
          start.current = null;
          if (!from) return;
          const dx = event.clientX - from.x;
          const dy = event.clientY - from.y;
          if (Math.abs(dx) < 38 || Math.abs(dx) < Math.abs(dy) * 1.2) return;
          ignoreClick.current = true;
          move(dx < 0 ? 1 : -1);
          // The synthetic click immediately follows pointerup; do not block later clicks.
          window.setTimeout(() => { ignoreClick.current = false; }, 0);
        }}
        onPointerCancel={() => { start.current = null; }}
        onClickCapture={(event) => {
          if (ignoreClick.current) {
            event.preventDefault();
            event.stopPropagation();
            ignoreClick.current = false;
          }
        }}
      >
        {slides.map((slide, index) => {
          const forward = (index - selected + count) % count;
          const backward = (selected - index + count) % count;
          const offset = forward === 0 ? 0 : forward <= backward ? forward : -backward;
          const position = offset === 0 ? "center" : offset === -1 ? "left" : offset === 1 ? "right" : "far";
          const far = position === "far";
          return (
            <li
              key={index}
              className="rl-coverflow-slot"
              data-position={position}
              aria-hidden={far || undefined}
              inert={far}
              aria-label={`${index + 1} / ${count}`}
              onClickCapture={(event) => {
                if (position === "center" || ignoreClick.current) return;
                event.preventDefault();
                event.stopPropagation();
                move(offset < 0 ? -1 : 1);
              }}
            >
              {slide}
            </li>
          );
        })}
      </ul>
      {count > 1 ? (
        <div className="rl-coverflow-controls" aria-label={label}>
          <button type="button" className="rl-coverflow-arrow" aria-label="Previous product" onClick={() => move(-1)}>
            <ChevronLeft aria-hidden="true" size={20} />
          </button>
          <div className="rl-coverflow-dots" aria-label={label}>
            {slides.map((_, index) => (
              <button
                key={index}
                type="button"
                className="rl-coverflow-dot"
                aria-label={`Product ${index + 1} of ${count}`}
                aria-current={index === selected ? "true" : undefined}
                onClick={() => {
                  interactionUntil.current = Date.now() + 7000;
                  setActive(index);
                }}
              />
            ))}
          </div>
          <button type="button" className="rl-coverflow-arrow" aria-label="Next product" onClick={() => move(1)}>
            <ChevronRight aria-hidden="true" size={20} />
          </button>
        </div>
      ) : null}
    </div>
  );
}

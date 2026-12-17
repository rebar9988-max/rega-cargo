import { Link } from "@tanstack/react-router";
import { cloneElement, useCallback, useEffect, useRef, useState, type ReactElement, type ReactNode } from "react";
import { GarmentRail } from "./garment-rail";
import { ModelInfoExample } from "./model-info-card";
import { responsiveImage } from "@/lib/images";
import { useI18n } from "@/lib/i18n";
import { refHomeCopy } from "@/lib/ref-home-copy";
import { redesignCopy } from "@/lib/redesign-copy";
import { CATEGORY_TILES } from "@/lib/ref-home-data";
import { DEFAULT_MARKET_SEARCH } from "@/lib/market/search";
import { iqd } from "@/lib/market-copy";
import { testAppHomeCopy } from "@/lib/test-app-home-copy";
import type { DiscoveryData } from "./market-discovery";
import "@/styles/test-app-home.css";

/*
 * Homepage in the owner-approved R&L Test App design (RL_Test_App.html, "view-home"):
 * moving carousel, three steps, fashion rails, category tiles, six store cards and
 * per-brand offer sections. Markup and class names follow the Test App one to one so its
 * stylesheet (src/styles/test-app-home.css) applies unchanged. Only real data is shown:
 * listed marketplace products with their stored prices; no test-sample prices, discounts,
 * ratings, countdowns or auctions.
 */

const BUY = { intent: "buy", store: undefined, item: undefined } as const;

const Chevron = ({ d }: { d: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={d} />
  </svg>
);
const GoArrow = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="m14 6-6 6 6 6" />
  </svg>
);
const VCheck = () => (
  <span className="vcheck" aria-hidden="true">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round">
      <path d="m4.5 12.5 5 5 10-11" />
    </svg>
  </span>
);

function scrollToId(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
}

type SlideDef = { image: string; cta: ReactNode };

/** The Test App's moving carousel: clones at both ends, peeking neighbours, autoplay 4.2 s. */
function Carousel({ slides, label, prev, next, slideN }: { slides: { tag: string; title: string; em: string; body: string; def: SlideDef }[]; label: string; prev: string; next: string; slideN: string }) {
  const len = slides.length;
  const viewRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState(1);
  const [x, setX] = useState<number | null>(null);
  const [instant, setInstant] = useState(false);
  const snapping = useRef(false);
  const paused = useRef(false);
  const swiped = useRef(false);
  const startX = useRef<number | null>(null);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  const idx = (((pos - 1) % len) + len) % len;

  const layout = useCallback(() => {
    const view = viewRef.current;
    const first = trackRef.current?.children[1] as HTMLElement | undefined;
    if (!view || !first) return;
    const w = first.offsetWidth;
    setX((view.clientWidth - w) / 2 - pos * (w + 10));
  }, [pos]);

  useEffect(() => {
    layout();
    window.addEventListener("resize", layout);
    return () => window.removeEventListener("resize", layout);
  }, [layout]);

  const reduce = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const step = useCallback(
    (dir: number) => {
      if (snapping.current) return;
      setPos((p) => {
        const np = p + dir;
        if (np === 0 || np === len + 1) {
          snapping.current = true;
          const target = np === 0 ? len : 1;
          setTimeout(() => {
            setInstant(true);
            setPos(target);
            requestAnimationFrame(() =>
              requestAnimationFrame(() => {
                setInstant(false);
                snapping.current = false;
              }),
            );
          }, reduce() ? 0 : 680);
        }
        return np;
      });
    },
    [len],
  );

  const restart = useCallback(() => {
    if (timer.current) clearInterval(timer.current);
    if (reduce()) return;
    timer.current = setInterval(() => {
      if (paused.current || document.hidden || !viewRef.current?.offsetParent) return;
      step(1);
    }, 4200);
  }, [step]);

  useEffect(() => {
    restart();
    return () => {
      if (timer.current) clearInterval(timer.current);
    };
  }, [restart]);

  const go = (i: number) => {
    setPos(i + 1);
    restart();
  };

  const all = [
    { s: slides[len - 1], i: len - 1, clone: true },
    ...slides.map((s, i) => ({ s, i, clone: false })),
    { s: slides[0], i: 0, clone: true },
  ];

  return (
    <div className="carousel" aria-roledescription="carousel" aria-label={label}>
      <div
        className="car-view"
        ref={viewRef}
        dir="ltr"
        tabIndex={0}
        onPointerDown={(e) => {
          startX.current = e.clientX;
          paused.current = true;
        }}
        onPointerUp={(e) => {
          paused.current = false;
          if (startX.current === null) return;
          const dx = e.clientX - startX.current;
          startX.current = null;
          if (Math.abs(dx) > 42) {
            swiped.current = true;
            step(dx < 0 ? 1 : -1);
            restart();
            setTimeout(() => (swiped.current = false), 80);
          }
        }}
        onPointerCancel={() => {
          startX.current = null;
          paused.current = false;
        }}
        onMouseEnter={() => (paused.current = true)}
        onMouseLeave={() => (paused.current = false)}
        onFocus={() => (paused.current = true)}
        onBlur={() => (paused.current = false)}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") {
            step(1);
            restart();
          } else if (e.key === "ArrowRight") {
            step(-1);
            restart();
          }
        }}
      >
        <div
          className="car-track"
          ref={trackRef}
          style={{ transform: x == null ? undefined : `translateX(${x}px)`, transition: instant ? "none" : undefined }}
        >
          {all.map(({ s, i, clone }, k) => {
            const on = k === pos;
            const cls = ["slide", clone ? "clone" : "", on ? "on" : "", k < pos ? "before" : "", k > pos ? "after" : ""].filter(Boolean).join(" ");
            const Heading = i === 0 && !clone ? "h1" : "h2";
            return (
              <article
                key={k}
                className={cls}
                aria-hidden={clone || undefined}
                onClickCapture={(e) => {
                  if (swiped.current) {
                    e.preventDefault();
                    e.stopPropagation();
                    return;
                  }
                  if (!on) {
                    e.preventDefault();
                    e.stopPropagation();
                    if (clone) step(k === 0 ? -1 : 1);
                    else go(i);
                    restart();
                  }
                }}
              >
                <img src={s.def.image} alt="" loading={k === 1 ? "eager" : "lazy"} decoding="async" fetchPriority={k === 1 ? "high" : undefined} draggable={false} />
                <span className="slide-tag" dir="auto">{s.tag}</span>
                <div className="slide-panel" inert={!on || undefined} aria-hidden={!on || undefined} dir="rtl">
                  <Heading dir="auto">
                    {s.title} <em>{s.em}</em>
                  </Heading>
                  <p dir="auto">{s.body}</p>
                  {s.def.cta}
                </div>
              </article>
            );
          })}
        </div>
      </div>
      <button type="button" className="car-btn prev" aria-label={prev} onClick={() => { step(-1); restart(); }}>
        <Chevron d="m9 5 7 7-7 7" />
      </button>
      <button type="button" className="car-btn next" aria-label={next} onClick={() => { step(1); restart(); }}>
        <Chevron d="m15 5-7 7 7 7" />
      </button>
      <div className="car-dots">
        {slides.map((_, i) => (
          <button key={i} type="button" className={i === idx ? "on" : undefined} aria-label={`${slideN} ${i + 1}`} onClick={() => go(i)} />
        ))}
      </div>
    </div>
  );
}

const BRAND_BANNERS: Record<string, string> = {
  Apple: "/ta/cat-electronics.webp",
  Sony: "/ta/cat-audio.webp",
  Nike: "/ta/cat-shoes.webp",
  Dior: "/ta/cat-perfume.webp",
  "R&L": "/ta/banner-rl.webp",
};

export function RefHome({ market }: { market: DiscoveryData | null }) {
  const { lang } = useI18n();
  const t = testAppHomeCopy(lang);
  const c = refHomeCopy(lang);
  const rc = redesignCopy(lang);
  // Only real, stored marketplace products: no example products, no invented prices.
  const allItems = market && !("error" in market) ? market.items : [];
  const byBrand = [...new Set(allItems.map((i) => i.brand).filter(Boolean))].map((brand) => ({
    brand,
    items: allItems.filter((i) => i.brand === brand),
  }));
  const ctaCls = "btn btn-red";
  const slides = [
    { ...t.slides[0], def: { image: "/ta/slide-cargo.webp", cta: <Link to="/stores/request" search={BUY} className={ctaCls}>{t.slides[0].cta}</Link> } },
    { ...t.slides[1], def: { image: "/ta/slide-audio.webp", cta: <Link to="/market" search={DEFAULT_MARKET_SEARCH} className={ctaCls}>{t.slides[1].cta}</Link> } },
    { ...t.slides[2], def: { image: "/ta/slide-compare.webp", cta: <Link to="/market" search={DEFAULT_MARKET_SEARCH} className={ctaCls}>{t.slides[2].cta}</Link> } },
    { ...t.slides[3], def: { image: "/ta/slide-track.webp", cta: <Link to="/track" search={{ id: "" }} className={ctaCls}>{t.slides[3].cta}</Link> } },
    { ...t.slides[4], def: { image: "/ta/slide-shoes.webp", cta: <Link to="/stores" search={{ cat: "fashion", sub: "shoes" }} className={ctaCls}>{t.slides[4].cta}</Link> } },
    { ...t.slides[5], def: { image: "/ta/slide-fashion.webp", cta: <button type="button" className={ctaCls} onClick={() => scrollToId("fashionSec")}>{t.slides[5].cta}</button> } },
  ];
  const catImage: Record<string, string> = {
    phone: "/ta/cat-electronics.webp",
    laptop: "/ta/cat-computers.webp",
    audio: "/ta/cat-audio.webp",
    gaming: "/ta/cat-gaming.webp",
  };
  // The fashion tile is left out exactly as in the Test App: the three fashion rails above
  // already are that category.
  const tiles = [
    ...CATEGORY_TILES.filter((tile) => tile.key !== "fashion").map((tile) => ({
      key: tile.key,
      name: c.cats[tile.key],
      image: catImage[tile.key] ?? tile.image,
      search: tile.cat ? { cat: tile.cat, sub: tile.sub } : {},
    })),
    { key: "shoes", name: t.catShoes, image: "/ta/cat-shoes.webp", search: { cat: "fashion", sub: "shoes" } },
    { key: "beauty", name: t.catBeauty, image: "/ta/cat-perfume.webp", search: { cat: "beauty" } },
  ];
  const stores = [
    { name: "Amazon", logo: "/ta/logo-amazon.webp", desc: t.storeDesc.amazon, link: <Link to="/stores/request" search={{ ...BUY, store: "amazon-de" }} /> },
    { name: "Idealo", logo: "/ta/logo-idealo.webp", desc: t.storeDesc.idealo, link: <Link to="/stores/request" search={{ ...BUY, store: "idealo" }} /> },
    { name: "eBay", logo: "/ta/logo-ebay.webp", desc: t.storeDesc.ebay, link: <Link to="/stores/request" search={{ ...BUY, store: "ebay-de" }} /> },
    { name: "DHL", logo: "/ta/logo-dhl.webp", desc: t.storeDesc.dhl, link: <Link to="/track" search={{ id: "" }} /> },
    { name: "Zalando", logo: "/ta/logo-zalando.webp", desc: t.storeDesc.zalando, link: <Link to="/stores/request" search={{ ...BUY, store: "zalando" }} /> },
    { name: "R&L", logo: "/ta/logo-rl.webp", desc: t.storeDesc.rl, rl: true, link: <Link to="/quote" search={{ from: undefined, to: undefined, kg: undefined }} /> },
  ] as { name: string; logo: string; desc: string; rl?: boolean; link: ReactElement<{ className?: string; children?: ReactNode }> }[];

  return (
    <div className="ta-home" data-layout-exempt>
      <div className="wrap">
        <Carousel slides={slides} label={t.carousel} prev={t.prev} next={t.next} slideN={t.slideN} />

        <div className="sec">
          <div className="steps" aria-label={t.stepsLabel}>
            {t.steps.map(([title, sub], i) => (
              <div key={title} className="step">
                <b>{i + 1}</b>
                <div>
                  <strong dir="auto">{title}</strong>
                  <span dir="auto">{sub}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="sec" id="fashionSec">
          <div className="sec-head">
            <div>
              <h2 dir="auto">{t.fashionTitle}</h2>
              <p dir="auto">{t.fashionSub}</p>
            </div>
          </div>
        </div>
      </div>

      <GarmentRail />

      <div className="wrap">
        <ModelInfoExample />
        <div className="sec">
          <div className="sec-head cat-head">
            <div>
              <h2 dir="auto">{t.catsTitle}</h2>
              <p dir="auto">{t.catsSub}</p>
            </div>
            <Link to="/stores" className="btn btn-line" style={{ padding: "10px 20px", fontSize: "13.5px" }}>
              {t.catsAll}
            </Link>
          </div>
          <div className="cattiles">
            {tiles.map((tile) => (
              <Link key={tile.key} to="/stores" search={tile.search} className="cattile">
                <span className="ct-ph">
                  <img src={tile.image} alt="" loading="lazy" decoding="async" />
                  <span className="ct-go" aria-hidden="true">
                    <svg className="arr" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
                      <path d="m14 6-6 6 6 6" />
                    </svg>
                  </span>
                </span>
                <span className="ct-name" dir="auto">{tile.name}</span>
              </Link>
            ))}
          </div>
        </div>

        <div className="sec">
          <div className="sec-head">
            <div>
              <h2 dir="auto">{t.storesTitle}</h2>
              <p dir="auto">{t.storesSub}</p>
            </div>
          </div>
          <div className="stores">
            {stores.map((s) => {
              const body = (
                <>
                  <span className={s.rl ? "slogo rl" : "slogo"}>
                    <img src={s.logo} alt={s.name} loading="lazy" decoding="async" />
                  </span>
                  <b dir="ltr">{s.name}</b>
                  <span dir="auto">{s.desc}</span>
                  <span className="go">
                    {t.open} <GoArrow />
                  </span>
                </>
              );
              // Each card is the store's real destination in R&L (request form, tracking or quote).
              return cloneElement(s.link, { key: s.name, className: "store", children: body });
            })}
          </div>
          <p className="ta-note" dir="auto">{rc.noPartner}</p>
        </div>

        <div className="sec" id="dealsSec">
          <div className="sec-head">
            <div>
              <h2 dir="auto">{t.dealsTitle}</h2>
              <p dir="auto">{t.dealsSub}</p>
            </div>
          </div>
          <div id="brandSections">
            {byBrand.length ? (
              byBrand.map(({ brand, items }) => (
                <section key={brand} className="brand-sec" aria-label={brand}>
                  <div className="brand-head">
                    <span className="bname" dir="ltr">{brand}</span>
                    <VCheck />
                    <span className="bcount">
                      <bdi dir="ltr">{items.length}</bdi> {t.items}
                    </span>
                  </div>
                  {BRAND_BANNERS[brand] || items[0]?.image ? (
                    <div className="brand-banner">
                      <img src={BRAND_BANNERS[brand] ?? items[0].image ?? ""} alt="" loading="lazy" decoding="async" />
                    </div>
                  ) : null}
                  <div className="grid">
                    {items.map((item) => {
                      const name = lang === "ckb" ? item.nameKu : item.nameEn;
                      return (
                        <article key={item.slug} className="card">
                          <Link to="/market/$slug" params={{ slug: item.slug }} className="ph" aria-label={name}>
                            {item.image ? <img {...responsiveImage(item.image, "(min-width: 1024px) 220px, 45vw")} alt="" loading="lazy" decoding="async" /> : null}
                          </Link>
                          <div className="bd">
                            <h3 dir="auto">{name}</h3>
                            <div className="price">
                              {item.lowest == null ? <b>—</b> : <b><bdi dir="ltr">{iqd(item.lowest)}</bdi></b>}
                            </div>
                            <div className="acts">
                              <Link to="/market/$slug" params={{ slug: item.slug }} className="add">
                                {t.details}
                              </Link>
                            </div>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                </section>
              ))
            ) : (
              <div className="empty" role="status" dir="auto">
                {t.dealsEmpty}
                <div className="ta-empty-acts">
                  <Link to="/stores/request" search={BUY} className="btn btn-red">
                    {t.slides[0].cta}
                  </Link>
                </div>
              </div>
            )}
          </div>
          <Link to="/market" search={DEFAULT_MARKET_SEARCH} className="btn btn-glass" style={{ width: "100%", justifyContent: "center", marginTop: 6, padding: 15 }}>
            {t.dealsAll}
          </Link>
        </div>
      </div>
    </div>
  );
}

import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  Calculator,
  Check,
  Heart,
  PackageSearch,
  ShoppingBag,
  ShoppingCart,
} from "lucide-react";
import type { ReactNode } from "react";
import { HeroSilk } from "./hero-silk";
import { FeaturedCoverflow } from "./featured-coverflow";
import { Icon } from "./ui";
import { responsiveImage } from "@/lib/images";
import { useI18n } from "@/lib/i18n";
import { refHomeCopy } from "@/lib/ref-home-copy";
import { redesignCopy } from "@/lib/redesign-copy";
import { CATEGORY_TILES } from "@/lib/ref-home-data";
import { BRANDS } from "@/lib/catalog";
import { DEFAULT_MARKET_SEARCH } from "@/lib/market/search";
import { JOURNEY_COPY } from "@/lib/journey-copy";
import { catalogueCopy } from "@/lib/catalogue-copy";
import { iqd, marketCopy } from "@/lib/market-copy";
import type { DiscoveryData } from "./market-discovery";

function SectionHead({ id, title, action }: { id: string; title: string; action: ReactNode }) {
  return (
    <div className="rl-ref-head">
      <h2 id={id}>{title}</h2>
      {action}
    </div>
  );
}

export function RefHome({ market }: { market: DiscoveryData | null }) {
  const { lang } = useI18n();
  const j = JOURNEY_COPY[lang];
  const m = marketCopy(lang);
  const c = refHomeCopy(lang);
  const rc = redesignCopy(lang);
  const cc = catalogueCopy(lang);
  // Only real, stored marketplace products are featured. No example products, no invented
  // prices or stock: an empty marketplace shows an honest request card instead.
  const listed = market && !("error" in market) ? market.items.slice(0, 4) : [];
  const allItems = market && !("error" in market) ? market.items : [];
  const byBrand = [...new Set(allItems.map((i) => i.brand).filter(Boolean))].map((brand) => ({ brand, items: allItems.filter((i) => i.brand === brand) }));
  return (
    <div className="rl-ref" data-layout-exempt>
      <section className="rl-ref-hero" aria-labelledby="rl-ref-title">
        <div className="rl-ref-hero-copy" dir="ltr">
          <p className="rl-ref-eyebrow" dir="auto">
            {c.eyebrow}
          </p>
          <h1 id="rl-ref-title" dir="auto">
            <span className="rl-ref-title-1">{c.titleLines[0]}</span>{" "}
            <span className="rl-ref-title-2">{c.titleLines[1]}</span>
          </h1>
          <p className="rl-ref-lede" lang={lang === "ckb" ? "en" : undefined} dir="auto">
            {c.lede}
          </p>
          <div className="rl-ref-actions">
            <Link
              to="/stores/request"
              search={{ intent: "buy", store: undefined, item: undefined }}
              className="rl-ref-btn"
              data-variant="primary"
            >
              <span dir="auto">{c.shop}</span>
              <Icon as={ArrowRight} />
            </Link>
            <Link
              to="/quote"
              search={{ from: undefined, to: undefined, kg: undefined }}
              className="rl-ref-btn"
              data-variant="light"
            >
              <span dir="auto">{c.quoteCta}</span>
              <Icon as={Calculator} />
            </Link>
            <Link to="/track" search={{ id: "" }} className="rl-ref-btn" data-variant="light">
              <span dir="auto">{c.trackCta}</span>
              <Icon as={PackageSearch} />
            </Link>
          </div>
          <ul className="rl-ref-trust">
            {c.trust.map((item) => (
              <li key={item}>
                <Icon as={Check} />
                <span dir="auto">{item}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="rl-ref-hero-art" aria-hidden="true">
          <HeroSilk />
        </div>
      </section>

      <section className="rl-ref-section" aria-labelledby="rl-ref-cats">
        <SectionHead
          id="rl-ref-cats"
          title={c.categoriesTitle}
          action={
            <Link to="/stores" className="rl-ref-link">
              {c.categoriesAll}
              <Icon as={ArrowRight} directional />
            </Link>
          }
        />
        <ul className="rl-ref-cats">
          {CATEGORY_TILES.map((tile) => (
            <li key={tile.key}>
              <Link
                to="/stores"
                search={tile.cat ? { cat: tile.cat, sub: tile.sub } : {}}
                className="rl-ref-cat"
              >
                <img
                  src={tile.image}
                  alt=""
                  width={108}
                  height={114}
                  loading="lazy"
                  decoding="async"
                />
                <span dir="auto">{c.cats[tile.key]}</span>
              </Link>
            </li>
          ))}
          <li>
            <Link to="/stores" className="rl-ref-cat rl-ref-cat-more">
              <img src="/home/hero-art.webp" alt="" width={108} height={114} loading="lazy" decoding="async" />
              <span dir="auto">{c.cats.more}</span>
            </Link>
          </li>
        </ul>
      </section>


      <section className="rl-ref-section" aria-labelledby="rl-ref-carousel">
        <SectionHead id="rl-ref-carousel" title={c.categoriesTitle} action={<Link to="/stores" className="rl-ref-link">{c.categoriesAll}<Icon as={ArrowRight} directional /></Link>} />
        <FeaturedCoverflow label={c.categoriesTitle}>
          {CATEGORY_TILES.slice(0, 6).map((tile) => (
            <Link key={tile.key} to="/stores" search={tile.cat ? { cat: tile.cat, sub: tile.sub } : {}} className="rl-ref-carousel-card">
              <img src={tile.image} alt="" loading="lazy" decoding="async" />
              <span dir="auto">{c.cats[tile.key]}</span>
            </Link>
          ))}
        </FeaturedCoverflow>
      </section>

      <section className="rl-ref-section" aria-labelledby="rl-ref-featured">
        <SectionHead
          id="rl-ref-featured"
          title={c.featuredTitle}
          action={
            <Link to="/stores" className="rl-ref-link">
              {c.featuredAll}
              <Icon as={ArrowRight} directional />
            </Link>
          }
        />
        {listed.length ? (
        <FeaturedCoverflow label={c.featuredTitle}>
          {listed.map((item) => (
                <div key={item.slug} className="rl-ref-product" data-product={item.slug}>
                  <Link
                    to="/market/$slug"
                    params={{ slug: item.slug }}
                    className="rl-ref-product-image"
                  >
                    {item.image ? (
                      <img
                        {...responsiveImage(item.image, "(min-width: 1024px) 200px, 45vw")}
                        alt=""
                        width={640}
                        height={640}
                        loading="lazy"
                        decoding="async"
                      />
                    ) : null}
                  </Link>
                  <div className="rl-ref-product-row">
                    <div className="rl-ref-product-text">
                      <h3 dir="auto">{lang === "ckb" ? item.nameKu : item.nameEn}</h3>
                      <p className="rl-ref-price">
                        {item.lowest == null ? "—" : <bdi dir="ltr">{iqd(item.lowest)}</bdi>}
                      </p>
                      <p className="rl-ref-muted" dir="auto">
                        <bdi dir="ltr">{item.brand}</bdi> · <bdi dir="ltr">{item.offerCount}</bdi>{" "}
                        {m.offers}
                      </p>
                    </div>
                    <Link
                      to="/market/$slug"
                      params={{ slug: item.slug }}
                      className="rl-ref-cart"
                      aria-label={`${j.shop}: ${lang === "ckb" ? item.nameKu : item.nameEn}`}
                    >
                      <Icon as={ShoppingCart} />
                    </Link>
                  </div>
                </div>
              ))}
        </FeaturedCoverflow>
        ) : (
          <div className="rl-empty-state" role="status">
            <h3 dir="auto">{c.featuredEmptyTitle}</h3>
            <p dir="auto">{c.featuredEmptyBody}</p>
            <ol className="rl-empty-steps">
              {c.trust.map((item, i) => (
                <li key={item}>
                  <span aria-hidden="true">{i + 1}</span>
                  <span dir="auto">{item}</span>
                </li>
              ))}
            </ol>
            <div className="rl-empty-actions">
              <Link
                to="/stores/request"
                search={{ intent: "buy", store: undefined, item: undefined }}
                className="rl-ref-btn"
                data-variant="primary"
              >
                <span dir="auto">{j.bring}</span>
                <Icon as={ArrowRight} />
              </Link>
              <Link to="/stores" className="rl-ref-btn" data-variant="light">
                <span dir="auto">{j.stores}</span>
                <Icon as={ArrowRight} directional />
              </Link>
            </div>
          </div>
        )}
      </section>

      <section className="rl-ref-section" aria-labelledby="rl-ref-brands">
        <SectionHead id="rl-ref-brands" title={c.brandsTitle} action={<Link to="/stores" className="rl-ref-link">{c.featuredAll}<Icon as={ArrowRight} directional /></Link>} />
        <ul className="rl-ref-brand-rail">
          {BRANDS.slice(0, 10).map((b) => (
            <li key={b.name}>
              <Link to="/stores" search={{ cat: b.category }} className="rl-ref-brand-card">
                <img src={b.logo} alt={b.name} loading="lazy" decoding="async" />
                <span dir="ltr">{b.name}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {byBrand.map(({ brand, items }) => (
        <section key={brand} className="rl-ref-section" aria-label={brand}>
          <SectionHead id={`rl-ref-brand-${brand}`} title={brand} action={<Link to="/market" search={{ ...DEFAULT_MARKET_SEARCH, brand }} className="rl-ref-link">{c.featuredAll}<Icon as={ArrowRight} directional /></Link>} />
          <ul className="rl-ref-brand-grid">
            {items.map((item) => (
              <li key={item.slug} className="rl-ref-product">
                <Link to="/market/$slug" params={{ slug: item.slug }} className="rl-ref-product-image">
                  {item.image ? <img {...responsiveImage(item.image, "(min-width: 1024px) 200px, 45vw")} alt="" width={640} height={640} loading="lazy" decoding="async" /> : null}
                </Link>
                <div className="rl-ref-product-row"><div className="rl-ref-product-text">
                  <h3 dir="auto">{lang === "ckb" ? item.nameKu : item.nameEn}</h3>
                  <p className="rl-ref-price">{item.lowest == null ? "—" : <bdi dir="ltr">{iqd(item.lowest)}</bdi>}</p>
                </div></div>
              </li>
            ))}
          </ul>
        </section>
      ))}

      <section className="rl-ref-section" aria-labelledby="rl-ref-fashion">
        <SectionHead id="rl-ref-fashion" title={c.fashionTitle} action={<Link to="/stores" search={{ cat: "fashion" }} className="rl-ref-link">{c.categoriesAll}<Icon as={ArrowRight} directional /></Link>} />
        <div className="rl-ref-fashion-rail">
          {([
            { sub: "women", image: "/bazaar/dress-640.webp" },
            { sub: "men", image: "/home/banner-bring.webp" },
            { sub: "shoes", image: "/bazaar/sneakers-640.webp" },
            { sub: "bags", image: "/home/cat-fashion.webp" },
          ] as const).map(({ sub, image }) => (
            <Link key={sub} to="/stores" search={{ cat: "fashion", sub }} className="rl-ref-fashion-card">
              <img src={image} alt="" loading="lazy" decoding="async" />
              <span dir="auto">{cc.subs.fashion[sub]}</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="rl-ref-section" aria-labelledby="rl-ref-how">
        <SectionHead id="rl-ref-how" title={c.howTitle} action={<Link to="/quote" search={{ from: undefined, to: undefined, kg: undefined }} className="rl-ref-link">{c.quoteCta}<Icon as={ArrowRight} directional /></Link>} />
        <ol className="rl-ref-how">
          {c.benefits.slice(0, 3).map((b, i) => (
            <li key={b.title}><b aria-hidden="true">{i + 1}</b><span><strong dir="auto">{b.title}</strong><br /><small dir="auto">{b.body}</small></span></li>
          ))}
        </ol>
      </section>

      <section className="rl-ref-banners" aria-label={`${c.bringTitle} · ${c.careTitle}`}>
        <article className="rl-ref-banner rl-ref-banner-bring" dir="ltr">
          <div className="rl-ref-banner-text">
            <h2 dir="auto">{c.bringTitle}</h2>
            <p dir="auto">{c.bringBody}</p>
            <Link
              to="/stores/request"
              search={{ store: undefined, item: undefined, intent: "buy" }}
              className="rl-ref-btn rl-ref-btn-sm"
              data-variant="light"
            >
              <span dir="auto">{c.bringCta}</span>
              <Icon as={ArrowRight} />
            </Link>
          </div>
          <img
            src="/home/banner-bring.webp"
            alt=""
            width={212}
            height={221}
            loading="lazy"
            decoding="async"
            aria-hidden="true"
          />
        </article>
        <article className="rl-ref-banner rl-ref-banner-care" dir="ltr">
          <div className="rl-ref-banner-text">
            <p className="rl-ref-care-mark">
              <img
                src="/rl-mark-168.webp"
                alt="R&L"
                width={32}
                height={32}
                loading="lazy"
                decoding="async"
              />
              <span dir="ltr">R&amp;L</span>
              <span className="rl-ref-soon">{c.careSoon}</span>
            </p>
            <h2 dir="auto">{c.careTitle}</h2>
            <p dir="auto">{c.careBody}</p>
            <Link to="/track" search={{ id: "" }} className="rl-ref-btn rl-ref-btn-sm" data-variant="primary">
              <span dir="auto">{c.careCta}</span>
              <Icon as={ArrowRight} />
            </Link>
          </div>
          <img
            src="/home/banner-care.webp"
            alt=""
            width={270}
            height={221}
            loading="lazy"
            decoding="async"
            aria-hidden="true"
          />
        </article>
      </section>

      <section className="rl-ref-section rl-ref-benefits-wrap" aria-label={c.benefits[0].title}>
        <ul className="rl-ref-benefits">
          <li>
            <Link to="/quote" search={{ from: undefined, to: undefined, kg: undefined }}>
              <Icon as={Calculator} />
              <span>
                <b dir="auto">{c.benefits[0].title}</b>
                <small dir="auto">{c.benefits[0].body}</small>
              </span>
            </Link>
          </li>
          <li>
            <Link to="/track" search={{ id: "" }}>
              <Icon as={PackageSearch} />
              <span>
                <b dir="auto">{c.benefits[1].title}</b>
                <small dir="auto">{c.benefits[1].body}</small>
              </span>
            </Link>
          </li>
          <li>
            <Link
              to="/stores/request"
              search={{ store: undefined, item: undefined, intent: "buy" }}
            >
              <Icon as={ShoppingBag} />
              <span>
                <b dir="auto">{c.benefits[2].title}</b>
                <small dir="auto">{c.benefits[2].body}</small>
              </span>
            </Link>
          </li>
          <li>
            <Link to="/stores" search={{ fav: 1 }}>
              <Icon as={Heart} />
              <span>
                <b dir="auto">{c.benefits[3].title}</b>
                <small dir="auto">{c.benefits[3].body}</small>
              </span>
            </Link>
          </li>
        </ul>
      </section>
      <div className="rl-ref-section">
        <p className="rl-ref-note">
          
          {rc.noPartner}
        </p>
      </div>
    </div>
  );
}

import { Link } from "@tanstack/react-router";
import { responsiveImage } from "@/lib/images";
import { useI18n } from "@/lib/i18n";
import { iqd, marketCopy } from "@/lib/market-copy";
import { formatPrice } from "@/lib/price-finder";
import { priceFinderCopy } from "@/lib/price-finder-copy";

export type ListedProduct = {
  slug: string;
  nameKu: string;
  nameEn: string;
  brand: string;
  image: string | null;
  lowest: number | null;
  offerCount: number;
  merchant?: string;
  currency?: string;
  priceValue?: number | null;
  shippingValue?: number | null;
  variant?: string;
  priceCheckedAt?: string | null;
};

/** Shared card: only stored products and verified offer values are rendered. */
export function MarketProductCard({ item }: { item: ListedProduct }) {
  const { lang } = useI18n();
  const t = marketCopy(lang);
  const pf = priceFinderCopy(lang);
  return (
    <li className="rl-compare-product overflow-hidden rounded-2xl border border-line bg-surface">
      <Link to="/market/$slug" params={{ slug: item.slug }} className="flex h-full flex-col">
        {item.image ? (
          <img
            {...responsiveImage(item.image, "(min-width: 768px) 270px, 50vw")}
            alt=""
            width={640}
            height={640}
            loading="lazy"
            decoding="async"
            className="aspect-square w-full object-cover"
          />
        ) : (
          <span className="aspect-square bg-paper" />
        )}
        <span className="flex flex-1 flex-col gap-1 p-3">
          <span className="font-semibold">{lang === "ckb" ? item.nameKu : item.nameEn}</span>
          <span className="font-sans text-xs text-muted">
            <bdi dir="ltr">{item.brand}</bdi>
          </span>
          <span className="text-sm text-pine">
            {item.currency && item.currency !== "IQD" && item.priceValue != null ? (
              <bdi dir="ltr">{formatPrice(item.priceValue + (item.shippingValue ?? 0), item.currency)}</bdi>
            ) : item.lowest == null ? (
              pf.noPrice
            ) : (
              <bdi dir="ltr">{iqd(item.lowest)}</bdi>
            )}
          </span>
          {item.merchant ? (
            <span className="text-xs text-muted">
              {pf.merchant}: <bdi dir="ltr">{item.merchant}</bdi>
              {item.variant ? <> · <bdi dir="ltr">{item.variant}</bdi></> : null}
            </span>
          ) : null}
          <span className="text-xs text-muted">
            <bdi dir="ltr">{item.offerCount}</bdi> {t.offers}
          </span>
        </span>
      </Link>
    </li>
  );
}

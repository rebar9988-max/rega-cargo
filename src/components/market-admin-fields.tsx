import { useState } from "react";
import { btnGhost, controlClass, Field } from "./field";
import { platformAdmin } from "@/lib/admin/api";
import { ADMIN_FORM_COPY } from "@/lib/admin/form-copy";
import { CONTACT_EMAIL } from "@/lib/contact";
import { useI18n } from "@/lib/i18n";
import { marketCopy } from "@/lib/market-copy";
import { shrinkPhoto } from "@/lib/market/shrink-photo";

export type Draft = Record<string, unknown>;

/** Start values of a new record. Nothing is published before the owner says so. */
export const NEW_DRAFT: Record<string, Draft> = {
  products: { category_id: "electronics", status: "pending" },
  offers: { shipping_iqd: 0, stock: "in", contact: `mailto:${CONTACT_EMAIL}`, status: "pending" },
};

const slugOf = (name: string) =>
  `${
    name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 48) || "item"
  }-${crypto.randomUUID().slice(0, 8)}`;

/** Labelled phone-friendly fields for products and offers, instead of raw JSON. */
export function MarketAdminFields({
  resource,
  draft,
  creating,
  onChange,
}: {
  resource: "products" | "offers";
  draft: Draft;
  creating: boolean;
  onChange: (next: Draft) => void;
}) {
  const { lang } = useI18n();
  const t = marketCopy(lang);
  const f = ADMIN_FORM_COPY[lang];
  const [failed, setFailed] = useState(false);
  const [products, setProducts] = useState<Draft[]>([]);
  const set = (key: string, value: unknown) => onChange({ ...draft, [key]: value });
  const text = (key: string, label: string, ltr = false, required = true) => (
    <Field label={label}>
      <input
        className={controlClass}
        dir={ltr ? "ltr" : undefined}
        required={required}
        value={String(draft[key] ?? "")}
        onChange={(event) =>
          key === "name_en" && creating
            ? onChange({ ...draft, name_en: event.target.value, slug: slugOf(event.target.value) })
            : set(key, event.target.value)
        }
      />
    </Field>
  );
  const money = (key: string, label: string) => (
    <Field label={label}>
      <input
        className={controlClass}
        dir="ltr"
        inputMode="numeric"
        required
        value={String(draft[key] ?? "")}
        onChange={(event) => {
          const digits = event.target.value.replace(/\D/g, "").slice(0, 9);
          set(key, digits === "" ? "" : Number(digits));
        }}
      />
    </Field>
  );
  const select = (key: string, label: string, options: [string, string][]) => (
    <Field label={label}>
      <select
        className={controlClass}
        value={String(draft[key] ?? "")}
        required
        onChange={(event) => set(key, event.target.value)}
      >
        {options.map(([value, name]) => (
          <option key={value} value={value}>
            {name}
          </option>
        ))}
      </select>
    </Field>
  );
  const status = select("status", f.status, [
    ["pending", f.pending],
    ["approved", f.approved],
    ["removed", f.removed],
  ]);

  if (resource === "offers")
    return (
      <>
        {creating ? (
          <>
            <button
              type="button"
              className={btnGhost}
              onClick={async () => {
                const result = await platformAdmin({
                  data: { resource: "products", operation: "list", key: {}, offset: 0 },
                });
                if ("result" in result && result.result)
                  setProducts((JSON.parse(result.result) as { rows: Draft[] }).rows);
              }}
            >
              {f.loadProducts}
            </button>
            {select("product_id", f.product, [
              ["", "—"],
              ...products
                .filter((row) => row.status !== "removed")
                .map((row): [string, string] => [
                  String(row.id),
                  `${String(row.name_ku)} · ${String(row.name_en)}`,
                ]),
            ])}
          </>
        ) : null}
        {money("price_iqd", f.priceIqd)}
        {money("shipping_iqd", f.shippingIqd)}
        {select("stock", t.stock, [
          ["in", t.inStock],
          ["low", t.lowStock],
          ["out", t.outOfStock],
        ])}
        {text("contact", t.contact, true)}
        {status}
      </>
    );
  const image = typeof draft.image === "string" ? draft.image : "";
  return (
    <>
      {creating ? <p className="text-sm text-muted">{f.steps}</p> : null}
      {text("name_ku", t.nameKu)}
      {text("name_en", t.nameEn, true)}
      {text("brand", t.brand)}
      {select("category_id", t.category, Object.entries(f.categories))}
      {text("description_ku", f.description, false, false)}
      {text("specs", t.specs, false, false)}
      <Field label={f.photo}>
        <input
          className={controlClass}
          type="file"
          accept="image/*"
          onChange={async (event) => {
            const file = event.target.files?.[0];
            if (!file) return;
            const photo = await shrinkPhoto(file);
            setFailed(!photo);
            if (photo) set("image", photo);
          }}
        />
      </Field>
      {failed ? (
        <p role="alert" className="text-sm text-clay">
          {f.photoFailed}
        </p>
      ) : null}
      {image ? (
        <img src={image} alt="" width={96} height={96} className="size-24 rounded-xl object-cover" />
      ) : null}
      {status}
    </>
  );
}

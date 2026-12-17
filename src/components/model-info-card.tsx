import { useEffect, useState } from "react";
import { useI18n } from "@/lib/i18n";
import { modelInfoExampleVisible } from "@/lib/model-info-api";
import {
  MODEL_SIZES,
  formatMeasure,
  formatWeight,
  hasModelInfo,
  heightImperial,
  modelInfoCopy,
  type ModelInfo,
} from "@/lib/model-info";

/**
 * Model information shown right where the shopper picks a size, so they can
 * judge how the garment will look on them. Renders nothing without real data.
 */
export function ModelInfoCard({ model }: { model: ModelInfo | null | undefined }) {
  const { lang } = useI18n();
  const t = modelInfoCopy(lang);
  const [imperial, setImperial] = useState(false);
  const [size, setSize] = useState<string | null>(model?.wearsSize ?? null);
  if (!hasModelInfo(model)) return null;

  const rows: Array<[string, string]> = [];
  if (model.heightCm)
    rows.push([t.height, imperial ? heightImperial(model.heightCm) : formatMeasure(model.heightCm, false)]);
  if (model.bustCm) rows.push([t.bust, formatMeasure(model.bustCm, imperial)]);
  if (model.waistCm) rows.push([t.waist, formatMeasure(model.waistCm, imperial)]);
  if (model.hipCm) rows.push([t.hip, formatMeasure(model.hipCm, imperial)]);
  if (model.weightKg) rows.push([t.weight, formatWeight(model.weightKg, imperial)]);

  return (
    <section
      aria-label={t.title}
      className="rounded-3xl border border-line bg-surface/95 p-4 shadow-sm backdrop-blur"
    >
      <div className="flex items-center gap-3">
        {model.photo ? (
          <img
            src={model.photo}
            alt=""
            width={48}
            height={48}
            loading="lazy"
            decoding="async"
            className="h-12 w-12 shrink-0 rounded-full object-cover"
          />
        ) : (
          <span
            aria-hidden="true"
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-lg font-bold text-white"
            style={{ background: "#c40308" }}
          >
            {(model.name ?? "R").trim().charAt(0).toUpperCase()}
          </span>
        )}
        <div className="min-w-0 flex-1">
          <h2 className="m-0 text-base leading-tight font-bold">{t.title}</h2>
          {model.name ? <p className="m-0 truncate text-sm text-muted">{model.name}</p> : null}
        </div>
        <div
          className="flex shrink-0 overflow-hidden rounded-full border border-line text-xs font-semibold"
          role="group"
          aria-label="cm/kg · in/lb"
        >
          {[
            { label: "cm/kg", value: false },
            { label: "in/lb", value: true },
          ].map((unit) => (
            <button
              key={unit.label}
              type="button"
              aria-pressed={imperial === unit.value}
              onClick={() => setImperial(unit.value)}
              className="min-h-9 px-3"
              style={
                imperial === unit.value
                  ? { background: "#c40308", color: "#ffffff" }
                  : { background: "transparent" }
              }
            >
              <bdi dir="ltr">{unit.label}</bdi>
            </button>
          ))}
        </div>
      </div>

      {rows.length > 0 ? (
        <dl className="mt-3 grid grid-cols-2 gap-2 md:grid-cols-3">
          {rows.map(([label, value]) => (
            <div key={label} className="rounded-2xl bg-paper px-3 py-2">
              <dt className="text-xs text-muted">{label}</dt>
              <dd className="m-0 text-sm font-bold tabular-nums">
                <bdi dir="ltr">{value}</bdi>
              </dd>
            </div>
          ))}
          {model.wearsSize ? (
            <div className="rounded-2xl px-3 py-2" style={{ background: "#c40308" }}>
              <dt className="text-xs text-white/85">{t.wears}</dt>
              <dd className="m-0 text-sm font-bold text-white">
                <bdi dir="ltr">{model.wearsSize}</bdi>
              </dd>
            </div>
          ) : null}
        </dl>
      ) : null}

      <p className="mt-4 mb-2 text-sm font-semibold">{t.size}</p>
      <div className="flex flex-wrap gap-2" role="group" aria-label={t.size}>
        {MODEL_SIZES.map((option) => {
          const active = size === option;
          const isModel = model.wearsSize === option;
          return (
            <button
              key={option}
              type="button"
              aria-pressed={active}
              aria-label={isModel ? `${option} · ${t.modelSize}` : option}
              onClick={() => setSize(option)}
              className="relative min-h-11 min-w-12 rounded-full border px-4 text-sm font-bold"
              style={
                active
                  ? { background: "#c40308", borderColor: "#c40308", color: "#ffffff" }
                  : { borderColor: isModel ? "#c40308" : undefined, color: isModel ? "#c40308" : undefined }
              }
            >
              <bdi dir="ltr">{option}</bdi>
              {isModel ? (
                <span
                  aria-hidden="true"
                  className="absolute -top-1.5 -end-1 h-2.5 w-2.5 rounded-full border-2 border-white"
                  style={{ background: "#c40308" }}
                />
              ) : null}
            </button>
          );
        })}
      </div>
      {model.wearsSize ? (
        <p className="mt-2 text-xs text-muted">
          <span
            aria-hidden="true"
            className="me-1 inline-block h-2 w-2 rounded-full align-middle"
            style={{ background: "#c40308" }}
          />
          {t.modelSize}: <bdi dir="ltr">{model.wearsSize}</bdi>
        </p>
      ) : null}
    </section>
  );
}

/** Admin-only preview with clearly labelled example values, so the owner sees the card before filling real data. */
export function ModelInfoPreview() {
  const { lang } = useI18n();
  const t = modelInfoCopy(lang);
  return (
    <section aria-labelledby="model-info-preview-title" className="flex flex-col gap-3">
      <div>
        <h2 id="model-info-preview-title" className="text-lg leading-tight font-bold">
          {t.previewTitle}
        </h2>
        <p className="mt-1 text-sm text-muted">{t.previewNote}</p>
        <p className="mt-1 text-sm text-muted">{t.exampleToggleNote}</p>
      </div>
      <p className="m-0 text-xs font-semibold tracking-wide text-muted uppercase">{t.previewExample}</p>
      <div className="max-w-xl">
        <ModelInfoCard
          model={{
            name: "—",
            heightCm: 170,
            bustCm: 86,
            waistCm: 66,
            hipCm: 94,
            weightKg: 58,
            wearsSize: "S",
            photo: null,
          }}
        />
      </div>
    </section>
  );
}

/**
 * Public, clearly labelled EXAMPLE of the model-information card on the
 * homepage under the fashion rails (owner request 2026-12-17), so customers
 * see the feature before real products carry model data. Example values
 * only, never attached to a real product. Owner hides it in /dr price
 * control via the `model_info.example_card` setting (default on).
 */
export function ModelInfoExample() {
  const { lang } = useI18n();
  const t = modelInfoCopy(lang);
  const [show, setShow] = useState(true);
  useEffect(() => {
    let live = true;
    modelInfoExampleVisible()
      .then((result) => {
        if (live && result && result.show === false) setShow(false);
      })
      .catch(() => {});
    return () => {
      live = false;
    };
  }, []);
  if (!show) return null;
  return (
    <section aria-labelledby="model-info-example-title" className="flex flex-col gap-3 py-6">
      <div className="flex flex-wrap items-center gap-2">
        <h2 id="model-info-example-title" dir="auto" className="m-0 text-lg leading-tight font-bold">
          {t.title}
        </h2>
        <span
          className="rounded-full px-3 py-1 text-xs font-bold text-white"
          style={{ background: "#c40308" }}
        >
          {t.exampleBadge}
        </span>
      </div>
      <p dir="auto" className="m-0 text-sm text-muted">
        {t.exampleNote}
      </p>
      <div className="max-w-xl">
        <ModelInfoCard
          model={{
            name: t.exampleBadge,
            heightCm: 172,
            bustCm: 88,
            waistCm: 68,
            hipCm: 96,
            weightKg: 60,
            wearsSize: "M",
            photo: null,
          }}
        />
      </div>
    </section>
  );
}

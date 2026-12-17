import { useEffect, useRef, useState } from "react";
import { AI_MODEL_1, AI_MODEL_2, AI_MODEL_3 } from "@/lib/model-showcase-data";
import { useI18n } from "@/lib/i18n";
import { modelInfoExampleVisible } from "@/lib/model-info-api";
import {
  MODEL_SIZES,
  clampMeasurement,
  cmToIn,
  formatMeasure,
  formatWeight,
  hasModelInfo,
  heightImperial,
  inToCm,
  kgToLb,
  lbToKg,
  modelInfoCopy,
  recommendSize,
  type CustomerMeasurements,
  type ModelInfo,
} from "@/lib/model-info";

const STORAGE_KEY = "rl-customer-measurements";

function loadMeasurements(fallback: CustomerMeasurements): CustomerMeasurements {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<CustomerMeasurements>;
    const out = { ...fallback };
    (Object.keys(fallback) as Array<keyof CustomerMeasurements>).forEach((key) => {
      const value = parsed[key];
      if (typeof value === "number" && Number.isFinite(value)) out[key] = clampMeasurement(key, value);
    });
    return out;
  } catch {
    return fallback;
  }
}

/**
 * Customer size finder shared by the product card and the homepage example:
 * editable height / weight / bust / waist / hip with steppers in metric or
 * imperial, a transparent recommended size, and a comparison with the model.
 * Measurements stay on the device (localStorage), never sent to a server.
 */
function SizeFinder({
  model,
  imperial,
  onApplySize,
}: {
  model: { heightCm: number | null; weightKg: number | null; wearsSize: string | null };
  imperial: boolean;
  onApplySize: (size: string) => void;
}) {
  const { lang } = useI18n();
  const t = modelInfoCopy(lang);
  const fallback: CustomerMeasurements = {
    heightCm: model.heightCm ?? 170,
    weightKg: model.weightKg ?? 60,
    bustCm: 88,
    waistCm: 68,
    hipCm: 96,
  };
  const [open, setOpen] = useState(false);
  const [mine, setMine] = useState<CustomerMeasurements>(fallback);
  useEffect(() => {
    setMine((current) => loadMeasurements(current));
  }, []);
  const update = (key: keyof CustomerMeasurements, metricValue: number) => {
    setMine((current) => {
      const next = { ...current, [key]: clampMeasurement(key, metricValue) };
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        /* private mode: keep in memory only */
      }
      return next;
    });
  };
  const recommended = recommendSize(mine);
  const fields: Array<{
    key: keyof CustomerMeasurements;
    label: string;
    kind: "length" | "weight";
  }> = [
    { key: "heightCm", label: t.height, kind: "length" },
    { key: "weightKg", label: t.weight, kind: "weight" },
    { key: "bustCm", label: t.bust, kind: "length" },
    { key: "waistCm", label: t.waist, kind: "length" },
    { key: "hipCm", label: t.hip, kind: "length" },
  ];
  const display = (key: keyof CustomerMeasurements, kind: "length" | "weight") => {
    const metric = mine[key];
    if (!imperial) return Math.round(metric * 10) / 10;
    return Math.round((kind === "weight" ? kgToLb(metric) : cmToIn(metric)) * 10) / 10;
  };
  const fromDisplay = (kind: "length" | "weight", shown: number) =>
    imperial ? (kind === "weight" ? lbToKg(shown) : inToCm(shown)) : shown;
  const stepShown = (kind: "length" | "weight") => (imperial ? (kind === "weight" ? 1 : 0.5) : 1);
  const diffText = (
    mineValue: number,
    modelValue: number | null,
    kind: "length" | "weight",
    more: string,
    less: string,
    same: string,
  ) => {
    if (!modelValue) return null;
    const diff = Math.round((mineValue - modelValue) * 10) / 10;
    if (diff === 0) return same;
    const amount =
      kind === "weight" ? formatWeight(Math.abs(diff), imperial) : formatMeasure(Math.abs(diff), imperial);
    return `${diff > 0 ? more : less} ${amount}`;
  };
  const modelSizeIndex = model.wearsSize ? MODEL_SIZES.indexOf(model.wearsSize as (typeof MODEL_SIZES)[number]) : -1;
  const recommendedIndex = MODEL_SIZES.indexOf(recommended as (typeof MODEL_SIZES)[number]);
  const sizeCompare =
    modelSizeIndex < 0
      ? null
      : recommendedIndex === modelSizeIndex
        ? t.sameSizeAsModel
        : recommendedIndex > modelSizeIndex
          ? t.sizeUpFromModel
          : t.sizeDownFromModel;

  return (
    <div className="mt-2">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
        className="flex min-h-10 w-full items-center justify-between rounded-full border px-3 text-sm font-bold"
        style={{ borderColor: "#c40308", color: "#c40308" }}
      >
        <span dir="auto">{t.yourSize}</span>
        <span aria-hidden="true">{open ? "−" : "+"}</span>
      </button>
      {open ? (
        <div className="mt-2 rounded-2xl bg-paper p-2.5">
          <div className="grid grid-cols-2 gap-2">
            {fields.map((field) => {
              const shown = display(field.key, field.kind);
              const unit = imperial ? (field.kind === "weight" ? "lb" : "in") : field.kind === "weight" ? "kg" : "cm";
              return (
                <label key={field.key} className="min-w-0">
                  <span dir="auto" className="block truncate text-xs font-semibold">
                    {field.label} (<bdi dir="ltr">{unit}</bdi>)
                  </span>
                  <span className="mt-0.5 flex items-stretch overflow-hidden rounded-full border border-line bg-white text-black">
                    <button
                      type="button"
                      aria-label={`${field.label} −`}
                      onClick={() => update(field.key, fromDisplay(field.kind, shown - stepShown(field.kind)))}
                      className="min-h-10 w-9 shrink-0 text-lg font-bold"
                    >
                      −
                    </button>
                    <input
                      type="number"
                      inputMode="decimal"
                      dir="ltr"
                      aria-label={field.label}
                      value={shown}
                      onChange={(event) => {
                        const value = Number(event.target.value);
                        if (Number.isFinite(value)) update(field.key, fromDisplay(field.kind, value));
                      }}
                      className="min-w-0 flex-1 bg-transparent text-center text-base font-bold tabular-nums outline-none"
                    />
                    <button
                      type="button"
                      aria-label={`${field.label} +`}
                      onClick={() => update(field.key, fromDisplay(field.kind, shown + stepShown(field.kind)))}
                      className="min-h-10 w-9 shrink-0 text-lg font-bold"
                    >
                      +
                    </button>
                  </span>
                </label>
              );
            })}
            <div className="flex min-w-0 flex-col justify-end">
              <p dir="auto" className="m-0 text-xs font-semibold">
                {t.recommended}
              </p>
              <button
                type="button"
                onClick={() => onApplySize(recommended)}
                className="mt-0.5 min-h-10 rounded-full text-base font-bold text-white"
                style={{ background: "#c40308" }}
              >
                <bdi dir="ltr">{recommended}</bdi> · {t.applyRecommended}
              </button>
            </div>
          </div>
          <ul dir="auto" className="m-0 mt-2 flex list-none flex-col gap-0.5 p-0 text-sm font-medium">
            {[
              diffText(mine.heightCm, model.heightCm, "length", t.taller, t.shorter, t.sameHeight),
              diffText(mine.weightKg, model.weightKg, "weight", t.heavier, t.lighter, t.sameWeight),
              sizeCompare,
            ]
              .filter(Boolean)
              .map((line) => (
                <li key={line as string}>
                  <bdi>{line}</bdi>
                </li>
              ))}
          </ul>
          <div className="mt-2 flex items-center justify-between gap-2">
            <p dir="auto" className="m-0 text-xs font-medium">
              {t.staysOnDevice}
            </p>
            <button
              type="button"
              onClick={() => {
                setMine(fallback);
                try {
                  window.localStorage.removeItem(STORAGE_KEY);
                } catch {
                  /* ignore */
                }
              }}
              className="min-h-9 shrink-0 rounded-full border border-line px-3 text-sm font-bold"
            >
              {t.reset}
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}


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
          className="flex shrink-0 overflow-hidden rounded-full border border-line text-sm font-bold"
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
              className="min-h-10 px-3"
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
              <dt className="text-sm font-medium">{label}</dt>
              <dd className="m-0 text-base font-bold tabular-nums">
                <bdi dir="ltr">{value}</bdi>
              </dd>
            </div>
          ))}
          {model.wearsSize ? (
            <div className="rounded-2xl px-3 py-2" style={{ background: "#c40308" }}>
              <dt className="text-sm font-medium text-white">{t.wears}</dt>
              <dd className="m-0 text-base font-bold text-white">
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
              className="relative min-h-11 min-w-11 rounded-full border px-3 text-base font-bold"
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
      <SizeFinder
        model={{ heightCm: model.heightCm, weightKg: model.weightKg, wearsSize: model.wearsSize }}
        imperial={imperial}
        onApplySize={setSize}
      />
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
 * Public, clearly labelled EXAMPLE product showcase with AI-generated
 * models (owner request 2026-12-17): not real people, example data only,
 * never attached to a real product, no fake order. Owner hides the whole
 * section in /dr price control via `model_info.example_card` (default on).
 */
const EXAMPLE_MODELS = [
  { photo: AI_MODEL_1, heightCm: 175, bustCm: 84, waistCm: 66, hipCm: 92, weightKg: 55, wearsSize: "S" },
  { photo: AI_MODEL_2, heightCm: 166, bustCm: 78, waistCm: 60, hipCm: 86, weightKg: 48, wearsSize: "XS" },
  { photo: AI_MODEL_3, heightCm: 183, bustCm: 82, waistCm: 66, hipCm: 91, weightKg: 60, wearsSize: "S" },
] as const;

const EXAMPLE_PRICE_EUR = 189;
const EUR_TO_USD = 1.08;

export function ModelInfoExample() {
  const { lang } = useI18n();
  const t = modelInfoCopy(lang);
  const [show, setShow] = useState(true);
  const [index, setIndex] = useState(0);
  const [us, setUs] = useState(false);
  const [size, setSize] = useState<string>(EXAMPLE_MODELS[0].wearsSize);
  const [demo, setDemo] = useState(false);
  const touchX = useRef<number | null>(null);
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

  const model = EXAMPLE_MODELS[index];
  const go = (next: number) => {
    const wrapped = (next + EXAMPLE_MODELS.length) % EXAMPLE_MODELS.length;
    setIndex(wrapped);
    setSize(EXAMPLE_MODELS[wrapped].wearsSize);
    setDemo(false);
  };
  const price = us
    ? `$${Math.round(EXAMPLE_PRICE_EUR * EUR_TO_USD)}`
    : `${EXAMPLE_PRICE_EUR} €`;
  const stats: Array<[string, string]> = [
    [t.height, us ? heightImperial(model.heightCm) : formatMeasure(model.heightCm, false)],
    [t.bust, formatMeasure(model.bustCm, us)],
    [t.waist, formatMeasure(model.waistCm, us)],
    [t.hip, formatMeasure(model.hipCm, us)],
    [t.weight, formatWeight(model.weightKg, us)],
  ];

  return (
    <section aria-labelledby="model-info-example-title" className="mx-auto flex w-full max-w-3xl flex-col gap-1.5 py-3">
      <div className="flex flex-wrap items-center gap-1.5">
        <h2 id="model-info-example-title" dir="auto" className="m-0 text-base leading-tight font-bold">
          {t.showcaseTitle}
        </h2>
        <span className="rounded-full px-2 py-0.5 text-xs font-bold whitespace-nowrap text-white" style={{ background: "#c40308" }}>
          {t.adBadge}
        </span>
        <span className="rounded-full border border-line bg-white px-2 py-0.5 text-xs font-bold whitespace-nowrap text-black">{t.aiBadge}</span>
      </div>

      <div
        className="grid overflow-hidden rounded-3xl border border-line bg-white text-black shadow-sm"
        style={{ gridTemplateColumns: "38% 62%", height: "23.5rem" }}
      >
        <div
          className="relative min-w-0"
          style={{ background: "#f4f4f4" }}
          onTouchStart={(event) => {
            touchX.current = event.touches[0]?.clientX ?? null;
          }}
          onTouchEnd={(event) => {
            const start = touchX.current;
            const end = event.changedTouches[0]?.clientX;
            touchX.current = null;
            if (start == null || end == null || Math.abs(end - start) < 40) return;
            go(index + (end < start ? 1 : -1));
          }}
        >
          <img
            key={model.photo.slice(-24)}
            src={model.photo}
            alt={t.aiBadge}
            width={480}
            height={502}
            loading="lazy"
            decoding="async"
            className="absolute inset-0 block h-full w-full object-contain"
          />
          <span
            className="absolute start-1.5 top-1.5 rounded-full px-2 py-0.5 text-xs font-bold whitespace-nowrap text-white"
            style={{ background: "#c40308" }}
          >
            {t.aiBadge}
          </span>
          <div className="absolute inset-x-0 bottom-2 flex items-center justify-center gap-1.5">
            {EXAMPLE_MODELS.map((entry, dot) => (
              <button
                key={entry.heightCm}
                type="button"
                aria-label={`${t.aiBadge} ${dot + 1}`}
                aria-pressed={dot === index}
                onClick={() => go(dot)}
                className="h-2 rounded-full border border-white/80"
                style={{
                  width: dot === index ? 18 : 8,
                  background: dot === index ? "#c40308" : "rgba(255,255,255,0.9)",
                }}
              />
            ))}
          </div>
          {[
            { label: "‹", next: index - 1, cls: "start-1.5" },
            { label: "›", next: index + 1, cls: "end-1.5" },
          ].map((arrow) => (
            <button
              key={arrow.cls}
              type="button"
              aria-label={arrow.label}
              onClick={() => go(arrow.next)}
              className={`absolute top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-base font-bold shadow ${arrow.cls}`}
            >
              <span aria-hidden="true">{arrow.label}</span>
            </button>
          ))}
        </div>

        <div className="flex min-w-0 flex-col gap-1.5 overflow-hidden p-2.5 md:p-4">
          <div className="flex items-start justify-between gap-2">
            <h3 dir="auto" className="m-0 min-w-0 text-base leading-snug font-bold">
              {t.productTitle}{" "}
              <span className="whitespace-nowrap tabular-nums" style={{ color: "#c40308" }}>
                <bdi dir="ltr">{price}</bdi>
              </span>
            </h3>
            <div
              className="flex shrink-0 overflow-hidden rounded-full border border-line text-xs font-bold"
              role="group"
              aria-label="EU · US"
            >
              {[
                { label: "EU", value: false },
                { label: "US", value: true },
              ].map((unit) => (
                <button
                  key={unit.label}
                  type="button"
                  aria-pressed={us === unit.value}
                  onClick={() => setUs(unit.value)}
                  className="min-h-8 px-2.5"
                  style={us === unit.value ? { background: "#c40308", color: "#ffffff" } : { background: "transparent" }}
                >
                  <bdi dir="ltr">{unit.label}</bdi>
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <img
              src={model.photo}
              alt=""
              width={36}
              height={36}
              loading="lazy"
              decoding="async"
              className="h-9 w-9 shrink-0 rounded-full object-cover"
              style={{ objectPosition: "50% 18%" }}
            />
            <p dir="auto" className="m-0 min-w-0 flex-1 truncate text-sm font-bold">
              {t.modelNames[index]}
            </p>
            <span
              className="shrink-0 rounded-full px-2 py-0.5 text-xs font-bold whitespace-nowrap text-white"
              style={{ background: "#c40308" }}
            >
              {t.wears}: <bdi dir="ltr">{model.wearsSize}</bdi>
            </span>
          </div>

          <dl className="m-0 grid grid-cols-3 gap-1">
            {stats.map(([label, value]) => (
              <div key={label} className="min-w-0 rounded-xl bg-paper px-2 py-1">
                <dt className="truncate text-xs font-medium whitespace-nowrap">{label}</dt>
                <dd className="m-0 text-sm font-bold whitespace-nowrap tabular-nums">
                  <bdi dir="ltr">{value}</bdi>
                </dd>
              </div>
            ))}
            <div className="min-w-0 rounded-xl px-2 py-1" style={{ background: "#c40308" }}>
              <dt className="truncate text-xs font-medium whitespace-nowrap text-white">{t.wears}</dt>
              <dd className="m-0 text-sm font-bold whitespace-nowrap text-white">
                <bdi dir="ltr">{model.wearsSize}</bdi>
              </dd>
            </div>
          </dl>

          <div className="flex items-center gap-1.5" role="group" aria-label={t.size}>
            <span dir="auto" className="shrink-0 text-sm font-bold whitespace-nowrap">
              {t.size}
            </span>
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
                  className="relative min-h-9 min-w-9 shrink-0 rounded-full border px-2 text-sm font-bold whitespace-nowrap"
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
                      className="absolute -top-1 -end-0.5 h-2 w-2 rounded-full border border-white"
                      style={{ background: "#c40308" }}
                    />
                  ) : null}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => setDemo(true)}
            className="min-h-10 rounded-full text-sm font-bold whitespace-nowrap text-white"
            style={{ background: "#c40308" }}
          >
            {t.addToCart} · <bdi dir="ltr">{size}</bdi>
          </button>
          {demo ? (
            <p dir="auto" role="status" className="m-0 truncate rounded-xl bg-paper px-2 py-1 text-xs font-semibold">
              {t.demoNote}
            </p>
          ) : (
            <ul dir="auto" className="m-0 flex list-none flex-col gap-0.5 p-0 text-xs font-medium">
              <li className="truncate">{t.deliveryLine}</li>
              <li className="truncate">{t.fabricLine}</li>
            </ul>
          )}
        </div>
      </div>
      <div className="rounded-3xl border border-line bg-white p-2.5 text-black shadow-sm">
        <SizeFinder
          model={{ heightCm: model.heightCm, weightKg: model.weightKg, wearsSize: model.wearsSize }}
          imperial={us}
          onApplySize={(next) => {
            setSize(next);
            setDemo(false);
          }}
        />
      </div>
    </section>
  );
}

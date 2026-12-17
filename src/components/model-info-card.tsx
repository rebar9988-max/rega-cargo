import { useEffect, useRef, useState } from "react";
import { AI_MODEL_1, AI_MODEL_2, AI_MODEL_3 } from "@/lib/model-showcase-data";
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
    </section>
  );
}

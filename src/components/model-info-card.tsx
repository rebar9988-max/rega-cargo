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

const RED = "#c40308";
const STORAGE_KEY = "rl-customer-measurements-v2";

type PartialMeasurements = Partial<CustomerMeasurements>;
type FieldKey = keyof CustomerMeasurements;

/** Grey placeholder hints only — never treated as entered values. */
const PLACEHOLDERS: CustomerMeasurements = {
  heightCm: 170,
  weightKg: 60,
  bustCm: 88,
  waistCm: 68,
  hipCm: 96,
};

function loadMeasurements(): PartialMeasurements {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as PartialMeasurements;
    const out: PartialMeasurements = {};
    (Object.keys(PLACEHOLDERS) as FieldKey[]).forEach((key) => {
      const value = parsed[key];
      if (typeof value === "number" && Number.isFinite(value)) out[key] = clampMeasurement(key, value);
    });
    return out;
  } catch {
    return {};
  }
}

function UnitToggle({
  imperial,
  onChange,
  labels,
}: {
  imperial: boolean;
  onChange: (value: boolean) => void;
  labels: [string, string];
}) {
  return (
    <div
      className="flex shrink-0 overflow-hidden rounded-full border border-line text-xs font-bold"
      role="group"
      aria-label={`${labels[0]} · ${labels[1]}`}
    >
      {labels.map((label, i) => {
        const value = i === 1;
        return (
          <button
            key={label}
            type="button"
            aria-pressed={imperial === value}
            onClick={() => onChange(value)}
            className="min-h-8 px-2.5"
            style={imperial === value ? { background: RED, color: "#ffffff" } : { background: "transparent" }}
          >
            <bdi dir="ltr">{label}</bdi>
          </button>
        );
      })}
    </div>
  );
}

function SizePills({
  size,
  modelSize,
  label,
  modelSizeLabel,
  onSelect,
}: {
  size: string | null;
  modelSize: string | null;
  label: string;
  modelSizeLabel: string;
  onSelect: (size: string) => void;
}) {
  return (
    <div className="flex w-full gap-1" role="group" aria-label={label}>
      {MODEL_SIZES.map((option) => {
        const active = size === option;
        const isModel = modelSize === option;
        return (
          <button
            key={option}
            type="button"
            aria-pressed={active}
            aria-label={isModel ? `${option} · ${modelSizeLabel}` : option}
            onClick={() => onSelect(option)}
            className="relative h-9 min-w-0 flex-1 rounded-full border text-sm font-bold whitespace-nowrap"
            style={
              active
                ? { background: RED, borderColor: RED, color: "#ffffff" }
                : { borderColor: isModel ? RED : undefined, color: isModel ? RED : undefined }
            }
          >
            <bdi dir="ltr">{option}</bdi>
            {isModel && !active ? (
              <span
                aria-hidden="true"
                className="absolute -top-1 -end-0.5 h-2 w-2 rounded-full border border-white"
                style={{ background: RED }}
              />
            ) : null}
          </button>
        );
      })}
    </div>
  );
}

function StatsGrid({
  stats,
  wearsLabel,
  wearsSize,
}: {
  stats: Array<[string, string]>;
  wearsLabel: string;
  wearsSize: string | null;
}) {
  return (
    <dl className="m-0 grid grid-cols-3 gap-1">
      {stats.map(([label, value]) => (
        <div key={label} className="min-w-0 rounded-xl bg-paper px-2 py-1.5">
          <dt className="truncate text-xs font-medium whitespace-nowrap">{label}</dt>
          <dd className="m-0 text-sm font-bold whitespace-nowrap tabular-nums">
            <bdi dir="ltr">{value}</bdi>
          </dd>
        </div>
      ))}
      {wearsSize ? (
        <div className="min-w-0 rounded-xl px-2 py-1.5" style={{ background: RED }}>
          <dt className="truncate text-xs font-medium whitespace-nowrap text-white">{wearsLabel}</dt>
          <dd className="m-0 text-sm font-bold whitespace-nowrap text-white">
            <bdi dir="ltr">{wearsSize}</bdi>
          </dd>
        </div>
      ) : null}
    </dl>
  );
}

/**
 * Customer size finder integrated as the card footer (shared by the product
 * card and the homepage example): compact editable height / weight / bust /
 * waist / hip rows in metric or imperial. Fields start blank — the
 * recommended size and model comparison appear only after the customer
 * enters bust, waist and hip. Measurements stay on the device.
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
  const [open, setOpen] = useState(false);
  const [mine, setMine] = useState<PartialMeasurements>({});
  const [raw, setRaw] = useState<Partial<Record<FieldKey, string>>>({});
  useEffect(() => {
    setMine(loadMeasurements());
  }, []);
  useEffect(() => {
    setRaw({});
  }, [imperial]);

  const save = (next: PartialMeasurements) => {
    setMine(next);
    try {
      if (Object.keys(next).length === 0) window.localStorage.removeItem(STORAGE_KEY);
      else window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      /* private mode: keep in memory only */
    }
  };
  const setField = (key: FieldKey, metricValue: number | null) => {
    const next = { ...mine };
    if (metricValue == null) delete next[key];
    else next[key] = clampMeasurement(key, metricValue);
    save(next);
  };

  const fields: Array<{ key: FieldKey; label: string; kind: "length" | "weight" }> = [
    { key: "heightCm", label: t.height, kind: "length" },
    { key: "weightKg", label: t.weight, kind: "weight" },
    { key: "bustCm", label: t.bust, kind: "length" },
    { key: "waistCm", label: t.waist, kind: "length" },
    { key: "hipCm", label: t.hip, kind: "length" },
  ];
  const toDisplay = (kind: "length" | "weight", metric: number) =>
    Math.round((imperial ? (kind === "weight" ? kgToLb(metric) : cmToIn(metric)) : metric) * 10) / 10;
  const fromDisplay = (kind: "length" | "weight", shown: number) =>
    imperial ? (kind === "weight" ? lbToKg(shown) : inToCm(shown)) : shown;
  const stepShown = (kind: "length" | "weight") => (imperial ? (kind === "weight" ? 1 : 0.5) : 1);

  const hasCore = mine.bustCm != null && mine.waistCm != null && mine.hipCm != null;
  const recommended = hasCore
    ? recommendSize({ bustCm: mine.bustCm as number, waistCm: mine.waistCm as number, hipCm: mine.hipCm as number })
    : null;

  const diffText = (
    mineValue: number | undefined,
    modelValue: number | null,
    kind: "length" | "weight",
    more: string,
    less: string,
    same: string,
  ) => {
    if (mineValue == null || !modelValue) return null;
    const diff = Math.round((mineValue - modelValue) * 10) / 10;
    if (diff === 0) return same;
    const amount =
      kind === "weight" ? formatWeight(Math.abs(diff), imperial) : formatMeasure(Math.abs(diff), imperial);
    return `${diff > 0 ? more : less} ${amount}`;
  };
  const modelSizeIndex = model.wearsSize ? MODEL_SIZES.indexOf(model.wearsSize as (typeof MODEL_SIZES)[number]) : -1;
  const recommendedIndex = recommended
    ? MODEL_SIZES.indexOf(recommended as (typeof MODEL_SIZES)[number])
    : -1;
  const sizeCompare =
    !recommended || modelSizeIndex < 0
      ? null
      : recommendedIndex === modelSizeIndex
        ? t.sameSizeAsModel
        : recommendedIndex > modelSizeIndex
          ? t.sizeUpFromModel
          : t.sizeDownFromModel;
  const comparison = [
    diffText(mine.heightCm, model.heightCm, "length", t.taller, t.shorter, t.sameHeight),
    diffText(mine.weightKg, model.weightKg, "weight", t.heavier, t.lighter, t.sameWeight),
    sizeCompare,
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <div className="border-t border-line">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
        className="flex min-h-10 w-full items-center justify-between px-3 text-sm font-bold"
        style={{ color: RED }}
      >
        <span dir="auto">{t.yourSize}</span>
        <span aria-hidden="true" className="text-base leading-none">
          {open ? "−" : "+"}
        </span>
      </button>
      {open ? (
        <div className="flex flex-col gap-1.5 px-3 pb-3">
          {fields.map((field) => {
            const entered = mine[field.key];
            const unit = imperial ? (field.kind === "weight" ? "lb" : "in") : field.kind === "weight" ? "kg" : "cm";
            const shown = raw[field.key] ?? (entered != null ? String(toDisplay(field.kind, entered)) : "");
            const base = entered ?? PLACEHOLDERS[field.key];
            const step = (direction: 1 | -1) => {
              setRaw((current) => ({ ...current, [field.key]: undefined }));
              setField(
                field.key,
                fromDisplay(field.kind, toDisplay(field.kind, base) + direction * stepShown(field.kind)),
              );
            };
            return (
              <div key={field.key} className="flex items-center gap-2">
                <span dir="auto" className="w-20 shrink-0 truncate text-sm font-semibold">
                  {field.label}
                </span>
                <span className="flex min-w-0 flex-1 items-stretch overflow-hidden rounded-full border border-line bg-surface">
                  <button
                    type="button"
                    aria-label={`${field.label} −`}
                    onClick={() => step(-1)}
                    className="h-9 w-9 shrink-0 text-lg leading-none font-bold"
                  >
                    −
                  </button>
                  <input
                    type="number"
                    inputMode="decimal"
                    dir="ltr"
                    aria-label={field.label}
                    placeholder={String(toDisplay(field.kind, PLACEHOLDERS[field.key]))}
                    value={shown}
                    onChange={(event) => {
                      const text = event.target.value;
                      setRaw((current) => ({ ...current, [field.key]: text }));
                      if (text.trim() === "") setField(field.key, null);
                    }}
                    onBlur={() => {
                      const text = raw[field.key];
                      setRaw((current) => ({ ...current, [field.key]: undefined }));
                      if (text != null && text.trim() !== "") {
                        const value = Number(text);
                        if (Number.isFinite(value)) setField(field.key, fromDisplay(field.kind, value));
                      }
                    }}
                    className="min-w-0 flex-1 bg-transparent text-center text-base font-bold tabular-nums outline-none"
                  />
                  <button
                    type="button"
                    aria-label={`${field.label} +`}
                    onClick={() => step(1)}
                    className="h-9 w-9 shrink-0 text-lg leading-none font-bold"
                  >
                    +
                  </button>
                </span>
                <span className="w-7 shrink-0 text-xs font-semibold text-muted">
                  <bdi dir="ltr">{unit}</bdi>
                </span>
              </div>
            );
          })}
          {recommended ? (
            <>
              <button
                type="button"
                onClick={() => onApplySize(recommended)}
                className="mt-1 min-h-10 w-full rounded-full text-sm font-bold text-white"
                style={{ background: RED }}
              >
                {t.recommended}: <bdi dir="ltr">{recommended}</bdi> · {t.applyRecommended}
              </button>
              {comparison ? (
                <p dir="auto" className="m-0 text-xs leading-snug font-medium">
                  <bdi>{comparison}</bdi>
                </p>
              ) : null}
            </>
          ) : null}
          <div className="flex items-center justify-between gap-2">
            <p dir="auto" className="m-0 min-w-0 text-xs font-medium text-muted">
              {t.staysOnDevice}
            </p>
            <button
              type="button"
              onClick={() => {
                setRaw({});
                save({});
              }}
              className="min-h-8 shrink-0 rounded-full border border-line px-3 text-xs font-bold"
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

  const stats: Array<[string, string]> = [];
  if (model.heightCm)
    stats.push([t.height, imperial ? heightImperial(model.heightCm) : formatMeasure(model.heightCm, false)]);
  if (model.bustCm) stats.push([t.bust, formatMeasure(model.bustCm, imperial)]);
  if (model.waistCm) stats.push([t.waist, formatMeasure(model.waistCm, imperial)]);
  if (model.hipCm) stats.push([t.hip, formatMeasure(model.hipCm, imperial)]);
  if (model.weightKg) stats.push([t.weight, formatWeight(model.weightKg, imperial)]);

  return (
    <section aria-label={t.title} className="overflow-hidden rounded-3xl border border-line bg-surface shadow-sm">
      <div className="flex flex-col gap-2.5 p-3">
        <div className="flex items-center gap-2.5">
          {model.photo ? (
            <img
              src={model.photo}
              alt=""
              width={40}
              height={40}
              loading="lazy"
              decoding="async"
              className="h-10 w-10 shrink-0 rounded-full object-cover"
            />
          ) : (
            <span
              aria-hidden="true"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-base font-bold text-white"
              style={{ background: RED }}
            >
              {(model.name ?? "R").trim().charAt(0).toUpperCase()}
            </span>
          )}
          <div className="min-w-0 flex-1">
            <h2 className="m-0 text-base leading-tight font-bold">{t.title}</h2>
            {model.name ? (
              <p dir="auto" className="m-0 text-sm leading-snug text-muted">
                {model.name}
              </p>
            ) : null}
          </div>
          <UnitToggle imperial={imperial} onChange={setImperial} labels={["cm/kg", "in/lb"]} />
        </div>

        {stats.length > 0 || model.wearsSize ? (
          <StatsGrid stats={stats} wearsLabel={t.wears} wearsSize={model.wearsSize} />
        ) : null}

        <SizePills
          size={size}
          modelSize={model.wearsSize}
          label={t.size}
          modelSizeLabel={t.modelSize}
          onSelect={setSize}
        />
      </div>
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
 * One unified card: image + info body, size finder as its footer.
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
  const price = us ? `$${Math.round(EXAMPLE_PRICE_EUR * EUR_TO_USD)}` : `${EXAMPLE_PRICE_EUR} €`;
  const stats: Array<[string, string]> = [
    [t.height, us ? heightImperial(model.heightCm) : formatMeasure(model.heightCm, false)],
    [t.bust, formatMeasure(model.bustCm, us)],
    [t.waist, formatMeasure(model.waistCm, us)],
    [t.hip, formatMeasure(model.hipCm, us)],
    [t.weight, formatWeight(model.weightKg, us)],
  ];

  return (
    <section aria-labelledby="model-info-example-title" className="mx-auto flex w-full max-w-3xl flex-col gap-1.5 py-3">
      <div className="flex items-center gap-2">
        <h2 id="model-info-example-title" dir="auto" className="m-0 min-w-0 flex-1 text-base leading-tight font-bold">
          {t.showcaseTitle}
        </h2>
        <span
          className="shrink-0 rounded-full px-2 py-0.5 text-xs font-bold whitespace-nowrap text-white"
          style={{ background: RED }}
        >
          {t.adBadge}
        </span>
        <UnitToggle imperial={us} onChange={setUs} labels={["EU", "US"]} />
      </div>

      <div className="overflow-hidden rounded-3xl border border-line bg-surface shadow-sm">
        <div className="grid" style={{ gridTemplateColumns: "42% 58%" }}>
          <div
            className="relative min-w-0"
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
              width={235}
              height={430}
              loading="lazy"
              decoding="async"
              className="absolute inset-0 block h-full w-full object-cover"
              style={{ objectPosition: "50% 50%" }}
            />
            <span
              className="absolute start-1.5 top-1.5 rounded-full px-2 py-0.5 text-xs font-bold whitespace-nowrap text-white"
              style={{ background: RED }}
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
                    background: dot === index ? RED : "rgba(255,255,255,0.9)",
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
                className={`absolute top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-base font-bold text-black shadow ${arrow.cls}`}
              >
                <span aria-hidden="true">{arrow.label}</span>
              </button>
            ))}
          </div>

          <div className="flex min-w-0 flex-col justify-center gap-2 p-3 md:p-4">
            <h3 dir="auto" className="m-0 flex items-baseline justify-between gap-2 text-base leading-snug font-bold">
              <span className="min-w-0">{t.productTitle}</span>
              <span className="shrink-0 whitespace-nowrap tabular-nums" style={{ color: RED }}>
                <bdi dir="ltr">{price}</bdi>
              </span>
            </h3>

            <div className="flex items-center gap-2">
              <img
                src={model.photo}
                alt=""
                width={32}
                height={32}
                loading="lazy"
                decoding="async"
                className="h-8 w-8 shrink-0 rounded-full object-cover"
                style={{ objectPosition: "50% 22%" }}
              />
              <p dir="auto" className="m-0 min-w-0 flex-1 text-sm leading-snug font-bold">
                {t.modelNames[index]}
              </p>
            </div>

            <StatsGrid stats={stats} wearsLabel={t.wears} wearsSize={model.wearsSize} />

            <SizePills
              size={size}
              modelSize={model.wearsSize}
              label={t.size}
              modelSizeLabel={t.modelSize}
              onSelect={(next) => {
                setSize(next);
                setDemo(false);
              }}
            />

            <button
              type="button"
              onClick={() => setDemo(true)}
              className="min-h-10 w-full rounded-full text-sm font-bold whitespace-nowrap text-white"
              style={{ background: RED }}
            >
              {t.addToCart} · <bdi dir="ltr">{size}</bdi>
            </button>
            <p dir="auto" role={demo ? "status" : undefined} className="m-0 truncate text-xs font-medium text-muted">
              {demo ? t.demoNote : t.deliveryLine}
            </p>
          </div>
        </div>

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

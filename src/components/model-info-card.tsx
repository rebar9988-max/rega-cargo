import { useEffect, useId, useRef, useState } from "react";
import { useI18n } from "@/lib/i18n";
import { modelInfoExampleVisible } from "@/lib/model-info-api";
import {
  MEASUREMENT_RANGES,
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
/** AI example photos: static WebP files (480x502), not inlined in the JS bundle. */
const AI_MODEL_1 = "/ta/ai-model-1.webp";
const AI_MODEL_2 = "/ta/ai-model-2.webp";
const AI_MODEL_3 = "/ta/ai-model-3.webp";
const RED = "#c40308";
/**
 * Inline grids: the homepage stylesheet (`.ta-home .grid`) turns every `.grid`
 * into a two-per-row flex wrap, so the card sets its own grid columns inline.
 */
const gridCols = (columns: number) =>
  ({ display: "grid", gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }) as const;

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

const round1 = (value: number) => Math.round(value * 10) / 10;

type Body = {
  heightCm: number | null;
  bustCm: number | null;
  waistCm: number | null;
  hipCm: number | null;
  weightKg: number | null;
};

/** Height, bust/waist/hip and weight as short labelled values, in metric or imperial. */
function bodyFacts(
  model: Body,
  imperial: boolean,
  t: ReturnType<typeof modelInfoCopy>,
): Array<{ label: string; value: string }> {
  const facts: Array<{ label: string; value: string }> = [];
  if (model.heightCm)
    facts.push({ label: t.height, value: imperial ? heightImperial(model.heightCm) : formatMeasure(model.heightCm, false) });
  const circ = [model.bustCm, model.waistCm, model.hipCm];
  if (circ.some(Boolean)) {
    const labels = [t.bust, t.waist, t.hip].filter((_, i) => circ[i]).join(" / ");
    const values = circ
      .filter((v): v is number => Boolean(v))
      .map((v) => round1(imperial ? cmToIn(v) : v))
      .join("/");
    facts.push({ label: labels, value: `${values} ${imperial ? "in" : "cm"}` });
  }
  if (model.weightKg) facts.push({ label: t.weight, value: formatWeight(model.weightKg, imperial) });
  return facts;
}

function UnitToggle({
  options,
  value,
  onChange,
  label,
  compact = false,
}: {
  options: Array<{ label: string; value: boolean }>;
  value: boolean;
  onChange: (next: boolean) => void;
  label: string;
  compact?: boolean;
}) {
  return (
    <div className={`flex shrink-0 overflow-hidden rounded-full border border-line font-bold ${compact ? "text-xs" : "text-sm"}`} role="group" aria-label={label}>
      {options.map((option) => (
        <button
          key={option.label}
          type="button"
          aria-pressed={value === option.value}
          onClick={() => onChange(option.value)}
          className={compact ? "min-h-8 px-2.5" : "min-h-10 px-3"}
          style={value === option.value ? { background: RED, color: "#ffffff" } : { background: "transparent" }}
        >
          <bdi dir="ltr">{option.label}</bdi>
        </button>
      ))}
    </div>
  );
}

function ModelAvatar({ photo, name, size = "h-11 w-11" }: { photo: string | null; name: string | null; size?: string }) {
  return photo ? (
    <img
      src={photo}
      alt=""
      width={44}
      height={44}
      loading="lazy"
      decoding="async"
      className={`${size} shrink-0 rounded-full object-cover`}
      style={{ objectPosition: "50% 18%" }}
    />
  ) : (
    <span
      aria-hidden="true"
      className={`${size} flex shrink-0 items-center justify-center rounded-full text-base font-bold text-white`}
      style={{ background: RED }}
    >
      {(name ?? "R").trim().charAt(0).toUpperCase()}
    </span>
  );
}

/** One compact strip: who the model is, what size she wears and her measurements. */
function ModelStrip({
  photo,
  name,
  body,
  wearsSize,
  imperial,
}: {
  photo: string | null;
  name: string | null;
  body: Body;
  wearsSize: string | null;
  imperial: boolean;
}) {
  const { lang } = useI18n();
  const t = modelInfoCopy(lang);
  const facts = bodyFacts(body, imperial, t);
  return (
    <div className="rounded-2xl bg-paper p-2.5">
      <div className="flex items-center gap-2.5">
        <ModelAvatar photo={photo} name={name} size="h-9 w-9" />
        <p dir="auto" className="m-0 min-w-0 flex-1 truncate text-sm font-bold">
          {name ?? t.title}
        </p>
        {wearsSize ? (
          <span
            className="flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold whitespace-nowrap text-white"
            style={{ background: RED }}
          >
            {t.wears}
            <bdi dir="ltr" className="text-base">
              {wearsSize}
            </bdi>
          </span>
        ) : null}
      </div>
      {facts.length > 0 ? (
        <dl className="m-0 mt-2 flex flex-wrap gap-x-4 gap-y-1.5">
          {facts.map((fact) => (
            <div key={fact.label} className="min-w-0">
              <dt dir="auto" className="text-xs font-medium text-muted">
                {fact.label}
              </dt>
              <dd className="m-0 text-sm font-bold whitespace-nowrap tabular-nums">
                <bdi dir="ltr">{fact.value}</bdi>
              </dd>
            </div>
          ))}
        </dl>
      ) : null}
    </div>
  );
}

/** XS–XL in a single row of five equal buttons; the model's size carries a dot. */
function SizeRow({
  size,
  modelSize,
  onSelect,
}: {
  size: string | null;
  modelSize: string | null;
  onSelect: (next: string) => void;
}) {
  const { lang } = useI18n();
  const t = modelInfoCopy(lang);
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between gap-2">
        <p dir="auto" className="m-0 text-sm font-bold">
          {t.size}
        </p>
        {modelSize ? (
          <p dir="auto" className="m-0 text-xs text-muted">
            <span
              aria-hidden="true"
              className="me-1 inline-block h-2 w-2 rounded-full align-middle"
              style={{ background: RED }}
            />
            {t.modelSize}: <bdi dir="ltr">{modelSize}</bdi>
          </p>
        ) : null}
      </div>
      <div className="gap-1.5" style={gridCols(5)} role="group" aria-label={t.size}>
        {MODEL_SIZES.map((option) => {
          const active = size === option;
          const isModel = modelSize === option;
          return (
            <button
              key={option}
              type="button"
              aria-pressed={active}
              aria-label={isModel ? `${option} · ${t.modelSize}` : option}
              onClick={() => onSelect(option)}
              className="relative min-h-10 rounded-full border text-sm font-bold"
              style={
                active
                  ? { background: RED, borderColor: RED, color: "#ffffff" }
                  : { borderColor: isModel ? RED : undefined, color: isModel ? RED : undefined }
              }
            >
              <bdi dir="ltr">{option}</bdi>
              {isModel ? (
                <span
                  aria-hidden="true"
                  className="absolute -top-1 -end-0.5 h-2.5 w-2.5 rounded-full border-2 border-white"
                  style={{ background: RED }}
                />
              ) : null}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/**
 * One measurement field. Keeps what the shopper is typing as text until the
 * value is valid or the field loses focus, so typing "165" is never clamped
 * to the minimum after the first digit.
 */
function MeasureInput({
  label,
  unit,
  shown,
  step,
  inRange,
  onValue,
}: {
  label: string;
  unit: string;
  shown: number;
  step: number;
  inRange: (value: number) => boolean;
  onValue: (value: number) => void;
}) {
  const [draft, setDraft] = useState<string | null>(null);
  return (
    <label className="min-w-0">
      <span dir="auto" className="block truncate text-xs font-semibold">
        {label} (<bdi dir="ltr">{unit}</bdi>)
      </span>
      <span className="mt-0.5 flex items-stretch overflow-hidden rounded-full border border-line bg-white text-black">
        <button
          type="button"
          aria-label={`${label} −`}
          onClick={() => {
            setDraft(null);
            onValue(shown - step);
          }}
          className="min-h-10 w-9 shrink-0 text-lg font-bold"
        >
          −
        </button>
        <input
          type="number"
          inputMode="decimal"
          dir="ltr"
          aria-label={label}
          value={draft ?? String(shown)}
          onChange={(event) => {
            const raw = event.target.value;
            setDraft(raw);
            const value = Number(raw);
            if (raw !== "" && Number.isFinite(value) && inRange(value)) onValue(value);
          }}
          onBlur={() => {
            if (draft !== null) {
              const value = Number(draft);
              if (draft !== "" && Number.isFinite(value)) onValue(value);
              setDraft(null);
            }
          }}
          className="min-w-0 flex-1 bg-transparent text-center text-base font-bold tabular-nums outline-none"
        />
        <button
          type="button"
          aria-label={`${label} +`}
          onClick={() => {
            setDraft(null);
            onValue(shown + step);
          }}
          className="min-h-10 w-9 shrink-0 text-lg font-bold"
        >
          +
        </button>
      </span>
    </label>
  );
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
  const panelId = useId();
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
    if (!imperial) return round1(metric);
    return round1(kind === "weight" ? kgToLb(metric) : cmToIn(metric));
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
    const diff = round1(mineValue - modelValue);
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
    <div>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((value) => !value)}
        className="flex min-h-10 w-full items-center justify-between rounded-full border px-4 text-sm font-bold"
        style={{ borderColor: RED, color: RED }}
      >
        <span dir="auto">{t.yourSize}</span>
        <svg
          aria-hidden="true"
          viewBox="0 0 16 16"
          width="16"
          height="16"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          style={{ transform: open ? "rotate(180deg)" : undefined }}
        >
          <path d="M3 6l5 5 5-5" />
        </svg>
      </button>
      {open ? (
        <div id={panelId} className="mt-3 flex flex-col gap-3">
          <div className="gap-x-3 gap-y-2.5" style={gridCols(2)}>
            {fields.map((field) => {
              const [min, max] = MEASUREMENT_RANGES[field.key];
              return (
                <MeasureInput
                  key={`${field.key}-${imperial ? "i" : "m"}`}
                  label={field.label}
                  unit={imperial ? (field.kind === "weight" ? "lb" : "in") : field.kind === "weight" ? "kg" : "cm"}
                  shown={display(field.key, field.kind)}
                  step={stepShown(field.kind)}
                  inRange={(value) => {
                    const metric = fromDisplay(field.kind, value);
                    return metric >= min && metric <= max;
                  }}
                  onValue={(value) => update(field.key, fromDisplay(field.kind, value))}
                />
              );
            })}
            <div className="flex min-w-0 flex-col justify-end">
              <p dir="auto" className="m-0 text-xs font-semibold">
                {t.recommended}
              </p>
              <button
                type="button"
                onClick={() => onApplySize(recommended)}
                className="mt-0.5 min-h-10 rounded-full px-2 text-sm font-bold text-white"
                style={{ background: RED }}
              >
                <bdi dir="ltr">{recommended}</bdi> · {t.applyRecommended}
              </button>
            </div>
          </div>
          <ul dir="auto" className="m-0 flex list-none flex-col gap-0.5 rounded-2xl bg-paper p-3 text-sm font-medium">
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
          <div className="flex items-center justify-between gap-3">
            <p dir="auto" className="m-0 text-xs font-medium text-muted">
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
              className="min-h-10 shrink-0 rounded-full border border-line px-3 text-sm font-bold"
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
 * judge how the garment will look on them. One card: model strip, sizes and
 * the size finder. Renders nothing without real data.
 */
export function ModelInfoCard({ model }: { model: ModelInfo | null | undefined }) {
  const { lang } = useI18n();
  const t = modelInfoCopy(lang);
  const [imperial, setImperial] = useState(false);
  const [size, setSize] = useState<string | null>(model?.wearsSize ?? null);
  if (!hasModelInfo(model)) return null;

  return (
    <section aria-label={t.title} className="flex flex-col gap-3 rounded-3xl border border-line bg-surface p-3 shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <h2 dir="auto" className="m-0 min-w-0 text-base leading-tight font-bold">
          {t.title}
        </h2>
        <UnitToggle
          label="cm/kg · in/lb"
          value={imperial}
          onChange={setImperial}
          options={[
            { label: "cm/kg", value: false },
            { label: "in/lb", value: true },
          ]}
        />
      </div>
      <ModelStrip photo={model.photo} name={model.name} body={model} wearsSize={model.wearsSize} imperial={imperial} />
      <SizeRow size={size} modelSize={model.wearsSize} onSelect={setSize} />
      <div className="border-t border-line pt-3">
        <SizeFinder
          model={{ heightCm: model.heightCm, weightKg: model.weightKg, wearsSize: model.wearsSize }}
          imperial={imperial}
          onApplySize={setSize}
        />
      </div>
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
            bustCm: 84,
            waistCm: 66,
            hipCm: 92,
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
 *
 * One unified card (owner request 2026-12-18): photo gallery on top, then
 * product, model strip, sizes, add to cart and the size finder in the same
 * card, with no fixed height and no gaps between the parts.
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

  return (
    <section aria-labelledby="model-info-example-title" className="mx-auto flex w-full max-w-md flex-col gap-2 py-3">
      <div className="flex flex-wrap items-center gap-1.5">
        <h2 id="model-info-example-title" dir="auto" className="m-0 text-base leading-tight font-bold">
          {t.showcaseTitle}
        </h2>
        <span className="rounded-full px-2 py-0.5 text-xs font-bold whitespace-nowrap text-white" style={{ background: RED }}>
          {t.adBadge}
        </span>
      </div>

      <article className="overflow-hidden rounded-3xl border border-line bg-white text-black shadow-sm">
        <div
          className="relative overflow-hidden"
          style={{ background: "#f4f4f4", height: "clamp(17.5rem, 78vw, 21.875rem)" }}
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
            key={`${model.photo.slice(-24)}-fill`}
            src={model.photo}
            alt=""
            aria-hidden="true"
            width={480}
            height={502}
            decoding="async"
            className="pointer-events-none absolute inset-0 block h-full w-full scale-125 object-cover opacity-70 blur-2xl"
          />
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
            className="absolute start-2 top-2 rounded-full px-2.5 py-1 text-xs font-bold whitespace-nowrap text-white"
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
                className="h-1.5 rounded-full border border-white/80"
                style={{
                  width: dot === index ? 16 : 6,
                  background: dot === index ? RED : "rgba(255,255,255,0.9)",
                }}
              />
            ))}
          </div>
          {[
            { label: "‹", next: index - 1, cls: "start-2" },
            { label: "›", next: index + 1, cls: "end-2" },
          ].map((arrow) => (
            <button
              key={arrow.cls}
              type="button"
              aria-label={arrow.label}
              onClick={() => go(arrow.next)}
              className={`absolute top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-base font-bold shadow ${arrow.cls}`}
            >
              <span aria-hidden="true">{arrow.label}</span>
            </button>
          ))}
        </div>

        <div className="flex flex-col gap-3 p-3">
          <div className="flex items-center justify-between gap-3">
            <div className="flex min-w-0 flex-wrap items-baseline gap-x-2.5">
              <h3 dir="auto" className="m-0 text-base leading-snug font-bold">
                {t.productTitle}
              </h3>
              <p className="m-0 text-base font-bold tabular-nums" style={{ color: RED }}>
                <bdi dir="ltr">{price}</bdi>
              </p>
            </div>
            <UnitToggle
              compact
              label="EU · US"
              value={us}
              onChange={setUs}
              options={[
                { label: "EU", value: false },
                { label: "US", value: true },
              ]}
            />
          </div>

          <ModelStrip
            photo={model.photo}
            name={t.modelNames[index] ?? null}
            body={model}
            wearsSize={model.wearsSize}
            imperial={us}
          />

          <SizeRow
            size={size}
            modelSize={model.wearsSize}
            onSelect={(next) => {
              setSize(next);
              setDemo(false);
            }}
          />

          <div className="flex flex-col gap-1.5">
            <button
              type="button"
              onClick={() => setDemo(true)}
              className="min-h-11 rounded-full text-base font-bold text-white"
              style={{ background: RED }}
            >
              {t.addToCart} · <bdi dir="ltr">{size}</bdi>
            </button>
            {demo ? (
              <p dir="auto" role="status" className="m-0 rounded-xl bg-paper px-3 py-2 text-xs font-semibold">
                {t.demoNote}
              </p>
            ) : (
              <p dir="auto" className="m-0 text-xs font-medium text-muted">
                {t.deliveryLine} · {t.fabricLine}
              </p>
            )}
          </div>

          <div className="border-t border-line pt-3">
            <SizeFinder
              model={{ heightCm: model.heightCm, weightKg: model.weightKg, wearsSize: model.wearsSize }}
              imperial={us}
              onApplySize={(next) => {
                setSize(next);
                setDemo(false);
              }}
            />
          </div>
        </div>
      </article>
    </section>
  );
}

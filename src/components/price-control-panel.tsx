import { useEffect, useState } from "react";
import { bfmAdminSettings, bfmAdminSetSettings } from "@/lib/orders/quote/api";

type Setting = {
  key: string;
  group: string;
  label: string;
  unit: string;
  kind: "int" | "enum";
  values?: readonly string[];
  value: number | string | null;
  state: string;
  revision: number | null;
};

/** Exchange rates are stored times 1,000,000; the owner reads and types normal numbers (1520.5). */
const MICRO = 1_000_000;
const shown = (s: Setting) =>
  s.value == null ? "" : s.unit === "micro_iqd" ? String(Number(s.value) / MICRO) : String(s.value);
const stored = (s: Setting, text: string) =>
  s.unit === "micro_iqd"
    ? Math.round(Number(text.replace(",", ".")) * MICRO)
    : s.kind === "int"
      ? Number(text)
      : text;

/**
 * Owner price control (کۆنترۆڵی نرخەکان) inside /dr. Server enforces SUPER_ADMIN on every
 * call; this panel only edits the existing bfm_settings registry (per-kg freight, minimums,
 * IQD exchange rates, customs %, R&L fee, delivery fees). Nothing changes until the owner
 * edits a value and saves; the current IQD rate value itself is left as stored.
 */
export function PriceControlPanel() {
  const [settings, setSettings] = useState<Setting[] | null>(null);
  const [draft, setDraft] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<string>("");
  const [busy, setBusy] = useState(false);

  async function load() {
    const result = (await bfmAdminSettings()) as
      | { settings: Setting[]; unfilledCount: number }
      | { error: string };
    if ("error" in result) {
      setStatus(result.error);
      return;
    }
    setSettings(result.settings);
    setDraft(
      Object.fromEntries(result.settings.map((s) => [s.key, shown(s)])),
    );
  }
  useEffect(() => {
    void load();
  }, []);

  async function save() {
    if (!settings) return;
    const entries = settings
      .filter((s) => (draft[s.key] ?? "") !== shown(s))
      .map((s) => ({
        key: s.key,
        value: draft[s.key] === "" ? null : stored(s, draft[s.key]),
        expectedRevision: s.revision,
      }));
    if (!entries.length) {
      setStatus("—");
      return;
    }
    setBusy(true);
    const result = (await bfmAdminSetSettings({ data: { entries } })) as
      | { applied: { key: string }[] }
      | { error: string };
    setBusy(false);
    if ("error" in result) {
      setStatus(result.error);
      return;
    }
    setStatus("✓");
    await load();
  }

  const groups = settings ? [...new Set(settings.map((s) => s.group))] : [];
  return (
    <section aria-labelledby="price-control-title" className="flex flex-col gap-3">
      <div>
        <h2 id="price-control-title" className="text-lg leading-tight font-bold">
          کۆنترۆڵی نرخەکان
        </h2>
        <p className="mt-1 text-sm text-muted">
          نرخی کیلۆ، کەمترین کرێ، نرخی دینار و لەسەدەکان بەدڵی خۆتان کەم و زیاد بکەن. نرخی یۆرۆ (1 EUR)
          ڕۆژانە خۆکار نوێ دەبێتەوە؛ ئەگەر لێرە نرخێک بنووسیت، نرخی تۆ بەکاردێت تا بیسڕیتەوە.
        </p>
      </div>
      {settings == null ? (
        <p className="text-sm text-muted">{status || "…"}</p>
      ) : (
        <div className="rl-price-panel">
          {groups.map((group) => (
            <fieldset key={group}>
              <legend className="px-2 text-sm font-bold">{group}</legend>
              <div className="grid gap-3 md:grid-cols-2">
                {settings
                  .filter((s) => s.group === group)
                  .map((s) => (
                    <label key={s.key}>
                      <span dir="auto">
                        {s.unit === "micro_iqd" ? (
                          <>
                            1 {s.key.slice(3)} = ? <small>(IQD)</small>
                          </>
                        ) : (
                          <>
                            {s.label} <small>({s.unit})</small>
                          </>
                        )}
                      </span>
                      {s.kind === "enum" ? (
                        <select
                          value={draft[s.key] ?? ""}
                          onChange={(e) => setDraft({ ...draft, [s.key]: e.target.value })}
                        >
                          <option value="">—</option>
                          {(s.values ?? []).map((v) => (
                            <option key={v} value={v}>
                              {v}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <input
                          inputMode={s.unit === "micro_iqd" ? "decimal" : "numeric"}
                          dir="ltr"
                          value={draft[s.key] ?? ""}
                          onChange={(e) => setDraft({ ...draft, [s.key]: e.target.value })}
                        />
                      )}
                    </label>
                  ))}
              </div>
            </fieldset>
          ))}
          <div className="flex items-center gap-3">
            <button
              type="button"
              disabled={busy}
              onClick={() => void save()}
              className="inline-flex min-h-11 items-center rounded-full bg-[var(--rl-owner-red,#c40308)] px-6 font-bold text-white disabled:opacity-60"
            >
              پاشەکەوت بکە
            </button>
            {status ? <span role="status">{status}</span> : null}
          </div>
        </div>
      )}
    </section>
  );
}

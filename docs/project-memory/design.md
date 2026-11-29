# Design and brand

Authoritative rules: [AGENTS.md](../../AGENTS.md) "DESIGN SYSTEM RULES". Implementation detail:
[DEPLOY.md](../../DEPLOY.md) "Brand logo", "Brand typography", "Layout lock". Redesign history: [docs/redesign/](../redesign/README.md).

## Never change
- **Logo**: owner-supplied red/white R&L artwork, source `public/rl-logo.png`; derived `rl-mark-168.webp`, favicons, icons, `og.jpg`. Only cropped/resized, never redrawn, mirrored or paired with a wordmark. New art ships under a new filename and a bumped `sw.js` `VERSION`.
- Red is an **accent only**: `--rl-brand #dd0303` (buttons), `--rl-accent #b80000` (text/links/focus). White/off-white surfaces, near-black text.
- Slogan: "MOVE SMART. DELIVER FAST."

## System
- Tokens: `src/styles/tokens.css` (semantic colour light/dark, spacing 8px grid, radius, motion), type scale in `src/styles.css`, components in `src/styles/design-system.css`, primitives in `src/components/ui.tsx`. Browse at `/_design`.
- Buttons: one `.rl-button` primitive with `data-variant` primary|secondary|ghost|danger.
- Fonts (self-hosted, `font-display: swap`): Noto Sans Arabic for ckb/ar/fa (Vazirmatn fallback), Inter subsets for Latin and numbers. Western digits everywhere.
- Direction: `<html dir="rtl">` always; `lang` follows locale; `data-textdir` carries the language's text direction. CSS logical properties only; directional icons flip.
- Motion 150–250 ms, respects `prefers-reduced-motion`. Full dark mode; theme applied before first paint (`src/lib/appearance-script.ts`, CSP hash tested).

## Layout lock
Breakpoints phone <768 · tablet 768–1023 · laptop ≥1024; content max 1200px; gutters 16/24/32.
Guards: `src/lib/layout-lock.test.ts` (in `npm test`) and `tests/layout/` Playwright (Chromium + WebKit; Firefox for `premium.spec.ts` only) with screenshot baselines in `tests/layout/__screenshots__/`.
**A baseline change is a design change.** Re-render only in the official image (CI workflow `update_baselines`, or `npm run test:layout:update`), never from a local browser.

## Header and category strip (phones/tablets, 2026-10-12, PR #78, live as `2e724d37`)
Below 1024px the header is one 64px brand-red row (menu, logo, search button, language, account) and the ten primary categories sit directly under it as a horizontally scrollable strip (`CategoryStrip` in `components/site-header.tsx`): icon above a two-line label, active category from `?cat=` (soft tile + 3px red underline), `food` visible but not a link, "More" opens the menu sheet. The search button focuses the existing (visually hidden) field in the same tap. Desktop header row and mega menu are unchanged. Owner reference: chat screenshot 2026-10-12. Label box is a fixed two lines with one line height for every script so pages sit at the same height in every language.

## Content rules that affect design
- No fake data (prices, ratings, stock, reviews, delivery promises). Catalogue photos are labelled examples.
- Store/brand logos keep a visible "not an official partner" note.

## Shipping separation (source change pending release, 2026-10-12)

`components/shipping-page.tsx` and `styles/shipping.css` own the `/quote` presentation. `components/bazaar-page.tsx` owns the store catalogue. Shipping forms and tracking are no longer embedded in the homepage; its shopping/shipping buttons navigate to separate routes. The full quote uses route/package/options sections, stacked mobile cards and a sticky desktop input column. Pricing logic and brand assets are unchanged. See [verification report](../redesign/shipping-separation.md).

## R&L AI ownership and verification — 2026-10-13

AI-scoped white/red restrained cards, existing tokens and official brand; reuse existing Vazirmatn v33.003 variable WOFF2 only inside assistant/image UI. Global Noto/Inter, homepage, header/footer and assets unchanged. Onl…12830 tokens truncated…muted">{noMatches ?? t.empty}</p>
      ) : null}
      {rows && !("error" in rows)
        ? visibleRequests.map((row) => (
            <Link
              key={row.ref}
              to="/account/$ref"
              params={{ ref: row.ref }}
              className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-surface p-4 hover:border-pine"
            >
              <span className="flex min-w-0 flex-col gap-1 text-sm">
                <bdi dir="ltr" className="font-bold">
                  {row.ref}
                </bdi>
                <span className="text-muted">
                  {t.kinds[row.kind] ?? row.kind} · {row.name} · <bdi dir="ltr">{when(row.at)}</bdi>
                </span>
                {row.title ? (
                  <span dir="auto" className="line-clamp-1 break-all">
                    {row.title}
                  </span>
                ) : null}
              </span>
              <StatusBadge status={row.status} t={t} />
            </Link>
          ))
        : null}
    </section>
  );
}

type DetailLike = {
  ref: string;
  kind: string;
  status: string;
  contact: { name: string; phone: string } | null;
  quotes: { status: string }[];
};

/** Quote / status / tracking-event tools shown to staff on the request page. */
export function StaffRequestTools({ request, t }: { request: DetailLike; t: RequestCopy }) {
  const router = useRouter();
  const [message, setMessage] = useState("");
  const inFlight = useRef(false);
  const [amount, setAmount] = useState("");
  const [customs, setCustoms] = useState(false);
  const [days, setDays] = useState("7");
  const [note, setNote] = useState("");
  const [title, setTitle] = useState("");
  const [place, setPlace] = useState("");
  const { lang } = useI18n();
  const tracking = TRACKING_COPY[lang];
  const [occurredAt, setOccurredAt] = useState("");
  const [nextAction, setNextAction] = useState("none");
  const [estimateFrom, setEstimateFrom] = useState("");
  const [estimateTo, setEstimateTo] = useState("");
  const accepted = request.quotes.some((quote) => quote.status === "accepted");
  const canQuote = ["received", "reviewing", "quoted"].includes(request.status);

  async function run(data: Record<string, unknown>) {
    if (inFlight.current) return;
    inFlight.current = true;
    setMessage("");
    try {
      const result = await staffAction({ data: { ...data, ref: request.ref } });
      setMessage("error" in result ? (t.err[String(result.error)] ?? t.err.invalid) : t.done);
      if (!("error" in result)) await router.invalidate();
    } catch {
      setMessage(t.err.unavailable);
    } finally {
      inFlight.current = false;
    }
  }
  function sendQuote(event: FormEvent) {
    event.preventDefault();
    void run({
      action: "quote",
      amountIqd: Number(amount),
      customsIncluded: customs,
      validDays: Number(days),
      note,
    });
  }
  function addEvent(event: FormEvent) {
    event.preventDefault();
    void run({
      action: "event",
      title,
      place,
      occurredAt: occurredAt ? new Date(occurredAt).toISOString() : "",
      nextAction,
      estimateFrom: estimateFrom ? new Date(estimateFrom).toISOString() : null,
      estimateTo: estimateTo ? new Date(estimateTo).toISOString() : null,
    }).then(() => {
      setTitle("");
      setPlace("");
    });
  }

  return (
    <section className="flex flex-col gap-5 rounded-2xl border-2 border-pine/40 bg-surface p-5">
      {request.contact && (request.contact.name || request.contact.phone) ? (
        <p className="text-sm">
          <span className="text-muted">{t.customer}: </span>
          {request.contact.name} · <bdi dir="ltr">{request.contact.phone}</bdi>
        </p>
      ) : null}
      {canQuote ? (
        <form onSubmit={sendQuote} className="grid gap-3 md:grid-cols-2">
          <h3 className="font-bold md:col-span-2">{t.sendQuote}</h3>
          <Field label={t.amount}>
            <input
              className={controlClass}
              dir="ltr"
              inputMode="numeric"
              value={amount}
              onChange={(event) => setAmount(event.target.value.replace(/\D/g, ""))}
              required
            />
          </Field>
          <Field label={t.validDays}>
            <input
              className={controlClass}
              dir="ltr"
              type="number"
              min={1}
              max={30}
              value={days}
              onChange={(event) => setDays(event.target.value)}
            />
          </Field>
          <label className="flex items-center gap-3 text-sm md:col-span-2">
            <input
              type="checkbox"
              className="size-5"
              checked={customs}
              onChange={(event) => setCustoms(event.target.checked)}
            />
            {t.customsIncluded}
          </label>
          <Field label={t.note}>
            <input
              className={controlClass}
              maxLength={500}
              value={note}
              onChange={(event) => setNote(event.target.value)}
            />
          </Field>
          <div className="flex items-end">
            <button type="submit" className={btnPrimary}>
              {t.sendQuote}
            </button>
          </div>
        </form>
      ) : null}
      <div className="flex flex-col gap-2">
        <h3 className="font-bold">{t.setStatus}</h3>
        <div className="flex flex-wrap gap-2">
          {STAFF_STATUSES.filter((status) =>
            staffCanSet(request.status, status, request.kind, accepted),
          ).map((status) => (
            <button
              key={status}
              type="button"
              className={status === "cancelled" ? btnGhost : btnPrimary}
              onClick={() => run({ action: "status", status })}
            >
              {t.statuses[status]}
            </button>
          ))}
        </div>
        {!accepted ? <p className="text-xs text-muted">{t.needsAccept}</p> : null}
      </div>
      <form onSubmit={addEvent} className="grid gap-3 md:grid-cols-2">
        <h3 className="font-bold md:col-span-2">{t.addEvent}</h3>
        <Field label={t.eventTitle}>
          <input
            className={controlClass}
            minLength={3}
            maxLength={120}
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            required
          />
        </Field>
        <Field label={t.eventPlace}>
          <input
            className={controlClass}
            maxLength={80}
            value={place}
            onChange={(event) => setPlace(event.target.value)}
          />
        </Field>
        <Field label={tracking.occurred}>
          <input
            className={controlClass}
            type="datetime-local"
            dir="ltr"
            value={occurredAt}
            required
            onChange={(e) => setOccurredAt(e.target.value)}
          />
        </Field>
        <Field label={tracking.action}>
          <select
            className={controlClass}
            value={nextAction}
            onChange={(e) => setNextAction(e.target.value)}
          >
            {(["none", "wait", "invoice", "contact", "delivery"] as const).map((action) => (
              <option key={action} value={action}>
                {tracking[action]}
              </option>
            ))}
          </select>
        </Field>
        <Field label={tracking.from}>
          <input
            className={controlClass}
            type="datetime-local"
            dir="ltr"
            value={estimateFrom}
            onChange={(e) => setEstimateFrom(e.target.value)}
          />
        </Field>
        <Field label={tracking.to}>
          <input
            className={controlClass}
            type="datetime-local"
            dir="ltr"
            value={estimateTo}
            onChange={(e) => setEstimateTo(e.target.value)}
          />
        </Field>
        <div>
          <button type="submit" className={btnGhost}>
            {t.save}
          </button>
        </div>
      </form>
      {message ? (
        <p role="status" className="text-sm">
          {message}
        </p>
      ) : null}
    </section>
  );
}

import { createFileRoute } from "@tanstack/react-router";
import { seo } from "@/lib/seo";
import { useState, type ReactNode } from "react";
import { btnGhost, btnPrimary, controlClass } from "@/components/field";
import { PageHeader, Shell } from "@/components/shell";
import { SignInGate } from "@/components/sign-in-gate";
import { useI18n } from "@/lib/i18n";
import { viewerState } from "@/lib/viewer/api";
import { iqd, marketCopy } from "@/lib/market-copy";
import { marketAdmin, marketAdminComplianceScan, marketAdminSet } from "@/lib/market/api";
import { staffList } from "@/lib/requests/api";
import { PlatformAdmin } from "@/components/platform-admin";
import { StaffRequestList } from "@/components/staff-requests";
import { Link } from "@tanstack/react-router";
import { ClipboardList, PackageCheck, Search, Store, UsersRound } from "lucide-react";
import { ADMIN_DASHBOARD_COPY } from "@/lib/admin/dashboard-copy";
import { REQUEST_COPY } from "@/lib/requests/copy";
import { when } from "@/lib/requests/format";

export const Route = createFileRoute("/admin")({
  loader: async () => {
    const { state } = await viewerState();
    if (state !== "in") return { gate: state, market: null, orders: null };
    const market = await marketAdmin();
    if ("error" in market) return { gate: null, market, orders: null };
    try {
      const orders = await staffList({ data: {} });
      return { gate: null, market, orders };
    } catch {
      return { gate: null, market, orders: { error: "unavailable" as const } };
    }
  },
  head: () =>
    seo({
      path: "/admin",
      title: "بەڕێوەبەر · R&L",
      description: "بەڕێوەبردنی R&L.",
      noindex: true,
    }),
  component: AdminPage,
});

function AdminPage() {
  const data = Route.useLoaderData();
  if (data.gate || !data.market) return <SignInGate state={data.gate ?? "out"} kicker="R&L" />;
  return <AdminSignedIn initial={{ market: data.market, orders: data.orders }} />;
}

function AdminSignedIn({
  initial,
}: {
  initial: {
    market: Awaited<ReturnType<typeof marketAdmin>>;
    orders: Awaited<ReturnType<typeof staffList>> | null;
  };
}) {
  const { lang } = useI18n();
  const t = marketCopy(lang);
  const dashboard = ADMIN_DASHBOARD_COPY[lang];
  const requestText = REQUEST_COPY[lang];
  const [market, setMarket] = useState(initial.market);
  const [scan, setScan] = useState<Awaited<ReturnType<typeof marketAdminComplianceScan>> | null>(
    null,
  );
  const [scanning, setScanning] = useState(false);
  const [dashboardSearch, setDashboardSearch] = useState("");
  const [platformResource, setPlatformResource] = useState("products");
  if ("error" in market) {
    return (
      <Shell>
        <PageHeader kicker="R&L" title={t.admin} lede={t.forbidden} />
      </Shell>
    );
  }
  async function act(input: Record<string, unknown>) {
    await marketAdminSet({ data: input });
    setMarket(await marketAdmin());
  }
  async function runScan() {
    setScanning(true);
    try {
      setScan(await marketAdminComplianceScan());
      setMarket(await marketAdmin());
    } finally {
      setScanning(false);
    }
  }
  const query = dashboardSearch.trim().toLowerCase();
  const matches = (...values: (string | number | null | undefined)[]) =>
    !query ||
    values.some((value) =>
      String(value ?? "")
        .toLowerCase()
        .includes(query),
    );
  const pendingReviews = market.pendingReviews.filter((row) => matches(row.rating, row.body));
  const pendingRoles = market.pendingRoles.filter((row) =>
    matches(row.displayName, row.role, row.city),
  );
  const pendingProducts = market.pendingProducts.filter((row) =>
    matches(row.slug, row.nameKu, row.nameEn, row.brand, ...(row.review ?? [])),
  );
  const pendingOffers = market.pendingOffers.filter((row) =>
    matches(row.slug, row.nameKu, row.price),
  );
  const openReports = market.openReports.filter((row) => matches(row.subject, row.body));
  const latestRequests =
    initial.orders && !("error" in initial.orders)
      ? initial.orders.requests.filter((row) =>
          matches(row.ref, row.kind, row.status, row.name, row.title),
        )
      : [];
  return (
    <Shell>
      <PageHeader kicker="R&L" title={t.admin} lede={dashboard.lede} />
      <div className="page flex flex-col gap-8 py-8">
        <section aria-labelledby="admin-overview-title" className="flex flex-col gap-4">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 id="admin-overview-title" className="text-xl leading-tight font-bold">
                {dashboard.overview}
              </h2>
              <p className="mt-1 text-sm text-muted">{dashboard.overviewLede}</p>
            </div>
            <a className={`${btnGhost} text-sm`} href="#admin-queues">
              {dashboard.queues}
            </a>
          </div>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-4">
            <StatCard
              icon={<UsersRound aria-hidden="true" />}
              label={dashboard.activeUsers}
              value={market.summary.activeUsers}
            />
            <StatCard
              icon={<Store aria-hidden="true" />}
              label={dashboard.approvedSellers}
              value={market.summary.approvedSellers}
            />
            <StatCard
              icon={<PackageCheck aria-hidden="true" />}
              label={dashboard.publishedProducts}
              value={market.summary.publishedProducts}
            />
            <StatCard
              icon={<ClipboardList aria-hidden="true" />}
              label={dashboard.pendingActions}
              value={market.summary.pendingActions}
              href="#admin-queues"
              emphasis
            />
          </div>
        </section>

        <label className="flex max-w-2xl flex-col gap-2 text-sm">
          <span className="font-medium">{dashboard.searchLabel}</span>
          <span className="relative">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute start-4 top-1/2 size-5 -translate-y-1/2 text-muted"
            />
            <input
              className={`${controlClass} ps-12`}
              type="search"
              value={dashboardSearch}
              onChange={(event) => setDashboardSearch(event.target.value)}
              placeholder={dashboard.searchPlaceholder}
              autoComplete="off"
            />
          </span>
          <span className="text-xs text-muted">{dashboard.searchHint}</span>
        </label>

        <section
          id="admin-queues"
          aria-labelledby="admin-queues-title"
          className="flex flex-col gap-4"
        >
          <div>
            <h2 id="admin-queues-title" className="text-xl leading-tight font-bold">
              {dashboard.queues}
            </h2>
            <p className="mt-1 text-sm text-muted">{dashboard.queuesLede}</p>
          </div>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
            <QueueJump
              href="#admin-roles"
              label={dashboard.sellerRequests}
              value={market.summary.queueCounts.roles}
            />
            <QueueJump
              href="#admin-products"
              label={dashboard.productsToReview}
              value={market.summary.queueCounts.products}
            />
            <QueueJump
              href="#admin-offers"
              label={dashboard.offersToReview}
              value={market.summary.queueCounts.offers}
            />
            <QueueJump
              href="#admin-reviews"
              label={dashboard.reviewsToReview}
              value={market.summary.queueCounts.reviews}
            />
            <QueueJump
              href="#admin-reports"
              label={dashboard.openReports}
              value={market.summary.queueCounts.reports}
            />
            <QueueJump
              href="#admin-requests"
              label={dashboard.receivedRequests}
              value={market.summary.queueCounts.requests}
            />
            {market.superAdmin ? (
              <button
                type="button"
                className={`${btnGhost} min-h-20 justify-between text-start`}
                onClick={() => {
                  setPlatformResource("users");
                  document.getElementById("admin-platform")?.scrollIntoView({ behavior: "smooth" });
                }}
              >
                <span>{dashboard.addUser}</span>
                <UsersRound aria-hidden="true" className="size-5 shrink-0 text-brand" />
              </button>
            ) : null}
          </div>
        </section>

        <section aria-labelledby="admin-latest-title" className="flex flex-col gap-3">
          <div className="flex items-center justify-between gap-3">
            <h2 id="admin-latest-title" className="text-xl leading-tight font-bold">
              {dashboard.latestRequests}
            </h2>
            <a className={`${btnGhost} text-sm`} href="#admin-requests">
              {dashboard.allRequests}
            </a>
          </div>
          {latestRequests.length > 0 ? (
            <div className="overflow-hidden rounded-2xl border border-line bg-surface">
              {latestRequests.slice(0, 5).map((row) => (
                <Link
                  key={row.ref}
                  to="/account/$ref"
                  params={{ ref: row.ref }}
                  className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 border-b border-line p-4 last:border-b-0 hover:bg-paper"
                >
                  <span className="flex min-w-0 flex-col gap-1 text-sm">
                    <bdi dir="ltr" className="font-bold">
                      {row.ref}
                    </bdi>
                    <span className="truncate text-muted">
                      {requestText.kinds[row.kind] ?? row.kind} · {row.name}
                    </span>
                  </span>
                  <span className="text-end text-xs text-muted">
                    {requestText.statuses[row.status] ?? row.status}
                    <span className="mt-1 block" dir="ltr">
                      {when(row.at)}
                    </span>
                  </span>
                </Link>
              ))}
            </div>
          ) : (
            <p className="rounded-2xl border border-line bg-surface p-4 text-sm text-muted">
              {query ? dashboard.noMatches : dashboard.noRequests}
            </p>
          )}
        </section>

        <div className="flex flex-col gap-8">
          <Section
            id="admin-reviews"
            title={t.reviews}
            count={market.summary.queueCounts.reviews}
            limited={market.summary.queueCounts.reviews > market.pendingReviews.length}
            note={dashboard.limitedList}
          >
            {pendingReviews.length === 0 ? (
              <EmptyState text={query ? dashboard.noMatches : dashboard.queueEmpty} />
            ) : null}
            {pendingReviews.map((row) => (
              <Row key={row.id} label={`${row.rating} · ${row.body}`}>
                <button
                  type="button"
                  className={btnPrimary}
                  onClick={() => act({ kind: "review", id: row.id, status: "approved" })}
                >
                  {t.approve}
                </button>
                <button
                  type="button"
                  className={btnGhost}
                  onClick={() => act({ kind: "review", id: row.id, status: "removed" })}
                >
                  {t.reject}
                </button>
              </Row>
            ))}
          </Section>
          <Section id="admin-roles" title={t.roleSeller} count={market.summary.queueCounts.roles}>
            {pendingRoles.length === 0 ? (
              <EmptyState text={query ? dashboard.noMatches : dashboard.queueEmpty} />
            ) : null}
            {pendingRoles.map((row) => (
              <Row key={row.userId + row.role} label={`${row.displayName} · ${row.role}`}>
                <button
                  type="button"
                  className={btnPrimary}
                  onClick={() =>
                    act({ kind: "role", id: row.userId, role: row.role, status: "approved" })
                  }
                >
                  {t.approve}
                </button>
                <button
                  type="button"
                  className={btnGhost}
                  onClick={() =>
                    act({ kind: "role", id: row.userId, role: row.role, status: "removed" })
                  }
                >
                  {t.reject}
                </button>
              </Row>
            ))}
          </Section>
          <Section
            id="admin-products"
            title={t.marketTitle}
            count={market.summary.queueCounts.products}
          >
            {pendingProducts.length === 0 ? (
              <EmptyState text={query ? dashboard.noMatches : dashboard.queueEmpty} />
            ) : null}
            {pendingProducts.map((row) => (
              <Row
                key={row.slug}
                label={`${row.nameKu} · ${row.brand}${row.review ? ` · ${t.complianceTag}: ${row.review.join(", ")}` : ""}`}
              >
                <button
                  type="button"
                  className={btnPrimary}
                  onClick={() => act({ kind: "product", id: row.slug, status: "approved" })}
                >
                  {t.approve}
                </button>
                <button
                  type="button"
                  className={btnGhost}
                  onClick={() => act({ kind: "product", id: row.slug, status: "removed" })}
                >
                  {t.reject}
                </button>
              </Row>
            ))}
          </Section>
          <Section id="admin-offers" title={t.offers} count={market.summary.queueCounts.offers}>
            {pendingOffers.length === 0 ? (
              <EmptyState text={query ? dashboard.noMatches : dashboard.queueEmpty} />
            ) : null}
            {pendingOffers.map((row) => (
              <Row key={row.id} label={`${row.nameKu} · ${iqd(row.price + row.shipping)}`}>
                <button
                  type="button"
                  className={btnPrimary}
                  onClick={() => act({ kind: "offer", id: row.id, status: "approved" })}
                >
                  {t.approve}
                </button>
                <button
                  type="button"
                  className={btnGhost}
                  onClick={() => act({ kind: "offer", id: row.id, status: "removed" })}
                >
                  {t.reject}
                </button>
              </Row>
            ))}
          </Section>
          <Section
            id="admin-reports"
            title={t.report}
            count={market.summary.queueCounts.reports}
            limited={market.summary.queueCounts.reports > market.openReports.length}
            note={dashboard.limitedList}
          >
            {openReports.length === 0 ? (
              <EmptyState text={query ? dashboard.noMatches : dashboard.queueEmpty} />
            ) : null}
            {openReports.map((row) => (
              <p key={row.id} className="break-words text-sm">
                {row.subject} — {row.body}
              </p>
            ))}
          </Section>
          <Section title={t.complianceTitle}>
            <div>
              <button type="button" className={btnPrimary} disabled={scanning} onClick={runScan}>
                {t.complianceRun}
              </button>
            </div>
            {scan && "error" in scan ? <p className="text-sm text-muted">{t.forbidden}</p> : null}
            {scan && !("error" in scan) ? (
              <div className="flex flex-col gap-2 text-sm" dir="auto">
                <p dir="ltr" className="text-muted">
                  {scan.at} · products {scan.scanned.products} · reviews {scan.scanned.reviews} ·
                  offers {scan.scanned.offers} · roles {scan.scanned.roles}
                </p>
                {scan.blocked.length + scan.review.length === 0 ? <p>{t.complianceNone}</p> : null}
                {(
                  [
                    ["blocked", t.complianceBlocked],
                    ["review", t.complianceReview],
                  ] as const
                ).map(([key, title]) =>
                  scan[key].length ? (
                    <div key={key} className="flex flex-col gap-1">
                      <h3 className="font-bold">
                        {title} ({scan[key].length})
                      </h3>
                      {scan[key].map((item) => (
                        <p key={item.table + item.id} className="break-words">
                          {item.table} · {item.label} ·{" "}
                          {[
                            ...new Set(item.matches.map((m) => `${m.category}: ${m.keyword}`)),
                          ].join(", ")}
                        </p>
                      ))}
                    </div>
                  ) : null,
                )}
              </div>
            ) : null}
          </Section>
          <div id="admin-requests" className="scroll-mt-24">
            <StaffRequestList
              initial={initial.orders}
              searchQuery={dashboardSearch}
              noMatches={dashboard.noMatches}
            />
          </div>
          {market.superAdmin ? (
            <div className="scroll-mt-24">
              <a href="/dr/crm" className={btnGhost}>
                R&amp;L CRM
              </a>
            </div>
          ) : null}
          {market.superAdmin ? (
            <div className="scroll-mt-24">
              <a href="/dr/finance" className={btnGhost}>
                R&amp;L Finance
              </a>
            </div>
          ) : null}
          {market.superAdmin ? (
            <div id="admin-platform" className="scroll-mt-24">
              <PlatformAdmin key={platformResource} initialResource={platformResource} />
            </div>
          ) : null}
        </div>
      </div>
    </Shell>
  );
}

function StatCard({
  icon,
  label,
  value,
  href,
  emphasis = false,
}: {
  icon: ReactNode;
  label: string;
  value: number;
  href?: string;
  emphasis?: boolean;
}) {
  const content = (
    <>
      <span className="flex items-center justify-between gap-3 text-muted">
        <span className="text-sm font-medium">{label}</span>
        <span className={emphasis ? "text-pine" : "text-muted"}>{icon}</span>
      </span>
      <span className="mt-3 block text-3xl leading-none font-bold tabular-nums text-ink" dir="ltr">
        {new Intl.NumberFormat("en-US").format(value)}
      </span>
    </>
  );
  const className = `rounded-2xl border bg-surface p-5 ${emphasis ? "border-pine/40 shadow-sm" : "border-line"}`;
  return href ? (
    <a className={`${className} block transition-colors hover:border-pine/50`} href={href}>
      {content}
    </a>
  ) : (
    <div className={className}>{content}</div>
  );
}

function QueueJump({ href, label, value }: { href: string; label: string; value: number }) {
  return (
    <a
      className="flex min-h-16 items-center justify-between gap-3 rounded-2xl border border-line bg-surface p-4 transition-colors hover:border-pine/40"
      href={href}
    >
      <span className="min-w-0 text-sm font-semibold">{label}</span>
      <span
        className="rounded-full bg-paper px-3 py-1 text-sm font-bold tabular-nums text-ink"
        dir="ltr"
      >
        {new Intl.NumberFormat("en-US").format(value)}
      </span>
    </a>
  );
}

function EmptyState({ text }: { text: string }) {
  return <p className="rounded-2xl border border-line bg-surface p-4 text-sm text-muted">{text}</p>;
}

function Section({
  id,
  title,
  count,
  limited = false,
  note,
  children,
}: {
  id?: string;
  title: string;
  count?: number;
  limited?: boolean;
  note?: string;
  children: ReactNode;
}) {
  return (
    <section id={id} className="scroll-mt-24 flex flex-col gap-3">
      <h2 className="flex items-center justify-between gap-3 text-xl leading-tight font-bold">
        <span>{title}</span>
        {count !== undefined ? (
          <span
            className="rounded-full border border-line bg-surface px-3 py-1 text-sm font-semibold tabular-nums text-muted"
            dir="ltr"
          >
            {new Intl.NumberFormat("en-US").format(count)}
          </span>
        ) : null}
      </h2>
      {limited && note ? <p className="text-xs text-muted">{note}</p> : null}
      {children}
    </section>
  );
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-surface p-4">
      <p className="min-w-0 break-words text-sm">{label}</p>
      <div className="flex flex-wrap gap-2">{children}</div>
    </div>
  );
}

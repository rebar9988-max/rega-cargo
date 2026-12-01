import {
  ArrowUpRight,
  Bell,
  BriefcaseBusiness,
  ChartNoAxesCombined,
  ClipboardList,
  FileText,
  History,
  MessageCircle,
  UsersRound,
  Workflow,
} from "lucide-react";
import { PageHeader, Shell } from "@/components/shell";
import { crmCopy } from "@/lib/crm/copy";
import type { CrmOverview } from "@/lib/crm/types";
import { controlCenterCopy } from "@/lib/crm/control-center-copy";
import { ADMIN_DASHBOARD_COPY } from "@/lib/admin/dashboard-copy";
import { useI18n } from "@/lib/i18n";
import { FinancialCalculator } from "@/components/financial-calculator";

type Metric = { label: string; value: number; href: string };

const number = (value: number, locale: string) =>
  new Intl.NumberFormat(locale, { maximumFractionDigits: 0 }).format(value);

export function BusinessControlCenter({ initial }: { initial: CrmOverview }) {
  const { lang } = useI18n();
  const c = controlCenterCopy(lang);
  const t = crmCopy(lang);
  const admin = ADMIN_DASHBOARD_COPY[lang];

  const metrics: Metric[] = [
    { label: t("kCustomers"), value: initial.customers, href: "/dr/crm#customers" },
    { label: t("kOpenDeals"), value: initial.openDeals, href: "/dr/crm#pipeline" },
    { label: t("kAds"), value: initial.activeAds, href: "/dr/crm#ads" },
    { label: t("kTasks"), value: initial.openTasks, href: "/dr/crm#tasks" },
    { label: t("kTickets"), value: initial.openTickets, href: "/dr/crm#tickets" },
    { label: t("kOverdue"), value: initial.overdue, href: "/dr/crm#invoices" },
    { label: t("kUnread"), value: initial.unread, href: "/dr/crm#notifications" },
  ];
  const requestMetrics: Metric[] = [
    { label: c.allRequests, value: initial.requests.all, href: "/admin#admin-requests" },
    { label: c.newRequests, value: initial.requests.new, href: "/admin#admin-requests" },
    { label: c.pendingRequests, value: initial.requests.pending, href: "/admin#admin-requests" },
    { label: c.activeRequests, value: initial.requests.active, href: "/admin#admin-requests" },
    { label: c.completedRequests, value: initial.requests.completed, href: "/admin#admin-requests" },
    { label: c.cancelledRequests, value: initial.requests.cancelled, href: "/admin#admin-requests" },
    { label: c.activeDeliveries, value: initial.deliveries.active, href: "/admin#admin-requests" },
  ];

  const sections = [
    { key: "requests", label: c.requests, href: "/admin#admin-requests", icon: ClipboardList },
    { key: "businesses", label: t("businesses"), href: "/dr/crm#businesses", icon: BriefcaseBusiness },
    { key: "customers", label: t("customers"), href: "/dr/crm#customers", icon: UsersRound },
    { key: "pipeline", label: t("pipeline"), href: "/dr/crm#pipeline", icon: Workflow },
    { key: "invoices", label: t("invoices"), href: "/dr/crm#invoices", icon: FileText },
    { key: "tickets", label: t("tickets"), href: "/dr/crm#tickets", icon: MessageCircle },
    { key: "analytics", label: t("analytics"), href: "/dr/crm#analytics", icon: ChartNoAxesCombined },
    { key: "notifications", label: t("notifications"), href: "/dr/crm#notifications", icon: Bell },
    { key: "audit", label: t("audit"), href: "/dr/crm#audit", icon: History },
  ];

  return (
    <Shell>
      <FinancialCalculator />
      <PageHeader kicker="R&L" title={c.title} lede={c.lede} />
      <div className="page flex flex-col gap-7 py-6">
        <section aria-labelledby="control-metrics-title" className="flex flex-col gap-3">
          <div className="flex items-end justify-between gap-3">
            <div>
              <h2 id="control-metrics-title" className="text-lg leading-tight font-bold">
                {admin.overview}
              </h2>
              <p className="mt-1 text-sm text-muted">{admin.overviewLede}</p>
            </div>
            <a className="text-sm font-semibold text-brand underline-offset-4 hover:underline" href="/dr/crm#analytics">
              {t("analytics")}
            </a>
          </div>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
            {metrics.map((metric) => (
              <a
                key={metric.label}
                href={metric.href}
                className="group flex min-h-24 min-w-0 flex-col justify-between rounded-2xl border border-line bg-surface/95 p-4 shadow-sm transition-[transform,box-shadow,border-color] duration-200 hover:-translate-y-0.5 hover:border-brand/30 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand motion-reduce:transition-none"
              >
                <span className="flex items-start justify-between gap-2 text-sm text-muted">
                  <span className="min-w-0">{metric.label}</span>
                  <ArrowUpRight aria-hidden="true" className="size-4 shrink-0 text-brand" />
                </span>
                <strong className="text-2xl leading-none font-bold tabular-nums" dir="ltr">
                  {number(metric.value, lang)}
                </strong>
              </a>
            ))}
          </div>
        </section>

        <section aria-labelledby="control-requests-title" className="flex flex-col gap-3">
          <div>
            <h2 id="control-requests-title" className="text-lg leading-tight font-bold">
              {c.requests}
            </h2>
            <p className="mt-1 text-sm text-muted">{admin.overviewLede}</p>
          </div>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
            {requestMetrics.map((metric) => (
              <a
                key={metric.label}
                href={metric.href}
                className="group flex min-h-24 min-w-0 flex-col justify-between rounded-2xl border border-line bg-surface/95 p-4 shadow-sm transition-[transform,box-shadow,border-color] duration-200 hover:-translate-y-0.5 hover:border-brand/30 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand motion-reduce:transition-none"
              >
                <span className="flex items-start justify-between gap-2 text-sm text-muted">
                  <span className="min-w-0">{metric.label}</span>
                  <ArrowUpRight aria-hidden="true" className="size-4 shrink-0 text-brand" />
                </span>
                <strong className="text-2xl leading-none font-bold tabular-nums" dir="ltr">
                  {number(metric.value, lang)}
                </strong>
              </a>
            ))}
          </div>
        </section>

        <section aria-labelledby="control-sections-title" className="flex flex-col gap-3">
          <div>
            <h2 id="control-sections-title" className="text-lg leading-tight font-bold">
              {t("nav")}
            </h2>
            <p className="mt-1 text-sm text-muted">{admin.queuesLede}</p>
          </div>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
            {sections.map(({ key, label, href, icon: Icon }) => (
              <a
                key={key}
                href={href}
                className="group flex min-h-28 min-w-0 flex-col justify-between gap-4 rounded-2xl border border-line bg-surface p-4 shadow-sm transition-[transform,box-shadow,border-color] duration-200 hover:-translate-y-0.5 hover:border-brand/30 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand motion-reduce:transition-none"
              >
                <span className="flex size-10 items-center justify-center rounded-xl bg-paper text-brand shadow-sm">
                  <Icon aria-hidden="true" className="size-5" />
                </span>
                <span className="flex min-w-0 items-center justify-between gap-2 text-sm font-semibold">
                  <span>{label}</span>
                  <ArrowUpRight aria-hidden="true" className="size-4 shrink-0 text-muted group-hover:text-brand" />
                </span>
              </a>
            ))}
          </div>
        </section>

        <section className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-paper/70 p-4">
          <div className="min-w-0">
            <h2 className="text-sm font-bold">{admin.queues}</h2>
            <p className="mt-1 text-sm text-muted">{admin.queuesLede}</p>
          </div>
          <a className="inline-flex min-h-11 items-center rounded-xl bg-brand px-4 text-sm font-semibold text-white shadow-sm transition-shadow hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand" href={`/admin?lang=${lang}#admin-queues`}>
            {c.openAdmin}
          </a>
        </section>
      </div>
    </Shell>
  );
}

import { createFileRoute, redirect } from "@tanstack/react-router";
import { CrmConsole } from "@/components/crm/crm-console";
import { PageHeader, Shell } from "@/components/shell";
import { crmApi } from "@/lib/crm/api";
import { crmCopy } from "@/lib/crm/copy";
import { useI18n } from "@/lib/i18n";
import { seo } from "@/lib/seo";
import { viewerState } from "@/lib/viewer/api";
import type { CrmOverview } from "@/lib/crm/types";
import { FinancialCalculator } from "@/components/financial-calculator";

/**
 * R&L CRM at /dr/crm — owner only. Signed-out visitors are sent to the /dr entrance; a signed-in account that is
 * not the SUPER_ADMIN gets a refusal. Every CRM call is authorised again on the server from database roles.
 */
export const Route = createFileRoute("/dr/crm")({
  loader: async () => {
    const { state } = await viewerState();
    if (state !== "in") throw redirect({ to: "/dr" });
    const result = await crmApi({ data: { op: "overview" } });
    if ("error" in result) return { error: String(result.error), overview: null };
    return { error: null, overview: JSON.parse(result.result) as CrmOverview };
  },
  head: () => seo({ path: "/dr/crm", title: "R&L CRM", description: "R&L CRM", noindex: true }),
  component: CrmPage,
});

function CrmPage() {
  const data = Route.useLoaderData();
  const { lang } = useI18n();
  const t = crmCopy(lang);
  return (
    <Shell>
      {data.overview ? <FinancialCalculator /> : null}
      <PageHeader kicker="R&L" title={t("title")} lede={data.overview ? t("lede") : data.error === "forbidden" ? t("forbidden") : t("unavailable")} />
      {data.overview ? <CrmConsole initial={data.overview} /> : null}
    </Shell>
  );
}

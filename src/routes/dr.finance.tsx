import { createFileRoute, redirect } from "@tanstack/react-router";
import { FinanceConsole } from "@/components/finance/finance-console";
import { FinancialCalculator } from "@/components/financial-calculator";
import { PageHeader, Shell } from "@/components/shell";
import { financeApi } from "@/lib/finance/api";
import { seo } from "@/lib/seo";
import { viewerState } from "@/lib/viewer/api";

export const Route = createFileRoute("/dr/finance")({
  loader: async () => {
    const { state } = await viewerState();
    if (state !== "in") throw redirect({ to: "/dr" });
    const result = await financeApi({ data: { op: "overview" } });
    if ("error" in result) return { error: String(result.error), overview: null };
    return { error: null, overview: JSON.parse(result.result) as { accounts: Record<string, unknown>[]; balances: Record<string, unknown>[]; recent: Record<string, unknown>[]; transactionCount: number; closures: Record<string, unknown>[] } };
  },
  head: () => seo({ path: "/dr/finance", title: "R&L Finance", description: "R&L Finance", noindex: true }),
  component: FinancePage,
});

function FinancePage() {
  const data = Route.useLoaderData();
  return <Shell>{data.overview ? <FinancialCalculator /> : null}<PageHeader kicker="R&L · FINANCE" title="بەڕێوەبردنی دارایی" lede={data.error === "forbidden" ? "تەنها خاوەن مۆڵەتی بەکارهێنانی ئەم بەشەی هەیە." : "کاشێر، والێت، تۆماری مامەڵە و تەسفیەی مانگانە."} />{data.overview ? <FinanceConsole initial={data.overview} /> : <div className="page py-8" role="alert">{data.error === "forbidden" ? "دەستگەیشتنت بە ئەم بەشە نییە" : "بەشی دارایی ئێستا بەردەست نییە"}</div>}</Shell>;
}

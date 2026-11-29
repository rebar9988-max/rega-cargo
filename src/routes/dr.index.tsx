import { createFileRoute } from "@tanstack/react-router";
import { BusinessControlCenter } from "@/components/business-control-center";
import { EmailSignIn } from "@/components/email-sign-in";
import { PageHeader, Shell } from "@/components/shell";
import { useI18n } from "@/lib/i18n";
import { adminSignInCopy } from "@/lib/admin/sign-in-copy";
import { crmApi } from "@/lib/crm/api";
import { crmCopy } from "@/lib/crm/copy";
import { controlCenterCopy } from "@/lib/crm/control-center-copy";
import type { CrmOverview } from "@/lib/crm/types";
import { seo } from "@/lib/seo";
import { viewerState } from "@/lib/viewer/api";

/**
 * The administrative entrance. An approved administrator signs in with a code sent to the
 * address already verified on their account — no invitation link, and no password, which
 * accounts created through email sign-in do not have. An authenticated owner sees the control
 * center here; approved staff keep their existing /admin workspace.
 *
 * The server decides everything: `/api/auth/rl-admin/*` issues a code only for an approved,
 * verified, enabled administrative account, answers the same for every other address, and
 * opens a session for nobody else. This page only shows the form.
 */
export const Route = createFileRoute("/dr/")({
  loader: async () => {
    const { state } = await viewerState();
    if (state !== "in") return { state, overview: null, error: null };
    try {
      const result = await crmApi({ data: { op: "overview" } });
      if ("error" in result) return { state, overview: null, error: String(result.error) };
      return { state, overview: JSON.parse(result.result) as CrmOverview, error: null };
    } catch {
      return { state, overview: null, error: "unavailable" };
    }
  },
  head: () => seo({ path: "/dr", title: "R&L", description: "R&L", noindex: true }),
  component: AdminEntranceOrDashboard,
});

function AdminEntranceOrDashboard() {
  const data = Route.useLoaderData();
  const { lang } = useI18n();
  const t = adminSignInCopy(lang);
  const crm = crmCopy(lang);
  const control = controlCenterCopy(lang);
  if (data.overview) return <BusinessControlCenter initial={data.overview} />;
  if (data.state === "in") {
    const denied = data.error === "forbidden";
    return (
      <Shell>
        <PageHeader kicker="R&L" title={crm("title")} lede={crm(denied ? "forbidden" : "unavailable")} />
        {denied ? (
          <div className="page py-6">
            <a className="inline-flex min-h-11 items-center rounded-xl border border-line bg-surface px-4 text-sm font-semibold" href={`/admin?lang=${lang}`}>
              {control.openAdmin}
            </a>
          </div>
        ) : null}
      </Shell>
    );
  }
  return (
    <Shell>
      <PageHeader kicker="R&L" title={t.title} lede={t.lede} />
      <section className="mx-auto flex max-w-lg flex-col gap-5 px-[var(--gutter)] py-10">
        <EmailSignIn
          endpoint="rl-admin"
          sentToLabel={t.sentTo}
          onUser={() => window.location.assign(`/dr?lang=${lang}`)}
        />
      </section>
    </Shell>
  );
}

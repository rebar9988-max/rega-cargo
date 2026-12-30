import { createFileRoute } from "@tanstack/react-router";
import { seo } from "@/lib/seo";
import { AiPage } from "@/components/ai-page";
import { loadRateView } from "@/lib/fx/api";
import { RateProvider } from "@/lib/fx/context";

export const Route = createFileRoute("/ai")({
  loader: () => loadRateView(),
  head: ({ match }) =>
    seo({
      lang: match.context.initialLang,
      path: "/ai",
      title: "R&L AI",
      description: "ناسینەوەی کاڵا بە وێنە لەگەڵ R&L AI.",
      noindex: true,
    }),
  component: AiRoute,
});

function AiRoute() {
  return (
    <RateProvider value={Route.useLoaderData()}>
      <AiPage />
    </RateProvider>
  );
}

import { createFileRoute, Outlet } from "@tanstack/react-router";

/** Layout of the administrative entrance `/dr` (sign-in) and the owner's CRM `/dr/crm`. */
export const Route = createFileRoute("/dr")({
  component: () => <Outlet />,
});

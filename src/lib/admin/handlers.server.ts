import type { Sql } from "../db";
import { MarketError } from "../market";
import { adminResource, type ResourceSpec } from "./resource.server";
import { requireSuperAdmin } from "../auth/authority.server";
import { identityAdminResources } from "../auth/admin-resources.server";
import { marketAdminResources } from "../market/admin-resources.server";
import { orderAdminResources } from "../orders/admin-resources.server";
import { deliveryAdminResources } from "../delivery/admin-resources.server";
import { trackingAdminResources } from "../tracking/admin-resources.server";
import { settingsAdminResources } from "./settings.server";
const resources = {
  ...marketAdminResources,
  ...orderAdminResources,
  ...deliveryAdminResources,
  ...trackingAdminResources,
  ...identityAdminResources,
  ...settingsAdminResources,
};
const isModelColumn = (name: string) => name.startsWith("model_");

function withoutModelColumns(spec: ResourceSpec): ResourceSpec {
  return {
    ...spec,
    columns: spec.columns.filter((name) => !isModelColumn(name)),
    async prepare(sql, actor, data, current, operation) {
      const next = spec.prepare ? await spec.prepare(sql, actor, data, current, operation) : data;
      return Object.fromEntries(Object.entries(next).filter(([name]) => !isModelColumn(name)));
    },
  };
}

export async function managePlatform(sql: Sql, actor: string, input: Record<string, unknown>) {
  await requireSuperAdmin(sql, actor);
  if (input.resource === "audit" && input.operation === "list") {
    // Same page size and offset rules as every other resource, so the editor's pager
    // actually moves through the history instead of re-reading the newest page. `id`
    // breaks ties, so entries written in the same instant cannot repeat or go missing
    // between pages.
    const offset = Number(input.offset ?? 0);
    if (!Number.isInteger(offset) || offset < 0 || offset > 100000)
      throw new MarketError("invalid");
    return {
      rows: await sql`select id, actor_id, module, resource, resource_id, action, fields, created_at
        from platform_audit_log order by created_at desc, id desc limit 50 offset ${offset}`,
      keys: ["id"],
    };
  }
  const resource = typeof input.resource === "string" ? input.resource : "";
  const spec = Object.hasOwn(resources, resource)
    ? resources[resource as keyof typeof resources]
    : null;
  if (!spec) throw new MarketError("invalid");
  try {
    return await adminResource(sql, actor, resource, spec, input);
  } catch (error) {
    // A database without the optional model columns (migration 0023) can still manage products.
    if (resource !== "products" || (error as { code?: unknown } | null)?.code !== "42703")
      throw error;
    return adminResource(sql, actor, resource, withoutModelColumns(spec), input);
  }
}

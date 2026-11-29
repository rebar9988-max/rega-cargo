import type { Sql } from "../db.ts";
import { requireSuperAdmin } from "../auth/authority.server.ts";
import { isEntityKey, statusesOf } from "./config.ts";
import { JOBS, recentRuns, runAll, runJob, schedulerState } from "./automation.server.ts";
import type { JobName } from "./automation.server.ts";
import { pageOf } from "./rules.ts";
import { CrmError, analytics, auditAction, deleteEntity, getEntity, listAudit, listBusinesses, listEntity, listNotifications, listReports, markAllRead, markRead, moveDeal, overview, pipelineBoard, saveEntity } from "./service.server.ts";

const str = (v: unknown, max = 200) => (typeof v === "string" && v.length <= max ? v : "");

/**
 * The single owner-only entry of the CRM console. Authority is read from the database on every call (never from the
 * client), the operation set is closed, and entity/table names are validated against the registry.
 */
export async function manageCrm(sql: Sql, actor: string, input: Record<string, unknown>): Promise<unknown> {
  await requireSuperAdmin(sql, actor);
  const op = str(input.op, 40);
  const entityName = str(input.entity, 20);
  const entity = isEntityKey(entityName) ? entityName : null;
  const page = pageOf(String(input.page ?? "1"));
  switch (op) {
    case "overview":
      return { ...(await overview(sql)), scheduler: await schedulerState(sql) };
    case "list": {
      if (!entity) throw new CrmError("invalid");
      const status = str(input.status, 40);
      if (status && !statusesOf(entity).includes(status)) throw new CrmError("invalid");
      return { ...(await listEntity(sql, entity, { page, status: status || undefined, q: str(input.q, 80).trim() || undefined })), statuses: statusesOf(entity) };
    }
    case "get":
      if (!entity) throw new CrmError("invalid");
      return { row: await getEntity(sql, entity, str(input.id, 80)) };
    case "save": {
      if (!entity) throw new CrmError("invalid");
      const values = input.values && typeof input.values === "object" && !Array.isArray(input.values) ? (input.values as Record<string, unknown>) : {};
      const id = str(input.id, 80);
      return await saveEntity(sql, actor, entity, id || null, values);
    }
    case "delete":
      if (!entity) throw new CrmError("invalid");
      await deleteEntity(sql, actor, entity, str(input.id, 80));
      return { ok: true };
    case "move":
      await moveDeal(sql, actor, str(input.id, 80), str(input.stage, 20));
      return { ok: true };
    case "board":
      return { deals: await pipelineBoard(sql), stages: statusesOf("deals") };
    case "businesses":
      return await listBusinesses(sql, page);
    case "analytics":
      return await analytics(sql);
    case "reports":
      return { reports: await listReports(sql) };
    case "automation":
      return { runs: await recentRuns(sql), scheduler: await schedulerState(sql), jobs: JOBS };
    case "runJob": {
      const job = JOBS.find((j) => j === input.job) as JobName | undefined;
      if (!job) throw new CrmError("invalid");
      const outcome = await runJob(sql, job, new Date(), { force: true });
      await auditAction(sql, actor, "CrmJob", outcome.runKey, "run", [job, outcome.status]);
      return { outcome };
    }
    case "runAll": {
      const outcomes = await runAll(sql);
      await auditAction(sql, actor, "CrmJob", "all", "run", [`${outcomes.length}`]);
      return { outcomes };
    }
    case "generateReports": {
      const outcomes = [] as unknown[];
      for (const job of ["reports.daily", "reports.weekly", "reports.monthly"] as const) outcomes.push(await runJob(sql, job));
      await auditAction(sql, actor, "CrmReport", "manual", "run", []);
      return { outcomes };
    }
    case "notifications":
      return await listNotifications(sql, page);
    case "markRead":
      await markRead(sql, str(input.id, 80));
      return { ok: true };
    case "markAllRead":
      await markAllRead(sql);
      return { ok: true };
    case "audit":
      return await listAudit(sql, page);
    default:
      throw new CrmError("invalid");
  }
}


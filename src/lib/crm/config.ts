/**
 * R&L CRM — entity registry (pure, no database access). One definition drives the list page, the form, the
 * validation and the server action of every record type, so no section can drift from another.
 */

export const ENTITY_KEYS = ["customers", "deals", "ads", "invoices", "tasks", "tickets"] as const;
export type EntityKey = (typeof ENTITY_KEYS)[number];

export type FieldType = "text" | "email" | "textarea" | "select" | "money" | "date" | "datetime";
export type FieldDef = {
  name: string;
  type: FieldType;
  required?: boolean;
  max?: number;
  /** Allowed values of a select. The first one is the default of a new record. */
  options?: readonly string[];
};
export type EntityDef = {
  key: EntityKey;
  /** Database table (closed list: never taken from client input). */
  table: "crm_customers" | "crm_deals" | "crm_ads" | "crm_invoices" | "crm_tasks" | "crm_tickets";
  /** Audit `entity` value. */
  auditEntity: string;
  /** Column that carries the record's label (searched and shown first). */
  titleField: string;
  /** Column holding the workflow status/stage, filtered in the list. */
  statusField: string;
  fields: readonly FieldDef[];
  /** Fields shown on a list row, after the title. */
  columns: readonly string[];
};

export const CUSTOMER_STATUS = ["lead", "active", "inactive"] as const;
export const DEAL_STAGES = ["lead", "qualified", "proposal", "negotiation", "won", "lost"] as const;
export const AD_STATUS = ["draft", "active", "paused", "expired"] as const;
export const INVOICE_STATUS = ["draft", "sent", "paid", "overdue", "void"] as const;
export const TASK_STATUS = ["open", "done"] as const;
export const TICKET_STATUS = ["open", "pending", "resolved", "closed"] as const;
export const TICKET_PRIORITY = ["normal", "low", "high"] as const;
export const CURRENCIES = ["EUR", "USD", "IQD"] as const;

export const ENTITIES: Record<EntityKey, EntityDef> = {
  customers: {
    key: "customers", table: "crm_customers", auditEntity: "CrmCustomer", titleField: "name", statusField: "status",
    fields: [
      { name: "name", type: "text", required: true, max: 160 },
      { name: "email", type: "email", max: 200 },
      { name: "phone", type: "text", max: 40 },
      { name: "company", type: "text", max: 160 },
      { name: "status", type: "select", options: CUSTOMER_STATUS },
      { name: "notes", type: "textarea", max: 2000 },
    ],
    columns: ["company", "email", "phone"],
  },
  deals: {
    key: "deals", table: "crm_deals", auditEntity: "CrmDeal", titleField: "title", statusField: "stage",
    fields: [
      { name: "title", type: "text", required: true, max: 160 },
      { name: "customerId", type: "text", max: 40 },
      { name: "stage", type: "select", options: DEAL_STAGES },
      { name: "valueCents", type: "money" },
      { name: "currency", type: "select", options: CURRENCIES },
      { name: "expectedCloseAt", type: "date" },
      { name: "notes", type: "textarea", max: 2000 },
    ],
    columns: ["valueCents", "expectedCloseAt"],
  },
  ads: {
    key: "ads", table: "crm_ads", auditEntity: "CrmAd", titleField: "title", statusField: "status",
    fields: [
      { name: "title", type: "text", required: true, max: 160 },
      { name: "customerId", type: "text", max: 40 },
      { name: "productSlug", type: "text", max: 120 },
      { name: "status", type: "select", options: AD_STATUS },
      { name: "startsAt", type: "date" },
      { name: "endsAt", type: "date" },
      { name: "budgetCents", type: "money" },
      { name: "currency", type: "select", options: CURRENCIES },
      { name: "notes", type: "textarea", max: 2000 },
    ],
    columns: ["startsAt", "endsAt", "budgetCents"],
  },
  invoices: {
    key: "invoices", table: "crm_invoices", auditEntity: "CrmInvoice", titleField: "number", statusField: "status",
    fields: [
      { name: "number", type: "text", required: true, max: 40 },
      { name: "customerId", type: "text", max: 40 },
      { name: "dealId", type: "text", max: 40 },
      { name: "status", type: "select", options: INVOICE_STATUS },
      { name: "amountCents", type: "money" },
      { name: "currency", type: "select", options: CURRENCIES },
      { name: "dueAt", type: "date" },
      { name: "paidAt", type: "date" },
      { name: "notes", type: "textarea", max: 2000 },
    ],
    columns: ["amountCents", "dueAt", "paidAt"],
  },
  tasks: {
    key: "tasks", table: "crm_tasks", auditEntity: "CrmTask", titleField: "title", statusField: "status",
    fields: [
      { name: "title", type: "text", required: true, max: 200 },
      { name: "status", type: "select", options: TASK_STATUS },
      { name: "dueAt", type: "datetime" },
      { name: "remindAt", type: "datetime" },
      { name: "notes", type: "textarea", max: 2000 },
    ],
    columns: ["dueAt", "remindAt"],
  },
  tickets: {
    key: "tickets", table: "crm_tickets", auditEntity: "CrmTicket", titleField: "subject", statusField: "status",
    fields: [
      { name: "subject", type: "text", required: true, max: 200 },
      { name: "customerId", type: "text", max: 40 },
      { name: "status", type: "select", options: TICKET_STATUS },
      { name: "priority", type: "select", options: TICKET_PRIORITY },
      { name: "body", type: "textarea", max: 4000 },
    ],
    columns: ["priority", "customerId"],
  },
};

export function isEntityKey(value: string): value is EntityKey {
  return (ENTITY_KEYS as readonly string[]).includes(value);
}

/** Allowed values of an entity's status field (the list filter and the pipeline use this). */
export function statusesOf(entity: EntityKey): readonly string[] {
  const def = ENTITIES[entity];
  return def.fields.find((f) => f.name === def.statusField)?.options ?? [];
}

/** CRM sections in navigation order; the current one lives in the URL hash of /dr/crm. */
export const SECTIONS = ["overview", "businesses", "customers", "pipeline", "ads", "invoices", "tasks", "automation", "analytics", "tickets", "notifications", "audit"] as const;
export type SectionKey = (typeof SECTIONS)[number];
export const isSection = (value: unknown): value is SectionKey => (SECTIONS as readonly string[]).includes(value as string);

/** camelCase field name -> snake_case column. */
export const columnOf = (name: string) => name.replace(/[A-Z]/g, (ch) => `_${ch.toLowerCase()}`);

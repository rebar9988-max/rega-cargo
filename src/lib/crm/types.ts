export type CrmOverview = {
  customers: number;
  openDeals: number;
  activeAds: number;
  openTasks: number;
  openTickets: number;
  unread: number;
  overdue: number;
  requests: { all: number; new: number; pending: number; active: number; completed: number; cancelled: number };
  deliveries: { all: number; pending: number; active: number; completed: number; cancelled: number };
  pipeline: { currency: string; cents: number }[];
  paid: { currency: string; cents: number }[];
  unpaid: { currency: string; cents: number }[];
  growth: { month: string; count: number }[];
  scheduler: { lastOkAt: string | null; lastJob: string | null; failed: number; health: "ok" | "stale" | "never" };
};

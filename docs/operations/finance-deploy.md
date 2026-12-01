# R&L finance migration and rollback

Migration `0022_rl_finance_ledger.sql` only creates finance-owned tables, indexes, functions, and triggers. It does not update or delete existing marketplace, delivery, CRM, role, or customer data. It installs no payment processor and calls no paid service.

## Before production activation

1. Run the R&L identity guard, typecheck, complete test suite, lint, production build, release readiness checks, and CI on the review branch.
2. Confirm a fresh, no-compute Neon backup branch from the production branch is available and record its branch ID. Never run this migration against another project or branch.
3. Confirm the production Worker is still the expected `rega-cargo` Worker and that the production database is the R&L `cargo` database through read-only checks.
4. Merge only after required CI is green. Workers Builds on `main` owns production deployment.
5. Apply the additive migration only after a successful backup and verify `_migrations` plus finance schema objects on the production branch. First owner request may provision it lazily after server-side `SUPER_ADMIN` authorization.
6. Smoke check `/dr`, `/dr/finance`, owner denial, empty data states, and a read-only reference-rate call. Do not write a live financial transaction as a smoke test.

## Rollback

If the Worker release fails, redeploy the last known-good Worker version. Keep migration `0022` and all journal/audit rows in place; do not drop finance tables or reverse DDL after a real journal has been written. The previous Worker does not use these tables. Restore a backup branch only for a separately reviewed database recovery incident, never as the routine code rollback.

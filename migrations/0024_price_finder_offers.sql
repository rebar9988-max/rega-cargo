-- Price Finder: verified merchant offers on the existing offers table (additive, reversible).
-- Existing seller offers keep currency='IQD' and price_iqd/shipping_iqd as before.
-- Merchant/provider offers may carry their own currency and decimal amounts; a price is
-- only ever shown with its merchant, source and checked-at time. Rollback: drop the
-- added columns and index; no existing data is touched.
alter table offers add column if not exists currency text not null default 'IQD';
alter table offers add column if not exists price_value numeric(12,2);
alter table offers add column if not exists shipping_value numeric(12,2);
alter table offers add column if not exists merchant_name text;
alter table offers add column if not exists product_url text;
alter table offers add column if not exists variant text;
alter table offers add column if not exists source_provider text;
alter table offers add column if not exists price_checked_at timestamptz;
create index if not exists offers_price_finder_idx
  on offers (product_id, status, currency) where status = 'approved';

-- Optional model information for clothing products (WornBy-inspired, owner request 2026-12-17).
-- All columns nullable with no defaults: existing products keep showing no model card
-- until real model data is entered in the admin product editor. No data is invented here.
alter table products add column if not exists model_name text;
alter table products add column if not exists model_height_cm numeric;
alter table products add column if not exists model_bust_cm numeric;
alter table products add column if not exists model_waist_cm numeric;
alter table products add column if not exists model_hip_cm numeric;
alter table products add column if not exists model_weight_kg numeric;
alter table products add column if not exists model_wears_size text;
alter table products add column if not exists model_photo text;

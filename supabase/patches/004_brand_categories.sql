-- 004: let the dashboard choose which product categories each brand belongs to.
-- Adds one column; existing brands and products are not changed. Safe to run more than once.

alter table public.brands
  add column if not exists category_ids uuid[] not null default '{}';

-- make the new column visible to the API right away
notify pgrst, 'reload schema';

-- 006 (2026-12-25): which line of a payment each product was, so giving back a part of the price takes no key away.
-- Also in 005_extension_pros.sql, which waits for its products; either one may run first.
alter table public.order_items add column if not exists item_id text;

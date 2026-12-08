-- 003: one purchase, up to 3 browsers at a time (owner, 2026-12-07: "so people aren't passing it back and forth, and it
-- still works on any computer that they sign into with their extensions"). Run after 002.
-- Each browser that unlocks Pro takes a seat. A seat not seen for 60 days frees itself. A 4th browser is told the
-- purchase is in use; "Move it here" needs the 6-digit code from the buyer's own email, which frees the least recently
-- used seat. Rows are never deleted: a seat that ends gets released_at and why (moved, idle, removed).
create table if not exists public.pro_seats (
  id           uuid primary key default gen_random_uuid(),
  license_id   uuid not null references public.licenses(id) on delete cascade,
  install_id   text not null,
  label        text not null default '',
  first_seen   timestamptz not null default now(),
  last_seen    timestamptz not null default now(),
  released_at  timestamptz,
  released_why text
);
create index if not exists pro_seats_license on public.pro_seats (license_id) where released_at is null;
create unique index if not exists pro_seats_one_active on public.pro_seats (license_id, install_id) where released_at is null;
-- Only the key-status function (service role) reads or writes seats. Admins may look.
alter table public.pro_seats enable row level security;
create policy "admins see seats" on public.pro_seats for select using (public.is_admin());
-- How many browsers one purchase may hold at once, per product.
alter table public.products add column if not exists seats int not null default 3;

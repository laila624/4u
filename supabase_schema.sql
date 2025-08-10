-- Supabase schema for 4U with Admin fields
create table if not exists bookings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  service_id text not null,
  service_name_ar text not null,
  service_name_en text not null,
  date date not null,
  time text not null,
  address text not null,
  notes text,
  qty int not null check (qty > 0),
  price_each numeric not null,
  total numeric not null,
  status text not null default 'pending', -- pending|confirmed|assigned|on_the_way|completed|cancelled
  provider_name text,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

create or replace function set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists bookings_set_updated_at on bookings;
create trigger bookings_set_updated_at
before update on bookings
for each row execute procedure set_updated_at();

alter table bookings enable row level security;

-- Customer policies (example; adjust for your app flows)
create policy "owner can read" on bookings for select using (auth.uid() = user_id);
create policy "owner can insert" on bookings for insert with check (auth.uid() = user_id);
create policy "owner can update own" on bookings for update using (auth.uid() = user_id);

-- Admin policy for service role (backend only). Do not expose service key to browser.
create policy "service role full access" on bookings
for all using (true) with check (true);

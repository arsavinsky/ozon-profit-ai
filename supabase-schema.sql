create extension if not exists pgcrypto;
create table if not exists public.shops (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
  name text not null default 'Ozon магазин', client_id text not null, encrypted_api_key text not null, created_at timestamptz not null default now()
);
create table if not exists public.product_costs (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
  shop_id uuid references public.shops(id) on delete cascade, offer_id text not null, cost numeric(14,2) not null check(cost >= 0), valid_from date not null default current_date,
  unique(shop_id, offer_id, valid_from)
);
create table if not exists public.manual_expenses (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
  shop_id uuid references public.shops(id) on delete cascade, title text not null, category text not null,
  amount numeric(14,2) not null check(amount >= 0), expense_date date not null, allocation text not null default 'once', created_at timestamptz not null default now()
);
create table if not exists public.daily_profit (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
  shop_id uuid references public.shops(id) on delete cascade, profit_date date not null, revenue numeric(14,2) not null default 0,
  ozon_expenses numeric(14,2) not null default 0, cogs numeric(14,2) not null default 0, manual_expenses numeric(14,2) not null default 0,
  tax numeric(14,2) not null default 0, profit numeric(14,2) not null default 0, raw jsonb, unique(shop_id, profit_date)
);
alter table public.shops enable row level security;
alter table public.product_costs enable row level security;
alter table public.manual_expenses enable row level security;
alter table public.daily_profit enable row level security;
create policy "users own shops" on public.shops for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "users own costs" on public.product_costs for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "users own expenses" on public.manual_expenses for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "users own profit" on public.daily_profit for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- TasteMe Smart QR Restaurant Ordering System — Supabase PostgreSQL Schema
-- Run this in your Supabase SQL Editor (https://supabase.com/dashboard)

-- 1. User Profiles (synced with Clerk user IDs)
create table if not exists public.profiles (
  id text primary key, -- Clerk userId (e.g. user_2abc...)
  full_name text not null,
  email text,
  phone text,
  dietary_pref text default 'Pure Veg', -- 'Pure Veg' | 'Spicy Chowpatty'
  avatar_url text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- 2. Orders (QR table ordering + live KDS tracking)
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_code text not null unique, -- e.g. TM-1042
  user_id text references public.profiles(id) on delete set null,
  table_code text not null default 'T05',
  items jsonb not null default '[]'::jsonb,
  total_inr integer not null default 0,
  payment_method text default 'Stripe',
  payment_status text not null default 'unpaid', -- 'unpaid' | 'pending' | 'paid'
  stripe_session_id text,
  paid_at timestamptz,
  status text not null default 'placed', -- 'placed' | 'kds' | 'cooking' | 'ready' | 'served'
  notes text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- 3. Waiter Calls (Support slot one-tap pings)
create table if not exists public.waiter_calls (
  id uuid primary key default gen_random_uuid(),
  user_id text references public.profiles(id) on delete set null,
  table_code text not null,
  reason text not null,
  status text not null default 'pending', -- 'pending' | 'acknowledged' | 'resolved'
  created_at timestamptz default now()
);

-- 4. Feedback & Complaints
create table if not exists public.feedback (
  id uuid primary key default gen_random_uuid(),
  user_id text references public.profiles(id) on delete set null,
  guest_name text,
  table_code text,
  rating integer check (rating >= 1 and rating <= 5),
  category text not null, -- 'Food Quality' | 'Service' | 'Cleanliness' | 'App' | 'Franchise'
  message text not null,
  created_at timestamptz default now()
);

-- Enable Realtime on orders & waiter_calls for live KDS/guest sync
alter publication supabase_realtime add table public.orders;
alter publication supabase_realtime add table public.waiter_calls;

-- Basic RLS policies (adjust as needed for Clerk JWT templates in production)
alter table public.profiles enable row level security;
alter table public.orders enable row level security;
alter table public.waiter_calls enable row level security;
alter table public.feedback enable row level security;

create policy "Allow anon read/write for demo & QR guests" on public.profiles for all using (true) with check (true);
create policy "Allow anon read/write orders" on public.orders for all using (true) with check (true);
create policy "Allow anon read/write waiter_calls" on public.waiter_calls for all using (true) with check (true);
create policy "Allow anon insert/read feedback" on public.feedback for all using (true) with check (true);

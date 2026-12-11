-- Artisan Coffee (Coffee Paradise) Supabase Schema
-- Run this in your Supabase Dashboard -> SQL Editor -> New Query

-- 1. Products table
create table if not exists public.products (
  id text primary key,
  name text not null,
  category text not null,
  price text not null,
  price_value integer not null,
  image text not null,
  description text,
  created_at timestamptz default now()
);

-- 2. Cart items table (session-based)
create table if not exists public.cart_items (
  id bigint generated always as identity primary key,
  session_id text not null default 'default',
  product_id text not null,
  name text not null,
  price text not null,
  price_value integer not null,
  image text not null,
  quantity integer not null default 1,
  created_at timestamptz default now(),
  unique(session_id, product_id)
);

-- 3. Orders table
create table if not exists public.orders (
  id text primary key,
  items jsonb not null,
  total integer not null,
  status text not null default 'confirmed',
  customer_name text not null default 'Guest',
  customer_phone text default '',
  customer_email text default '',
  customer_address text default '',
  customer_city text default '',
  customer_pincode text default '',
  payment_method text not null default 'cod',
  created_at timestamptz default now()
);

-- 4. Reviews table
create table if not exists public.reviews (
  id text primary key,
  name text not null,
  city text not null default 'India',
  avatar text not null default '🙂',
  rating integer not null check (rating >= 1 and rating <= 5),
  text text not null,
  date text not null default 'Just now',
  verified boolean not null default false,
  drink text not null default 'House Blend',
  created_at timestamptz default now()
);

-- Enable Row Level Security (RLS)
alter table public.products enable row level security;
alter table public.cart_items enable row level security;
alter table public.orders enable row level security;
alter table public.reviews enable row level security;

-- Public read/write policies for storefront (adjust for auth later if needed)
create policy "Public read products" on public.products for select using (true);
create policy "Public all cart_items" on public.cart_items for all using (true) with check (true);
create policy "Public all orders" on public.orders for all using (true) with check (true);
create policy "Public read reviews" on public.reviews for select using (true);
create policy "Public insert reviews" on public.reviews for insert with check (true);

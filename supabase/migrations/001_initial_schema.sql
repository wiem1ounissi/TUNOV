-- THE UNKNOWN store schema. Apply in Supabase SQL Editor.
create extension if not exists pgcrypto;

create type public.order_status as enum ('pending','confirmed','processing','shipped','delivered','cancelled');
create type public.payment_method as enum ('cash_on_delivery','online');
create type public.payment_status as enum ('unpaid','pending','paid','failed','refunded');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'customer' check (role in ('customer','admin')),
  created_at timestamptz not null default now()
);

create table public.products (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  description text not null default '',
  price_tnd numeric(10,3) not null check (price_tnd >= 0),
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.product_variants (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  sku text not null unique,
  size text not null,
  color text not null,
  stock integer not null default 0 check (stock >= 0),
  created_at timestamptz not null default now(),
  unique(product_id, size, color)
);

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number bigint generated always as identity unique,
  customer_name text not null,
  phone text not null,
  email text,
  address text not null,
  city text not null,
  notes text,
  payment_method public.payment_method not null,
  payment_status public.payment_status not null default 'unpaid',
  status public.order_status not null default 'pending',
  subtotal_tnd numeric(10,3) not null check (subtotal_tnd >= 0),
  shipping_tnd numeric(10,3) not null default 0 check (shipping_tnd >= 0),
  total_tnd numeric(10,3) not null check (total_tnd >= 0),
  created_at timestamptz not null default now()
);

create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  variant_id uuid not null references public.product_variants(id),
  product_name text not null,
  size text not null,
  color text not null,
  unit_price_tnd numeric(10,3) not null check (unit_price_tnd >= 0),
  quantity integer not null check (quantity > 0)
);

alter table public.profiles enable row level security;
alter table public.products enable row level security;
alter table public.product_variants enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;

-- Public can read active catalogue only.
create policy "public read active products" on public.products for select using (active = true);
create policy "public read variants" on public.product_variants for select using (
  exists (select 1 from public.products p where p.id = product_id and p.active = true)
);

-- Admin policies. Assign role='admin' manually to the owner's profile after creating their Auth account.
create policy "admins manage products" on public.products for all to authenticated
using (exists(select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'))
with check (exists(select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'));
create policy "admins manage variants" on public.product_variants for all to authenticated
using (exists(select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'))
with check (exists(select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'));
create policy "admins read orders" on public.orders for select to authenticated
using (exists(select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'));
create policy "admins update orders" on public.orders for update to authenticated
using (exists(select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'))
with check (exists(select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'));
create policy "admins read order items" on public.order_items for select to authenticated
using (exists(select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'));
create policy "owner reads own profile" on public.profiles for select to authenticated using (id = auth.uid());

-- Checkout must be implemented as a server-side RPC / Edge Function using row locks,
-- server-calculated prices, validated customer details, and an idempotency key.
-- Never let the browser directly decrement stock or submit its own total.

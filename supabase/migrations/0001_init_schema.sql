-- ============================================================================
-- AGLUXE — FULL SUPABASE SCHEMA
-- Stage 1: Admin Dashboard | Stage 2: WhatsApp + AI | Stage 3: Payments,
-- Delivery, Storefront
-- Run as a Supabase migration (recommended) or paste into the SQL editor.
-- Everything here is additive — Stage 2/3 tables reference Stage 1 tables,
-- nothing already shipped gets restructured.
-- ============================================================================

-- ----------------------------------------------------------------------------
-- STAGE 1 — ADMIN DASHBOARD
-- ----------------------------------------------------------------------------

-- One row per authenticated user, linked to Supabase Auth.
create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  role text not null default 'ADMIN'
    check (role in ('OWNER', 'ADMIN', 'SALES_AGENT', 'INVENTORY_MANAGER', 'CUSTOMER_SUPPORT')),
  created_at timestamptz not null default now()
);

create table categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  created_at timestamptz not null default now()
);

create table products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  sku text unique,
  description text,
  category_id uuid references categories(id) on delete set null,

  cost_price numeric(12,2),
  selling_price numeric(12,2) not null,
  discount_price numeric(12,2),

  stock_quantity int not null default 0,
  low_stock_threshold int not null default 5,
  status text not null default 'DRAFT'
    check (status in ('ACTIVE', 'DRAFT', 'OUT_OF_STOCK', 'ARCHIVED')),

  -- jewelry attributes
  material text,
  color text,
  size text,
  length text,
  weight text,
  stone_type text,
  gender text,
  occasion text,
  style text,
  adjustable boolean default false,
  customizable boolean default false,
  warranty text,

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references products(id) on delete cascade,
  storage_path text not null,   -- path inside the product-images bucket
  alt_text text,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

create table inventory_movements (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references products(id) on delete cascade,
  type text not null
    check (type in ('PURCHASE', 'SALE', 'RETURN', 'DAMAGE', 'ADJUSTMENT', 'TRANSFER')),
  quantity int not null,             -- signed: negative for decreases
  previous_quantity int not null,
  new_quantity int not null,
  reason text,
  user_id uuid references profiles(id),
  created_at timestamptz not null default now()
);

create table customers (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  phone text,
  email text,
  address text,
  city text,
  region text,
  notes text,
  preferred_channel text,           -- WHATSAPP / WEBSITE / MANUAL
  created_at timestamptz not null default now()
);

create table orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique,
  customer_id uuid references customers(id) on delete set null,
  source text not null default 'MANUAL'
    check (source in ('WHATSAPP', 'WEBSITE', 'INSTAGRAM', 'WALK_IN', 'MANUAL')),
  status text not null default 'PENDING'
    check (status in ('PENDING', 'CONFIRMED', 'PROCESSING', 'READY', 'DISPATCHED', 'DELIVERED', 'CANCELLED', 'REFUNDED')),

  subtotal numeric(12,2) not null default 0,
  discount numeric(12,2) not null default 0,
  delivery_fee numeric(12,2) not null default 0,
  total numeric(12,2) not null default 0,

  payment_status text not null default 'PENDING'
    check (payment_status in ('PENDING', 'PAID', 'FAILED', 'REFUNDED', 'PARTIALLY_PAID')),

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references orders(id) on delete cascade,
  product_id uuid references products(id) on delete set null,
  product_name text not null,      -- captured at time of purchase
  quantity int not null,
  unit_price numeric(12,2) not null,   -- captured at time of purchase
  total numeric(12,2) not null
);


-- ----------------------------------------------------------------------------
-- STAGE 2 — WHATSAPP + AI
-- ----------------------------------------------------------------------------

create table conversations (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid references customers(id) on delete set null,
  channel text not null default 'WHATSAPP',
  status text not null default 'OPEN'
    check (status in ('OPEN', 'CLOSED')),
  assigned_to uuid references profiles(id),
  ai_enabled boolean not null default true,
  last_message_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references conversations(id) on delete cascade,
  sender_type text not null check (sender_type in ('CUSTOMER', 'AI', 'ADMIN', 'SYSTEM')),
  message_type text not null default 'TEXT',
  content text,
  media_url text,
  metadata jsonb,
  created_at timestamptz not null default now()
);

-- Auditable record of every tool call the AI makes.
create table ai_actions (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid references conversations(id) on delete set null,
  action text not null,             -- e.g. 'search_products', 'create_order'
  input jsonb,
  output jsonb,
  success boolean not null default true,
  created_at timestamptz not null default now()
);

-- The AI's knowledge base — policies, hours, delivery areas, etc.
create table business_settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);


-- ----------------------------------------------------------------------------
-- STAGE 3 — PAYMENTS, DELIVERY, STOREFRONT
-- ----------------------------------------------------------------------------

create table payments (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references orders(id) on delete cascade,
  method text check (method in ('MOBILE_MONEY', 'CARD', 'BANK_TRANSFER', 'CASH', 'PAYMENT_LINK')),
  amount numeric(12,2) not null,
  status text not null default 'PENDING'
    check (status in ('PENDING', 'PAID', 'FAILED', 'REFUNDED', 'PARTIALLY_PAID')),
  provider_reference text,
  created_at timestamptz not null default now()
);

create table deliveries (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references orders(id) on delete cascade,
  address text,
  city text,
  region text,
  phone text,
  delivery_fee numeric(12,2) default 0,
  method text,
  courier text,
  tracking_number text,
  status text not null default 'PENDING'
    check (status in ('PENDING', 'PROCESSING', 'DISPATCHED', 'OUT_FOR_DELIVERY', 'DELIVERED', 'FAILED')),
  created_at timestamptz not null default now()
);

create table customer_addresses (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references customers(id) on delete cascade,
  label text,                       -- "Home", "Office"
  address text not null,
  city text,
  region text,
  is_default boolean default false
);

create table reviews (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid references customers(id) on delete set null,
  product_id uuid not null references products(id) on delete cascade,
  rating int not null check (rating between 1 and 5),
  comment text,
  images text[],
  verified boolean default false,
  created_at timestamptz not null default now()
);

create table discounts (
  id uuid primary key default gen_random_uuid(),
  code text unique,
  type text check (type in ('PERCENTAGE', 'FIXED')),
  value numeric(12,2) not null,
  starts_at timestamptz,
  ends_at timestamptz,
  active boolean default true
);

create table notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references profiles(id) on delete cascade,
  type text not null,               -- NEW_ORDER, LOW_STOCK, NEW_MESSAGE, etc.
  title text not null,
  body text,
  read boolean default false,
  created_at timestamptz not null default now()
);

create table expenses (
  id uuid primary key default gen_random_uuid(),
  category text not null,           -- rent, packaging, transport, etc.
  amount numeric(12,2) not null,
  note text,
  incurred_at date not null default current_date,
  created_at timestamptz not null default now()
);


-- ============================================================================
-- ROW LEVEL SECURITY
-- Stage 1 pattern: authenticated admins/owners get full access, nobody else.
-- Widen individual policies later (e.g. public read on ACTIVE products) —
-- never disable RLS itself.
-- ============================================================================

alter table profiles enable row level security;
alter table categories enable row level security;
alter table products enable row level security;
alter table product_images enable row level security;
alter table inventory_movements enable row level security;
alter table customers enable row level security;
alter table orders enable row level security;
alter table order_items enable row level security;
alter table conversations enable row level security;
alter table messages enable row level security;
alter table ai_actions enable row level security;
alter table business_settings enable row level security;
alter table payments enable row level security;
alter table deliveries enable row level security;
alter table customer_addresses enable row level security;
alter table reviews enable row level security;
alter table discounts enable row level security;
alter table notifications enable row level security;
alter table expenses enable row level security;

-- Helper: is the current user an admin or owner?
create or replace function is_admin()
returns boolean
language sql
security definer
stable
as $$
  select exists (
    select 1 from profiles
    where id = auth.uid() and role in ('OWNER', 'ADMIN')
  );
$$;

-- Repeat this pattern per table for Stage 1 (shown once here as the template;
-- apply to categories, products, product_images, inventory_movements,
-- customers, orders, order_items the same way).
create policy "Admins have full access to profiles"
  on profiles for all
  using (is_admin())
  with check (is_admin());

create policy "Admins have full access to products"
  on products for all
  using (is_admin())
  with check (is_admin());

create policy "Admins have full access to categories"
  on categories for all
  using (is_admin())
  with check (is_admin());

create policy "Admins have full access to product_images"
  on product_images for all
  using (is_admin())
  with check (is_admin());

create policy "Admins have full access to inventory_movements"
  on inventory_movements for all
  using (is_admin())
  with check (is_admin());

create policy "Admins have full access to customers"
  on customers for all
  using (is_admin())
  with check (is_admin());

create policy "Admins have full access to orders"
  on orders for all
  using (is_admin())
  with check (is_admin());

create policy "Admins have full access to order_items"
  on order_items for all
  using (is_admin())
  with check (is_admin());

-- Stage 2/3 tables: same admin-only pattern to start. Loosen individually
-- later — e.g. storefront checkout will need a scoped INSERT policy on
-- orders/payments for anonymous users, and reviews will need customer-owned
-- write access.
create policy "Admins have full access to conversations" on conversations for all using (is_admin()) with check (is_admin());
create policy "Admins have full access to messages" on messages for all using (is_admin()) with check (is_admin());
create policy "Admins have full access to ai_actions" on ai_actions for all using (is_admin()) with check (is_admin());
create policy "Admins have full access to business_settings" on business_settings for all using (is_admin()) with check (is_admin());
create policy "Admins have full access to payments" on payments for all using (is_admin()) with check (is_admin());
create policy "Admins have full access to deliveries" on deliveries for all using (is_admin()) with check (is_admin());
create policy "Admins have full access to customer_addresses" on customer_addresses for all using (is_admin()) with check (is_admin());
create policy "Admins have full access to reviews" on reviews for all using (is_admin()) with check (is_admin());
create policy "Admins have full access to discounts" on discounts for all using (is_admin()) with check (is_admin());
create policy "Admins have full access to notifications" on notifications for all using (is_admin()) with check (is_admin());
create policy "Admins have full access to expenses" on expenses for all using (is_admin()) with check (is_admin());


-- ============================================================================
-- STORAGE
-- ============================================================================
-- Create a bucket named "product-images" in the Supabase dashboard
-- (Storage → New bucket). Then apply matching policies, e.g.:
--
--   create policy "Admins can upload product images"
--     on storage.objects for insert
--     with check (bucket_id = 'product-images' and is_admin());
--
--   create policy "Public can view product images"
--     on storage.objects for select
--     using (bucket_id = 'product-images');

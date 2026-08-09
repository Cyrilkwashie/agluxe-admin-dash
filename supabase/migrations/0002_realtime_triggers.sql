-- ============================================================================
-- Realtime publications, profile bootstrap, low-stock notifications
-- ============================================================================

-- Allow staff to read their own profile (needed for UI), admins keep full access.
create policy "Users can read own profile"
  on profiles for select
  using (auth.uid() = id or is_admin());

create policy "Users can update own profile name"
  on profiles for update
  using (auth.uid() = id or is_admin())
  with check (auth.uid() = id or is_admin());

-- Auto-create a staff profile when a user signs up (invite-only admin app).
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
    coalesce(new.raw_user_meta_data->>'role', 'ADMIN')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Touch updated_at on products / orders
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists products_set_updated_at on products;
create trigger products_set_updated_at
  before update on products
  for each row execute function public.set_updated_at();

drop trigger if exists orders_set_updated_at on orders;
create trigger orders_set_updated_at
  before update on orders
  for each row execute function public.set_updated_at();

-- Notify admins when stock crosses below threshold
create or replace function public.notify_low_stock()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  admin_id uuid;
begin
  if new.stock_quantity <= new.low_stock_threshold
     and (tg_op = 'INSERT' or old.stock_quantity > old.low_stock_threshold) then
    for admin_id in
      select id from profiles where role in ('OWNER', 'ADMIN')
    loop
      insert into notifications (user_id, type, title, body, read)
      values (
        admin_id,
        'LOW_STOCK',
        'Low stock alert',
        new.name || ' has only ' || new.stock_quantity || ' units left.',
        false
      );
    end loop;
  end if;
  return new;
end;
$$;

drop trigger if exists products_low_stock_notify on products;
create trigger products_low_stock_notify
  after insert or update of stock_quantity, low_stock_threshold on products
  for each row execute function public.notify_low_stock();

-- Notify admins on new orders
create or replace function public.notify_new_order()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  admin_id uuid;
  customer_name text;
begin
  select name into customer_name from customers where id = new.customer_id;
  for admin_id in
    select id from profiles where role in ('OWNER', 'ADMIN')
  loop
    insert into notifications (user_id, type, title, body, read)
    values (
      admin_id,
      'NEW_ORDER',
      'New order received',
      coalesce(new.order_number, 'Order') || ' from ' || coalesce(customer_name, 'a customer')
        || ' — $' || trim(to_char(new.total, 'FM999999990.00')) || '.',
      false
    );
  end loop;
  return new;
end;
$$;

drop trigger if exists orders_new_notify on orders;
create trigger orders_new_notify
  after insert on orders
  for each row execute function public.notify_new_order();

-- Enable realtime for live dashboard updates
alter publication supabase_realtime add table orders;
alter publication supabase_realtime add table products;
alter publication supabase_realtime add table notifications;
alter publication supabase_realtime add table inventory_movements;
alter publication supabase_realtime add table messages;
alter publication supabase_realtime add table conversations;

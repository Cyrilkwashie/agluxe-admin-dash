-- RLS smoke checks (run in SQL editor as postgres / service role for setup,
-- then verify from the client with anon key).
--
-- 1) As anon (no JWT): every select should return 0 rows / permission errors.
--    In the browser console while logged out, or use:
--
--    const { createClient } = require('@supabase/supabase-js')
--    const s = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY)
--    await s.from('products').select('*')  // -> []
--    await s.from('orders').insert({ order_number: 'X', total: 1 }) // -> error
--
-- 2) As a non-admin Auth user (create a user, set profiles.role = 'SALES_AGENT'):
--    Same selects should return [] because is_admin() is false.
--
-- 3) As OWNER/ADMIN: selects return rows; inserts/updates succeed.

select 'products' as table_name, count(*) as visible_as_current_role from products
union all
select 'orders', count(*) from orders
union all
select 'customers', count(*) from customers
union all
select 'notifications', count(*) from notifications;

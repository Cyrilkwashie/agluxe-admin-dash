-- Demo seed data (safe to re-run with ON CONFLICT where possible).
-- Create an Auth user in the Supabase dashboard first, then optionally:
--   update profiles set role = 'OWNER' where id = '<your-user-uuid>';

insert into categories (id, name, slug) values
  ('11111111-1111-1111-1111-111111111101', 'Rings', 'rings'),
  ('11111111-1111-1111-1111-111111111102', 'Necklaces', 'necklaces'),
  ('11111111-1111-1111-1111-111111111103', 'Earrings', 'earrings'),
  ('11111111-1111-1111-1111-111111111104', 'Bracelets', 'bracelets'),
  ('11111111-1111-1111-1111-111111111105', 'Sets', 'sets')
on conflict (slug) do nothing;

insert into products (
  id, name, slug, sku, description, category_id,
  cost_price, selling_price, stock_quantity, low_stock_threshold, status, material
) values
  ('22222222-2222-2222-2222-222222222201', 'Aurora Diamond Pendant', 'aurora-diamond-pendant', 'AGL-DP-001', '18k gold pendant with a brilliant-cut diamond drop.', '11111111-1111-1111-1111-111111111102', 980, 2480, 12, 5, 'ACTIVE', '18k Gold'),
  ('22222222-2222-2222-2222-222222222202', 'Celeste Sapphire Ring', 'celeste-sapphire-ring', 'AGL-RG-014', 'Oval sapphire set in a white-gold solitaire band.', '11111111-1111-1111-1111-111111111101', 720, 1890, 3, 5, 'ACTIVE', 'White Gold'),
  ('22222222-2222-2222-2222-222222222203', 'Luna Pearl Earrings', 'luna-pearl-earrings', 'AGL-ER-008', 'Freshwater pearl studs with gold posts.', '11111111-1111-1111-1111-111111111103', 180, 420, 28, 8, 'ACTIVE', 'Gold'),
  ('22222222-2222-2222-2222-222222222204', 'Noir Gold Bracelet', 'noir-gold-bracelet', 'AGL-BR-022', 'Matte black and gold link bracelet.', '11111111-1111-1111-1111-111111111104', 310, 780, 2, 4, 'ACTIVE', 'Gold plated'),
  ('22222222-2222-2222-2222-222222222205', 'Solstice Emerald Studs', 'solstice-emerald-studs', 'AGL-ER-031', 'Square-cut emerald studs in yellow gold.', '11111111-1111-1111-1111-111111111103', 540, 1320, 0, 4, 'OUT_OF_STOCK', 'Yellow Gold'),
  ('22222222-2222-2222-2222-222222222206', 'Heritage Gold Band', 'heritage-gold-band', 'AGL-RG-003', 'Classic 4mm polished gold wedding band.', '11111111-1111-1111-1111-111111111101', 260, 640, 18, 6, 'ACTIVE', '18k Gold'),
  ('22222222-2222-2222-2222-222222222207', 'Rose Cascade Necklace', 'rose-cascade-necklace', 'AGL-DP-019', 'Layered rose-gold chain with floral charm.', '11111111-1111-1111-1111-111111111102', 220, 560, 9, 5, 'ACTIVE', 'Rose Gold'),
  ('22222222-2222-2222-2222-222222222208', 'Midnight Tennis Bracelet', 'midnight-tennis-bracelet', 'AGL-BR-011', 'Cubic zirconia tennis bracelet in black rhodium.', '11111111-1111-1111-1111-111111111104', 190, 490, 4, 5, 'ACTIVE', 'Rhodium'),
  ('22222222-2222-2222-2222-222222222209', 'Bridal Glow Set', 'bridal-glow-set', 'AGL-ST-002', 'Necklace, earrings, and bracelet bridal set.', '11111111-1111-1111-1111-111111111105', 1100, 2890, 6, 3, 'ACTIVE', 'Gold')
on conflict (slug) do nothing;

insert into customers (id, name, phone, email, address, city, region, preferred_channel, notes) values
  ('33333333-3333-3333-3333-333333333301', 'Amelia Chen', '+233 24 111 2201', 'amelia.chen@email.com', '14 Cantonments Rd', 'Accra', 'Greater Accra', 'WHATSAPP', 'Prefers gift wrapping.'),
  ('33333333-3333-3333-3333-333333333302', 'Marcus Webb', '+233 20 555 0198', 'marcus.webb@email.com', '8 Spintex Ave', 'Accra', 'Greater Accra', 'WEBSITE', null),
  ('33333333-3333-3333-3333-333333333303', 'Sofia Alvarez', '+233 27 440 8812', 'sofia.alvarez@email.com', '22 Ridge St', 'Kumasi', 'Ashanti', 'WHATSAPP', null),
  ('33333333-3333-3333-3333-333333333304', 'James Okonkwo', '+233 55 902 3344', 'james.okonkwo@email.com', '3 Airport Residential', 'Accra', 'Greater Accra', 'WALK_IN', null),
  ('33333333-3333-3333-3333-333333333305', 'Priya Nair', '+233 24 778 0012', 'priya.nair@email.com', '19 Osu Oxford St', 'Accra', 'Greater Accra', 'WHATSAPP', 'Asked about custom engraving.')
on conflict (id) do nothing;

insert into orders (
  id, order_number, customer_id, source, status, subtotal, discount, delivery_fee, total, payment_status, created_at, updated_at
) values
  ('44444444-4444-4444-4444-444444444401', 'ORD-10482', '33333333-3333-3333-3333-333333333301', 'WHATSAPP', 'PROCESSING', 2480, 0, 40, 2520, 'PAID', now() - interval '2 hours', now()),
  ('44444444-4444-4444-4444-444444444402', 'ORD-10481', '33333333-3333-3333-3333-333333333302', 'WEBSITE', 'DISPATCHED', 1700, 50, 40, 1690, 'PAID', now() - interval '1 day', now()),
  ('44444444-4444-4444-4444-444444444403', 'ORD-10479', '33333333-3333-3333-3333-333333333303', 'WHATSAPP', 'DELIVERED', 2890, 100, 60, 2850, 'PAID', now() - interval '2 days', now()),
  ('44444444-4444-4444-4444-444444444404', 'ORD-10476', '33333333-3333-3333-3333-333333333304', 'WALK_IN', 'PENDING', 1890, 0, 0, 1890, 'PENDING', now() - interval '3 days', now())
on conflict (order_number) do nothing;

delete from order_items
where order_id in (
  '44444444-4444-4444-4444-444444444401',
  '44444444-4444-4444-4444-444444444402',
  '44444444-4444-4444-4444-444444444403',
  '44444444-4444-4444-4444-444444444404'
);

insert into order_items (order_id, product_id, product_name, quantity, unit_price, total) values
  ('44444444-4444-4444-4444-444444444401', '22222222-2222-2222-2222-222222222201', 'Aurora Diamond Pendant', 1, 2480, 2480),
  ('44444444-4444-4444-4444-444444444402', '22222222-2222-2222-2222-222222222206', 'Heritage Gold Band', 2, 640, 1280),
  ('44444444-4444-4444-4444-444444444402', '22222222-2222-2222-2222-222222222203', 'Luna Pearl Earrings', 1, 420, 420),
  ('44444444-4444-4444-4444-444444444403', '22222222-2222-2222-2222-222222222209', 'Bridal Glow Set', 1, 2890, 2890),
  ('44444444-4444-4444-4444-444444444404', '22222222-2222-2222-2222-222222222202', 'Celeste Sapphire Ring', 1, 1890, 1890);

insert into conversations (id, customer_id, channel, status, ai_enabled, last_message_at) values
  ('55555555-5555-5555-5555-555555555501', '33333333-3333-3333-3333-333333333301', 'WHATSAPP', 'OPEN', true, now() - interval '30 minutes'),
  ('55555555-5555-5555-5555-555555555502', '33333333-3333-3333-3333-333333333305', 'WHATSAPP', 'OPEN', false, now() - interval '2 hours')
on conflict (id) do nothing;

delete from messages
where conversation_id in (
  '55555555-5555-5555-5555-555555555501',
  '55555555-5555-5555-5555-555555555502'
);

insert into messages (conversation_id, sender_type, message_type, content, metadata, created_at) values
  ('55555555-5555-5555-5555-555555555501', 'CUSTOMER', 'TEXT', 'Hi! Looking for a diamond pendant for an anniversary gift.', null, now() - interval '40 minutes'),
  ('55555555-5555-5555-5555-555555555501', 'AI', 'TEXT', 'Welcome to AGLUXE! Here is our most popular pendant:', null, now() - interval '39 minutes'),
  ('55555555-5555-5555-5555-555555555501', 'AI', 'PRODUCT_CARD', 'Aurora Diamond Pendant', '{"productId":"22222222-2222-2222-2222-222222222201","name":"Aurora Diamond Pendant","price":2480,"imageColor":"#C4B5FD"}'::jsonb, now() - interval '39 minutes'),
  ('55555555-5555-5555-5555-555555555501', 'CUSTOMER', 'TEXT', 'Do you have this in rose gold?', null, now() - interval '30 minutes'),
  ('55555555-5555-5555-5555-555555555502', 'CUSTOMER', 'TEXT', 'Can you engrave her initials on the clasp?', null, now() - interval '2 hours'),
  ('55555555-5555-5555-5555-555555555502', 'ADMIN', 'TEXT', 'Yes — up to 8 characters. What initials would you like?', null, now() - interval '1 hour 50 minutes');

insert into business_settings (key, value) values
  ('business_name', '"AGLUXE Jewelry"'),
  ('tagline', '"Fine jewelry for every occasion"'),
  ('address', '"12 Independence Ave, Accra"'),
  ('currency', '"USD"'),
  ('timezone', '"Africa/Accra"'),
  ('phone', '"+233 24 000 1111"')
on conflict (key) do update set value = excluded.value;

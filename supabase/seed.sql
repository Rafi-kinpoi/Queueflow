insert into public.restaurant_organizations (id, name) values
  ('99999999-aaaa-4aaa-8aaa-999999999991', 'QueueFlow Pilot Restaurant Group')
on conflict (id) do update set
  name = excluded.name;

insert into public.restaurant_branch (
  id, organization_id, slug, name, description, cuisine, neighborhood, address, phone,
  halal_certified, rating, hero_image_url
) values
  (
    '11111111-1111-4111-8111-111111111111',
    '99999999-aaaa-4aaa-8aaa-999999999991',
    'saffron-lane-grill',
    'Saffron Lane Grill',
    'Charcoal-grilled kebabs, warm flatbreads, and late-night plates with a lively open kitchen.',
    'Middle Eastern',
    'Downtown',
    '118 Market Street, Downtown',
    '+1 555-0101',
    true,
    4.8,
    'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=1200&q=80'
  ),
  (
    '22222222-2222-4222-8222-222222222222',
    '99999999-aaaa-4aaa-8aaa-999999999991',
    'noor-table',
    'Noor Table',
    'A polished halal dining room known for mezze boards, seafood, and reservation-friendly service.',
    'Mediterranean',
    'West Loop',
    '42 Fulton Avenue, West Loop',
    '+1 555-0102',
    true,
    4.7,
    'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1200&q=80'
  ),
  (
    '33333333-3333-4333-8333-333333333333',
    '99999999-aaaa-4aaa-8aaa-999999999991',
    'tandoor-station',
    'Tandoor Station',
    'Fast-casual halal favorites with smoky tandoor dishes, biryani trays, and family booths.',
    'South Asian',
    'Midtown',
    '801 Crescent Road, Midtown',
    '+1 555-0103',
    true,
    4.6,
    'https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=1200&q=80'
  )
on conflict (slug) do update set
  organization_id = excluded.organization_id,
  name = excluded.name,
  description = excluded.description,
  cuisine = excluded.cuisine,
  neighborhood = excluded.neighborhood,
  address = excluded.address,
  phone = excluded.phone,
  halal_certified = excluded.halal_certified,
  rating = excluded.rating,
  hero_image_url = excluded.hero_image_url;

insert into public.categories (id, slug, name, description) values
  ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1', 'halal', 'Halal', 'Halal-certified and halal-friendly restaurants.'),
  ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa2', 'middle-eastern', 'Middle Eastern', 'Kebabs, mezze, flatbreads, and regional grills.'),
  ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa3', 'south-asian', 'South Asian', 'Biryani, tandoor dishes, curries, and chaat.'),
  ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa4', 'mediterranean', 'Mediterranean', 'Seafood, mezze, grilled plates, and fresh salads.'),
  ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa5', 'casual-dining', 'Casual Dining', 'Easygoing restaurants for groups and everyday meals.'),
  ('aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa6', 'date-night', 'Date Night', 'Polished rooms with reservation-friendly service.')
on conflict (slug) do update set
  name = excluded.name,
  description = excluded.description;

insert into public.branch_categories (branch_id, category_id) values
  ('11111111-1111-4111-8111-111111111111', 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1'),
  ('11111111-1111-4111-8111-111111111111', 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa2'),
  ('11111111-1111-4111-8111-111111111111', 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa5'),
  ('22222222-2222-4222-8222-222222222222', 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1'),
  ('22222222-2222-4222-8222-222222222222', 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa4'),
  ('22222222-2222-4222-8222-222222222222', 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa6'),
  ('33333333-3333-4333-8333-333333333333', 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa1'),
  ('33333333-3333-4333-8333-333333333333', 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa3'),
  ('33333333-3333-4333-8333-333333333333', 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaa5')
on conflict do nothing;

insert into public.menu (id, branch_id, name, description, is_active) values
  ('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb1', '11111111-1111-4111-8111-111111111111', 'Dinner Menu', 'Grilled halal plates and desserts.', true),
  ('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb2', '22222222-2222-4222-8222-222222222222', 'Dinner Menu', 'Mediterranean mezze and composed mains.', true),
  ('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb3', '33333333-3333-4333-8333-333333333333', 'All Day Menu', 'Tandoor favorites, biryani, and drinks.', true)
on conflict (id) do update set
  name = excluded.name,
  description = excluded.description,
  is_active = excluded.is_active;

insert into public.menu_items (menu_id, name, description, price_cents, currency, is_popular, display_order) values
  ('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb1', 'Mixed Grill Platter', 'Chicken tawook, kofta, lamb skewer, rice, salad, and garlic sauce.', 2600, 'USD', true, 1),
  ('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb1', 'Harissa Chicken Bowl', 'Spiced chicken, saffron rice, pickled onions, and cucumber yogurt.', 1700, 'USD', true, 2),
  ('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb1', 'Rose Pistachio Milk Cake', 'Chilled sponge cake with rose cream and crushed pistachios.', 900, 'USD', false, 3),
  ('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb2', 'Noor Mezze Board', 'Hummus, muhammara, olives, labneh, falafel, and baked pita.', 2200, 'USD', true, 1),
  ('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb2', 'Za''atar Salmon', 'Pan-seared salmon with lemon tahini, couscous, and greens.', 2900, 'USD', true, 2),
  ('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb2', 'Cardamom Creme Brulee', 'A fragrant custard with torched sugar and orange zest.', 1000, 'USD', false, 3),
  ('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb3', 'Chicken Biryani', 'Aromatic basmati rice layered with tender chicken and fried onions.', 1800, 'USD', true, 1),
  ('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb3', 'Tandoori Lamb Chops', 'Charred lamb chops with mint chutney and kachumber salad.', 3100, 'USD', true, 2),
  ('bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbb3', 'Mango Lassi', 'Creamy yogurt drink blended with mango and cardamom.', 600, 'USD', false, 3)
on conflict (menu_id, name) do update set
  description = excluded.description,
  price_cents = excluded.price_cents,
  currency = excluded.currency,
  is_popular = excluded.is_popular,
  display_order = excluded.display_order;

insert into public.floor_layout (id, branch_id, name, version, is_active, width, height) values
  ('cccccccc-cccc-4ccc-8ccc-ccccccccccc1', '11111111-1111-4111-8111-111111111111', 'Main Dining Room', 1, true, 1200, 800),
  ('cccccccc-cccc-4ccc-8ccc-ccccccccccc2', '22222222-2222-4222-8222-222222222222', 'Main Dining Room', 1, true, 1200, 800),
  ('cccccccc-cccc-4ccc-8ccc-ccccccccccc3', '33333333-3333-4333-8333-333333333333', 'Main Dining Room', 1, true, 1200, 800)
on conflict (branch_id, version) do update set
  name = excluded.name,
  is_active = excluded.is_active,
  width = excluded.width,
  height = excluded.height;

insert into public.tables (id, branch_id, floor_layout_id, table_number, capacity, section, status, x_position, y_position) values
  ('dddddddd-dddd-4ddd-8ddd-dddddddddd11', '11111111-1111-4111-8111-111111111111', 'cccccccc-cccc-4ccc-8ccc-ccccccccccc1', 'I1', 4, 'indoor', 'available', 120, 160),
  ('dddddddd-dddd-4ddd-8ddd-dddddddddd12', '11111111-1111-4111-8111-111111111111', 'cccccccc-cccc-4ccc-8ccc-ccccccccccc1', 'I2', 2, 'indoor', 'available', 260, 160),
  ('dddddddd-dddd-4ddd-8ddd-dddddddddd13', '11111111-1111-4111-8111-111111111111', 'cccccccc-cccc-4ccc-8ccc-ccccccccccc1', 'I3', 6, 'indoor', 'available', 420, 160),
  ('dddddddd-dddd-4ddd-8ddd-dddddddddd14', '11111111-1111-4111-8111-111111111111', 'cccccccc-cccc-4ccc-8ccc-ccccccccccc1', 'P1', 4, 'patio', 'available', 120, 520),
  ('dddddddd-dddd-4ddd-8ddd-dddddddddd15', '11111111-1111-4111-8111-111111111111', 'cccccccc-cccc-4ccc-8ccc-ccccccccccc1', 'B1', 2, 'bar', 'available', 820, 120),
  ('dddddddd-dddd-4ddd-8ddd-dddddddddd16', '11111111-1111-4111-8111-111111111111', 'cccccccc-cccc-4ccc-8ccc-ccccccccccc1', 'R1', 4, 'indoor', 'reserved', 600, 320),
  ('dddddddd-dddd-4ddd-8ddd-dddddddddd17', '11111111-1111-4111-8111-111111111111', 'cccccccc-cccc-4ccc-8ccc-ccccccccccc1', 'F1', 4, 'indoor', 'finishing_soon', 740, 320),
  ('dddddddd-dddd-4ddd-8ddd-dddddddddd21', '22222222-2222-4222-8222-222222222222', 'cccccccc-cccc-4ccc-8ccc-ccccccccccc2', 'I1', 4, 'indoor', 'available', 100, 150),
  ('dddddddd-dddd-4ddd-8ddd-dddddddddd22', '22222222-2222-4222-8222-222222222222', 'cccccccc-cccc-4ccc-8ccc-ccccccccccc2', 'I2', 2, 'indoor', 'available', 250, 150),
  ('dddddddd-dddd-4ddd-8ddd-dddddddddd23', '22222222-2222-4222-8222-222222222222', 'cccccccc-cccc-4ccc-8ccc-ccccccccccc2', 'I3', 4, 'indoor', 'available', 400, 150),
  ('dddddddd-dddd-4ddd-8ddd-dddddddddd24', '22222222-2222-4222-8222-222222222222', 'cccccccc-cccc-4ccc-8ccc-ccccccccccc2', 'I4', 6, 'indoor', 'available', 560, 150),
  ('dddddddd-dddd-4ddd-8ddd-dddddddddd25', '22222222-2222-4222-8222-222222222222', 'cccccccc-cccc-4ccc-8ccc-ccccccccccc2', 'I5', 2, 'indoor', 'available', 700, 150),
  ('dddddddd-dddd-4ddd-8ddd-dddddddddd26', '22222222-2222-4222-8222-222222222222', 'cccccccc-cccc-4ccc-8ccc-ccccccccccc2', 'I6', 4, 'indoor', 'available', 840, 150),
  ('dddddddd-dddd-4ddd-8ddd-dddddddddd27', '22222222-2222-4222-8222-222222222222', 'cccccccc-cccc-4ccc-8ccc-ccccccccccc2', 'P1', 4, 'patio', 'available', 160, 540),
  ('dddddddd-dddd-4ddd-8ddd-dddddddddd28', '22222222-2222-4222-8222-222222222222', 'cccccccc-cccc-4ccc-8ccc-ccccccccccc2', 'P2', 2, 'patio', 'available', 320, 540),
  ('dddddddd-dddd-4ddd-8ddd-dddddddddd29', '22222222-2222-4222-8222-222222222222', 'cccccccc-cccc-4ccc-8ccc-ccccccccccc2', 'B1', 2, 'bar', 'available', 880, 520),
  ('dddddddd-dddd-4ddd-8ddd-dddddddddd31', '33333333-3333-4333-8333-333333333333', 'cccccccc-cccc-4ccc-8ccc-ccccccccccc3', 'I1', 4, 'indoor', 'available', 160, 180),
  ('dddddddd-dddd-4ddd-8ddd-dddddddddd32', '33333333-3333-4333-8333-333333333333', 'cccccccc-cccc-4ccc-8ccc-ccccccccccc3', 'I2', 2, 'indoor', 'available', 320, 180),
  ('dddddddd-dddd-4ddd-8ddd-dddddddddd33', '33333333-3333-4333-8333-333333333333', 'cccccccc-cccc-4ccc-8ccc-ccccccccccc3', 'B1', 2, 'bar', 'available', 840, 140),
  ('dddddddd-dddd-4ddd-8ddd-dddddddddd34', '33333333-3333-4333-8333-333333333333', 'cccccccc-cccc-4ccc-8ccc-ccccccccccc3', 'F1', 6, 'indoor', 'finishing_soon', 520, 360),
  ('dddddddd-dddd-4ddd-8ddd-dddddddddd35', '33333333-3333-4333-8333-333333333333', 'cccccccc-cccc-4ccc-8ccc-ccccccccccc3', 'R1', 4, 'indoor', 'reserved', 680, 360)
on conflict (branch_id, table_number) do update set
  capacity = excluded.capacity,
  section = excluded.section,
  status = excluded.status,
  x_position = excluded.x_position,
  y_position = excluded.y_position;

insert into public.live_queue (
  id, branch_id, status, current_queue_length, quoted_wait_minutes, seating_pace, average_party_size, last_updated_at
) values
  ('eeeeeeee-eeee-4eee-8eee-eeeeeeeeeee1', '11111111-1111-4111-8111-111111111111', 'open', 3, 22, '4 tables every 15 min', 3.0, now() - interval '2 minutes'),
  ('eeeeeeee-eeee-4eee-8eee-eeeeeeeeeee2', '22222222-2222-4222-8222-222222222222', 'open', 0, 12, '3 tables every 10 min', 2.0, now() - interval '1 minute'),
  ('eeeeeeee-eeee-4eee-8eee-eeeeeeeeeee3', '33333333-3333-4333-8333-333333333333', 'open', 0, 30, '5 tables every 20 min', 4.0, now() - interval '3 minutes')
on conflict (branch_id) do update set
  status = excluded.status,
  current_queue_length = excluded.current_queue_length,
  quoted_wait_minutes = excluded.quoted_wait_minutes,
  seating_pace = excluded.seating_pace,
  average_party_size = excluded.average_party_size,
  last_updated_at = excluded.last_updated_at;

insert into public.queue_entries (
  id, live_queue_id, branch_id, guest_name, guest_phone, party_size, position, status, quoted_wait_minutes, estimated_call_time, joined_at
) values
  ('f1111111-1111-4111-8111-111111111101', 'eeeeeeee-eeee-4eee-8eee-eeeeeeeeeee1', '11111111-1111-4111-8111-111111111111', 'Rivera', '+1 555-0201', 4, 1, 'waiting', 22, now() + interval '4 minutes', now() - interval '18 minutes'),
  ('f1111111-1111-4111-8111-111111111102', 'eeeeeeee-eeee-4eee-8eee-eeeeeeeeeee1', '11111111-1111-4111-8111-111111111111', 'Chen', '+1 555-0202', 2, 2, 'waiting', 22, now() + interval '7 minutes', now() - interval '15 minutes'),
  ('f1111111-1111-4111-8111-111111111103', 'eeeeeeee-eeee-4eee-8eee-eeeeeeeeeee1', '11111111-1111-4111-8111-111111111111', 'Morgan', '+1 555-0203', 6, 3, 'waiting', 22, now() + interval '10 minutes', now() - interval '13 minutes')
on conflict (id) do update set
  position = excluded.position,
  status = excluded.status,
  quoted_wait_minutes = excluded.quoted_wait_minutes,
  estimated_call_time = excluded.estimated_call_time;

insert into public.reservations (
  id, branch_id, guest_name, guest_email, guest_phone, party_size, reservation_time, status, special_requests
) values
  ('99999999-1111-4111-8111-111111111111', '11111111-1111-4111-8111-111111111111', 'Amira Saleh', 'amira@example.com', '+1 555-0501', 4, date_trunc('day', now()) + interval '20 hours 15 minutes', 'confirmed', 'Window table if available'),
  ('99999999-2222-4222-8222-222222222222', '22222222-2222-4222-8222-222222222222', 'Bilal Noor', 'bilal@example.com', '+1 555-0502', 2, date_trunc('day', now()) + interval '19 hours 45 minutes', 'confirmed', null),
  ('99999999-3333-4333-8333-333333333333', '33333333-3333-4333-8333-333333333333', 'Hana Khan', 'hana@example.com', '+1 555-0503', 6, date_trunc('day', now()) + interval '20 hours 40 minutes', 'pending', 'High chair needed')
on conflict (id) do update set
  guest_name = excluded.guest_name,
  party_size = excluded.party_size,
  reservation_time = excluded.reservation_time,
  status = excluded.status,
  special_requests = excluded.special_requests;

insert into public.reservation_tables (reservation_id, table_id) values
  ('99999999-1111-4111-8111-111111111111', 'dddddddd-dddd-4ddd-8ddd-dddddddddd16'),
  ('99999999-2222-4222-8222-222222222222', 'dddddddd-dddd-4ddd-8ddd-dddddddddd21'),
  ('99999999-3333-4333-8333-333333333333', 'dddddddd-dddd-4ddd-8ddd-dddddddddd35')
on conflict do nothing;

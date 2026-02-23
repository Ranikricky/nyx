-- Gurgaon seed data for NYX MVP

insert into public.cities (id, name, slug, country, lat_center, lng_center, radius_km, active)
values ('11111111-1111-1111-1111-111111111111', 'Gurgaon', 'gurgaon', 'India', 28.4595, 77.0266, 22, true)
on conflict (slug) do update set active = excluded.active;

insert into public.users_profile (id, phone, name, instagram_handle, role, verified_badge, trust_score)
values
  ('22222222-2222-2222-2222-222222222221', '+919000000001', 'Nyx Admin', 'nyx.admin', 'admin', true, 1.2),
  ('22222222-2222-2222-2222-222222222222', '+919000000002', 'Club Sutra', 'clubsutra', 'venue_owner', true, 1.3),
  ('22222222-2222-2222-2222-222222222223', '+919000000003', 'Host Rhea', 'rhea.night', 'trusted_host', true, 1.25),
  ('22222222-2222-2222-2222-222222222224', '+919000000004', 'Pulse Scout', 'pulse.scout', 'creator', false, 1.0),
  ('22222222-2222-2222-2222-222222222225', '+919000000005', 'Night Owl', 'night.owl', 'user', false, 1.0)
on conflict (id) do nothing;

insert into public.venues (id, city_id, name, category, address, lat, lng, price_for_two, cover_charge, instagram, website, phone, verified, created_by)
values
  ('33333333-3333-3333-3333-333333333301', '11111111-1111-1111-1111-111111111111', 'Cyber Beats Club', 'Club', 'Sector 29, Gurgaon', 28.4681, 77.0646, 2800, 1200, 'cyberbeatsclub', 'https://example.com/cyberbeats', '+911244001001', true, '22222222-2222-2222-2222-222222222222'),
  ('33333333-3333-3333-3333-333333333302', '11111111-1111-1111-1111-111111111111', 'Neon Taproom', 'Pub', 'Sector 43, Gurgaon', 28.4526, 77.0876, 2200, 500, 'neontaproom', null, '+911244001002', true, '22222222-2222-2222-2222-222222222222'),
  ('33333333-3333-3333-3333-333333333303', '11111111-1111-1111-1111-111111111111', 'Velvet Lounge', 'Bar', 'DLF Phase 4, Gurgaon', 28.4739, 77.0923, 2600, 800, 'velvetlounge', null, '+911244001003', true, '22222222-2222-2222-2222-222222222222'),
  ('33333333-3333-3333-3333-333333333304', '11111111-1111-1111-1111-111111111111', 'Gully Karaoke', 'Karaoke', 'Golf Course Road, Gurgaon', 28.4414, 77.1011, 1800, 300, 'gullykaraoke', null, '+911244001004', false, '22222222-2222-2222-2222-222222222222'),
  ('33333333-3333-3333-3333-333333333305', '11111111-1111-1111-1111-111111111111', 'Laugh Factory GX', 'Comedy', 'Sector 56, Gurgaon', 28.4239, 77.1072, 1500, 0, 'laughfactorygx', null, '+911244001005', false, '22222222-2222-2222-2222-222222222222'),
  ('33333333-3333-3333-3333-333333333306', '11111111-1111-1111-1111-111111111111', 'Spice Social', 'Restaurant', 'MG Road, Gurgaon', 28.4802, 77.0803, 2000, 0, 'spicesocial', null, '+911244001006', true, '22222222-2222-2222-2222-222222222222'),
  ('33333333-3333-3333-3333-333333333307', '11111111-1111-1111-1111-111111111111', 'Afterdark Courtyard', 'DJ', 'Sector 54, Gurgaon', 28.4365, 77.0997, 2400, 900, 'afterdarkcourtyard', null, '+911244001007', true, '22222222-2222-2222-2222-222222222222'),
  ('33333333-3333-3333-3333-333333333308', '11111111-1111-1111-1111-111111111111', 'Sapphire Room', 'Club', 'DLF CyberHub, Gurgaon', 28.4959, 77.0888, 3200, 1500, 'sapphireroom', null, '+911244001008', true, '22222222-2222-2222-2222-222222222222'),
  ('33333333-3333-3333-3333-333333333309', '11111111-1111-1111-1111-111111111111', 'Whiskey Loft', 'Bar', 'Sector 47, Gurgaon', 28.4222, 77.0455, 2300, 700, 'whiskeyloft', null, '+911244001009', false, '22222222-2222-2222-2222-222222222222'),
  ('33333333-3333-3333-3333-333333333310', '11111111-1111-1111-1111-111111111111', 'Midnight Terrace', 'Pub', 'Sohna Road, Gurgaon', 28.4056, 77.0418, 2100, 450, 'midnightterrace', null, '+911244001010', false, '22222222-2222-2222-2222-222222222222')
on conflict (id) do nothing;

insert into public.events (id, city_id, venue_id, title, start_time, end_time, cover_charge, description, tags)
values
  ('44444444-4444-4444-4444-444444444401', '11111111-1111-1111-1111-111111111111', '33333333-3333-3333-3333-333333333301', 'Saturday Bassline', now() - interval '30 minutes', now() + interval '2 hours', 1200, 'Peak-time EDM set', '["edm", "weekend"]'::jsonb),
  ('44444444-4444-4444-4444-444444444402', '11111111-1111-1111-1111-111111111111', '33333333-3333-3333-3333-333333333302', 'Taproom Retro Night', now() - interval '15 minutes', now() + interval '3 hours', 500, 'Retro and throwback mixes', '["retro", "open mic"]'::jsonb),
  ('44444444-4444-4444-4444-444444444403', '11111111-1111-1111-1111-111111111111', '33333333-3333-3333-3333-333333333305', 'Standup Sprint', now() + interval '20 minutes', now() + interval '2 hours', 0, 'Rapid-fire comedy lineup', '["comedy"]'::jsonb),
  ('44444444-4444-4444-4444-444444444404', '11111111-1111-1111-1111-111111111111', '33333333-3333-3333-3333-333333333307', 'Neon DJ Hour', now() - interval '5 minutes', now() + interval '90 minutes', 900, 'House + techno set', '["house", "techno"]'::jsonb),
  ('44444444-4444-4444-4444-444444444405', '11111111-1111-1111-1111-111111111111', '33333333-3333-3333-3333-333333333308', 'Afterhours Voltage', now() + interval '45 minutes', now() + interval '4 hours', 1500, 'Late night headliner', '["dj", "late night"]'::jsonb)
on conflict (id) do nothing;

insert into public.parties (id, city_id, host_user_id, title, approx_area, hidden_address, lat, lng, start_time, end_time, rules, capacity, allow_attendee_posts)
values
  ('55555555-5555-5555-5555-555555555501', '11111111-1111-1111-1111-111111111111', '22222222-2222-2222-2222-222222222223', 'Skyline House Party', 'Golf Course Ext. Road', 'Tower 9, Level 19, Gurgaon', 28.4205, 77.0508, now() - interval '20 minutes', now() + interval '4 hours', 'No random plus ones', 80, true)
on conflict (id) do nothing;

insert into public.rsvps (id, party_id, user_id, status)
values
  ('66666666-6666-6666-6666-666666666601', '55555555-5555-5555-5555-555555555501', '22222222-2222-2222-2222-222222222224', 'approved'),
  ('66666666-6666-6666-6666-666666666602', '55555555-5555-5555-5555-555555555501', '22222222-2222-2222-2222-222222222225', 'requested')
on conflict (party_id, user_id) do nothing;

insert into public.clips (id, city_id, user_id, venue_id, event_id, party_id, video_path, created_at, duration_sec, tags, crowd_level, genre, post_lat, post_lng, post_accuracy_m, view_count, save_count)
values
  ('77777777-7777-7777-7777-777777777701', '11111111-1111-1111-1111-111111111111', '22222222-2222-2222-2222-222222222224', '33333333-3333-3333-3333-333333333301', '44444444-4444-4444-4444-444444444401', null, 'demo://clip1', now() - interval '9 minutes', 15, '["packed", "bass"]'::jsonb, 'high', 'EDM', 28.4682, 77.0647, 18, 120, 22),
  ('77777777-7777-7777-7777-777777777702', '11111111-1111-1111-1111-111111111111', '22222222-2222-2222-2222-222222222225', '33333333-3333-3333-3333-333333333302', '44444444-4444-4444-4444-444444444402', null, 'demo://clip2', now() - interval '13 minutes', 12, '["chill", "retro"]'::jsonb, 'med', 'Retro', 28.4527, 77.0877, 20, 78, 11),
  ('77777777-7777-7777-7777-777777777703', '11111111-1111-1111-1111-111111111111', '22222222-2222-2222-2222-222222222224', '33333333-3333-3333-3333-333333333307', '44444444-4444-4444-4444-444444444404', null, 'demo://clip3', now() - interval '4 minutes', 18, '["dance"]'::jsonb, 'high', 'House', 28.4366, 77.0996, 15, 96, 18),
  ('77777777-7777-7777-7777-777777777704', '11111111-1111-1111-1111-111111111111', '22222222-2222-2222-2222-222222222223', null, null, '55555555-5555-5555-5555-555555555501', 'demo://clip4', now() - interval '7 minutes', 14, '["private", "crowded"]'::jsonb, 'high', null, 28.4205, 77.0507, 12, 43, 8),
  ('77777777-7777-7777-7777-777777777705', '11111111-1111-1111-1111-111111111111', '22222222-2222-2222-2222-222222222225', null, null, null, 'demo://clip5', now() - interval '6 minutes', 11, '["area pulse"]'::jsonb, 'med', null, 28.4551, 77.0302, 22, 34, 6)
on conflict (id) do nothing;

insert into public.chat_rooms (id, city_id, type, related_id, expires_at)
values
  ('88888888-8888-8888-8888-888888888801', '11111111-1111-1111-1111-111111111111', 'venue', '33333333-3333-3333-3333-333333333301', now() + interval '60 minutes'),
  ('88888888-8888-8888-8888-888888888802', '11111111-1111-1111-1111-111111111111', 'event', '44444444-4444-4444-4444-444444444401', now() + interval '3 hours'),
  ('88888888-8888-8888-8888-888888888803', '11111111-1111-1111-1111-111111111111', 'party', '55555555-5555-5555-5555-555555555501', now() + interval '1 day')
on conflict (type, related_id) do update set expires_at = excluded.expires_at;

insert into public.chat_messages (id, room_id, sender_id, message_text, visibility_until, is_pinned)
values
  ('99999999-9999-9999-9999-999999999901', '88888888-8888-8888-8888-888888888801', '22222222-2222-2222-2222-222222222222', 'Entry 999. Couples free till 9PM.', now() + interval '2 hours', true),
  ('99999999-9999-9999-9999-999999999902', '88888888-8888-8888-8888-888888888801', '22222222-2222-2222-2222-222222222224', 'Queue is about 12 minutes right now.', now() + interval '2 hours', false),
  ('99999999-9999-9999-9999-999999999903', '88888888-8888-8888-8888-888888888803', '22222222-2222-2222-2222-222222222223', 'Host note: bring ID, no gate cash.', now() + interval '24 hours', true)
on conflict (id) do nothing;

insert into public.reports (id, reporter_id, target_type, target_id, reason, status)
values
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa1', '22222222-2222-2222-2222-222222222225', 'clip', '77777777-7777-7777-7777-777777777705', 'Looks outdated', 'open')
on conflict (id) do nothing;

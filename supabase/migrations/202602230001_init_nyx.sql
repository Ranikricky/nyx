create extension if not exists pgcrypto;

create type public.user_role as enum ('user', 'creator', 'venue_owner', 'trusted_host', 'admin');
create type public.party_rsvp_status as enum ('requested', 'approved', 'denied');
create type public.report_status as enum ('open', 'reviewing', 'closed');

create table if not exists public.cities (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  country text not null,
  lat_center double precision not null,
  lng_center double precision not null,
  radius_km int not null,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.users_profile (
  id uuid primary key,
  phone text,
  name text not null,
  instagram_handle text not null,
  role public.user_role not null default 'user',
  verified_badge boolean not null default false,
  trust_score double precision not null default 1.0,
  referral_code text,
  invite_source text,
  shadow_banned boolean not null default false,
  banned_until timestamptz,
  created_at timestamptz not null default now(),
  constraint users_profile_instagram_unique unique (instagram_handle)
);

create table if not exists public.venues (
  id uuid primary key default gen_random_uuid(),
  city_id uuid not null references public.cities(id) on delete restrict,
  name text not null,
  category text not null,
  address text not null,
  lat double precision not null,
  lng double precision not null,
  price_for_two integer,
  cover_charge integer,
  instagram text,
  website text,
  phone text,
  opening_hours jsonb,
  verified boolean not null default false,
  created_by uuid references public.users_profile(id),
  created_at timestamptz not null default now()
);

create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  city_id uuid not null references public.cities(id) on delete restrict,
  venue_id uuid not null references public.venues(id) on delete cascade,
  title text not null,
  start_time timestamptz not null,
  end_time timestamptz not null,
  cover_charge integer,
  description text,
  tags jsonb,
  constraint events_time_check check (end_time > start_time)
);

create table if not exists public.parties (
  id uuid primary key default gen_random_uuid(),
  city_id uuid not null references public.cities(id) on delete restrict,
  host_user_id uuid not null references public.users_profile(id) on delete cascade,
  title text not null,
  approx_area text not null,
  hidden_address text,
  lat double precision not null,
  lng double precision not null,
  start_time timestamptz not null,
  end_time timestamptz not null,
  rules text,
  capacity integer,
  allow_attendee_posts boolean not null default false,
  created_at timestamptz not null default now(),
  constraint parties_time_check check (end_time > start_time)
);

create table if not exists public.rsvps (
  id uuid primary key default gen_random_uuid(),
  party_id uuid not null references public.parties(id) on delete cascade,
  user_id uuid not null references public.users_profile(id) on delete cascade,
  status public.party_rsvp_status not null default 'requested',
  created_at timestamptz not null default now(),
  constraint unique_rsvp unique (party_id, user_id)
);

create table if not exists public.clips (
  id uuid primary key default gen_random_uuid(),
  city_id uuid not null references public.cities(id) on delete restrict,
  user_id uuid not null references public.users_profile(id) on delete cascade,
  venue_id uuid references public.venues(id) on delete set null,
  event_id uuid references public.events(id) on delete set null,
  party_id uuid references public.parties(id) on delete set null,
  video_path text not null,
  created_at timestamptz not null default now(),
  visibility_until timestamptz generated always as (created_at + interval '60 minutes') stored,
  duration_sec int not null,
  tags jsonb not null default '[]'::jsonb,
  crowd_level text not null,
  genre text,
  post_lat double precision not null,
  post_lng double precision not null,
  post_accuracy_m int,
  view_count int not null default 0,
  save_count int not null default 0,
  soft_deleted boolean not null default false,
  constraint clips_duration_check check (duration_sec between 6 and 20),
  constraint clips_target_check check ((venue_id is not null)::int + (event_id is not null)::int + (party_id is not null)::int <= 1)
);

create table if not exists public.chat_rooms (
  id uuid primary key default gen_random_uuid(),
  city_id uuid not null references public.cities(id) on delete restrict,
  type text not null,
  related_id uuid not null,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null,
  constraint chat_room_type_check check (type in ('venue', 'event', 'party')),
  constraint unique_room unique (type, related_id)
);

create table if not exists public.chat_messages (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.chat_rooms(id) on delete cascade,
  sender_id uuid not null references public.users_profile(id) on delete cascade,
  message_text text not null,
  created_at timestamptz not null default now(),
  visibility_until timestamptz not null,
  is_pinned boolean not null default false,
  soft_deleted boolean not null default false
);

create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references public.users_profile(id) on delete cascade,
  target_type text not null,
  target_id uuid not null,
  reason text not null,
  created_at timestamptz not null default now(),
  status public.report_status not null default 'open',
  constraint report_target_type_check check (target_type in ('clip', 'message', 'venue', 'user', 'party'))
);

create table if not exists public.admin_audit_log (
  id uuid primary key default gen_random_uuid(),
  admin_id uuid not null references public.users_profile(id) on delete cascade,
  action text not null,
  target_type text not null,
  target_id uuid,
  metadata jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.venue_suggestions (
  id uuid primary key default gen_random_uuid(),
  city_id uuid not null references public.cities(id) on delete restrict,
  suggested_by uuid not null references public.users_profile(id) on delete cascade,
  name text not null,
  category text not null,
  address text,
  status text not null default 'open',
  created_at timestamptz not null default now(),
  constraint venue_suggestions_status_check check (status in ('open', 'approved', 'rejected'))
);

create index if not exists idx_venues_city_id on public.venues(city_id);
create index if not exists idx_events_city_id on public.events(city_id);
create index if not exists idx_parties_city_id on public.parties(city_id);
create index if not exists idx_chat_rooms_city_id on public.chat_rooms(city_id);
create index if not exists idx_clips_city_visibility on public.clips(city_id, visibility_until);
create index if not exists idx_clips_venue_visibility on public.clips(venue_id, visibility_until);
create index if not exists idx_clips_created_at on public.clips(created_at desc);
create index if not exists idx_chat_messages_room_created on public.chat_messages(room_id, created_at);
create index if not exists idx_reports_status_created on public.reports(status, created_at desc);

create or replace function public.haversine_meters(lat1 double precision, lng1 double precision, lat2 double precision, lng2 double precision)
returns double precision
language sql
immutable
as $$
  with vars as (
    select radians(lat2 - lat1) as dlat, radians(lng2 - lng1) as dlng,
      radians(lat1) as rlat1, radians(lat2) as rlat2
  )
  select 6371000 * (
    2 * atan2(
      sqrt(sin(dlat / 2)^2 + cos(rlat1) * cos(rlat2) * sin(dlng / 2)^2),
      sqrt(1 - (sin(dlat / 2)^2 + cos(rlat1) * cos(rlat2) * sin(dlng / 2)^2))
    )
  )
  from vars;
$$;

create or replace function public.is_admin(p_user_id uuid)
returns boolean
language sql
stable
as $$
  select exists (
    select 1 from public.users_profile up where up.id = p_user_id and up.role = 'admin'
  );
$$;

create or replace function public.create_clip(
  p_city_id uuid,
  p_venue_id uuid,
  p_event_id uuid,
  p_party_id uuid,
  p_video_path text,
  p_duration_sec int,
  p_tags jsonb,
  p_crowd_level text,
  p_genre text,
  p_post_lat double precision,
  p_post_lng double precision,
  p_post_accuracy_m int
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user uuid := auth.uid();
  v_now timestamptz := now();
  v_last timestamptz;
  v_count_24 int;
  v_near_venue boolean := false;
  v_clip_id uuid;
  v_room_id uuid;
  v_party_allow boolean;
  v_party_host uuid;
  v_party_end timestamptz;
  v_event_end timestamptz;
begin
  if v_user is null then
    raise exception 'Authentication required';
  end if;

  if p_duration_sec < 6 or p_duration_sec > 20 then
    raise exception 'Clip duration must be 6-20 seconds';
  end if;

  if p_post_accuracy_m is null or p_post_accuracy_m > 500 then
    raise exception 'Invalid location accuracy';
  end if;

  if p_post_lat is null or p_post_lng is null then
    raise exception 'Geolocation is required';
  end if;

  select max(created_at) into v_last from public.clips where user_id = v_user;
  if v_last is not null and v_last > v_now - interval '2 minutes' then
    raise exception 'Cooldown active. Wait 2 minutes before posting again.';
  end if;

  select count(*) into v_count_24
  from public.clips
  where user_id = v_user and created_at > v_now - interval '24 hours';

  if v_count_24 >= 6 then
    raise exception 'Daily clip cap reached (6/day).';
  end if;

  if p_party_id is not null then
    select host_user_id, allow_attendee_posts, end_time
    into v_party_host, v_party_allow, v_party_end
    from public.parties
    where id = p_party_id;

    if v_party_host is null then
      raise exception 'Party not found';
    end if;

    if v_party_host <> v_user then
      if not v_party_allow then
        raise exception 'Host has disabled attendee posting for this party';
      end if;

      if not exists (
        select 1 from public.rsvps r where r.party_id = p_party_id and r.user_id = v_user and r.status = 'approved'
      ) then
        raise exception 'Only approved RSVPs can post party clips';
      end if;
    end if;
  end if;

  if p_venue_id is not null then
    select public.haversine_meters(v.lat, v.lng, p_post_lat, p_post_lng) <= 250
    into v_near_venue
    from public.venues v
    where v.id = p_venue_id;

    if coalesce(v_near_venue, false) is false then
      p_venue_id := null;
    end if;
  end if;

  if p_event_id is not null then
    select e.end_time into v_event_end from public.events e where e.id = p_event_id;
  end if;

  insert into public.clips (
    city_id,
    user_id,
    venue_id,
    event_id,
    party_id,
    video_path,
    created_at,
    duration_sec,
    tags,
    crowd_level,
    genre,
    post_lat,
    post_lng,
    post_accuracy_m
  )
  values (
    p_city_id,
    v_user,
    p_venue_id,
    p_event_id,
    p_party_id,
    p_video_path,
    v_now,
    p_duration_sec,
    coalesce(p_tags, '[]'::jsonb),
    p_crowd_level,
    p_genre,
    p_post_lat,
    p_post_lng,
    p_post_accuracy_m
  )
  returning id into v_clip_id;

  if p_venue_id is not null then
    insert into public.chat_rooms(city_id, type, related_id, expires_at)
    values (p_city_id, 'venue', p_venue_id, v_now + interval '60 minutes')
    on conflict(type, related_id)
    do update set expires_at = greatest(public.chat_rooms.expires_at, excluded.expires_at)
    returning id into v_room_id;
  elsif p_event_id is not null then
    insert into public.chat_rooms(city_id, type, related_id, expires_at)
    values (p_city_id, 'event', p_event_id, coalesce(v_event_end, v_now) + interval '1 hour')
    on conflict(type, related_id)
    do update set expires_at = greatest(public.chat_rooms.expires_at, excluded.expires_at)
    returning id into v_room_id;
  elsif p_party_id is not null then
    insert into public.chat_rooms(city_id, type, related_id, expires_at)
    values (p_city_id, 'party', p_party_id, coalesce(v_party_end, v_now) + interval '24 hours')
    on conflict(type, related_id)
    do update set expires_at = greatest(public.chat_rooms.expires_at, excluded.expires_at)
    returning id into v_room_id;
  end if;

  return v_clip_id;
end;
$$;

create or replace function public.get_live_feed(
  p_city_id uuid,
  p_user_lat double precision,
  p_user_lng double precision,
  p_radius_m int default 2000,
  p_category text default 'all',
  p_sort text default 'trending',
  p_open_now boolean default false,
  p_free_entry boolean default false,
  p_trending_only boolean default false,
  p_new_only boolean default false,
  p_limit int default 30
)
returns table (
  id uuid,
  city_id uuid,
  venue_id uuid,
  event_id uuid,
  party_id uuid,
  venue_name text,
  venue_category text,
  distance_m double precision,
  created_at timestamptz,
  visibility_until timestamptz,
  duration_sec int,
  tags text[],
  crowd_level text,
  genre text,
  video_path text,
  post_velocity_60m int,
  chat_velocity_60m int,
  trust_score double precision,
  heat_score double precision,
  user_name text,
  instagram_handle text,
  verified_badge boolean
)
language sql
stable
as $$
  with base as (
    select
      c.id,
      c.city_id,
      c.venue_id,
      c.event_id,
      c.party_id,
      v.name as venue_name,
      v.category as venue_category,
      public.haversine_meters(c.post_lat, c.post_lng, p_user_lat, p_user_lng) as distance_m,
      c.created_at,
      c.visibility_until,
      c.duration_sec,
      coalesce((select array_agg(value::text) from jsonb_array_elements_text(c.tags)), array[]::text[]) as tags,
      c.crowd_level,
      c.genre,
      c.video_path,
      (
        select count(*)::int
        from public.clips c2
        where c2.city_id = c.city_id
          and coalesce(c2.venue_id, c2.event_id, c2.party_id) = coalesce(c.venue_id, c.event_id, c.party_id)
          and c2.created_at > now() - interval '60 minutes'
          and c2.soft_deleted = false
      ) as post_velocity_60m,
      (
        select count(*)::int
        from public.chat_messages cm
        join public.chat_rooms cr on cr.id = cm.room_id
        where cr.type = case when c.venue_id is not null then 'venue' when c.event_id is not null then 'event' else 'party' end
          and cr.related_id = coalesce(c.venue_id, c.event_id, c.party_id)
          and cm.created_at > now() - interval '60 minutes'
          and cm.soft_deleted = false
      ) as chat_velocity_60m,
      up.trust_score,
      (
        (c.view_count * 0.2 + c.save_count * 1.2) +
        ((
          select count(*)::int
          from public.clips c3
          where c3.city_id = c.city_id
            and coalesce(c3.venue_id, c3.event_id, c3.party_id) = coalesce(c.venue_id, c.event_id, c.party_id)
            and c3.created_at > now() - interval '60 minutes'
            and c3.soft_deleted = false
        ) * 3)
      ) * greatest(up.trust_score, 0.25) as heat_score,
      up.name as user_name,
      up.instagram_handle,
      up.verified_badge,
      v.cover_charge,
      v.opening_hours
    from public.clips c
    join public.users_profile up on up.id = c.user_id
    left join public.venues v on v.id = c.venue_id
    where c.city_id = p_city_id
      and c.visibility_until > now()
      and c.soft_deleted = false
      and coalesce(up.shadow_banned, false) = false
      and (p_category = 'all' or lower(coalesce(v.category, 'area pulse')) = lower(p_category))
      and public.haversine_meters(c.post_lat, c.post_lng, p_user_lat, p_user_lng) <= p_radius_m
      and (not p_free_entry or coalesce(v.cover_charge, 0) = 0)
  )
  select
    b.id,
    b.city_id,
    b.venue_id,
    b.event_id,
    b.party_id,
    b.venue_name,
    b.venue_category,
    b.distance_m,
    b.created_at,
    b.visibility_until,
    b.duration_sec,
    b.tags,
    b.crowd_level,
    b.genre,
    b.video_path,
    b.post_velocity_60m,
    b.chat_velocity_60m,
    b.trust_score,
    b.heat_score,
    b.user_name,
    b.instagram_handle,
    b.verified_badge
  from base b
  where (not p_trending_only or b.heat_score >= 8)
    and (not p_new_only or b.created_at >= now() - interval '12 minutes')
  order by
    case when p_sort = 'recent' then extract(epoch from b.created_at) end desc,
    case when p_sort = 'nearest' then b.distance_m end asc,
    case when p_sort = 'trending' then b.heat_score end desc,
    b.created_at desc
  limit greatest(1, least(p_limit, 80));
$$;

create or replace function public.create_chat_message(
  p_room_id uuid,
  p_message_text text
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user uuid := auth.uid();
  v_room record;
  v_count int;
  v_message_id uuid;
  v_post_lat double precision;
  v_post_lng double precision;
begin
  if v_user is null then
    raise exception 'Authentication required';
  end if;

  if p_message_text is null or length(trim(p_message_text)) = 0 then
    raise exception 'Message required';
  end if;

  if p_message_text ~* '(https?:\/\/|www\.|\.com\b|\.in\b|\.org\b|t\.me|discord)' then
    raise exception 'Links are blocked in chat';
  end if;

  if p_message_text ~* '(fuck|bastard|madarchod|bhenchod|chutiya|slut)' then
    raise exception 'Message blocked by moderation';
  end if;

  select * into v_room from public.chat_rooms where id = p_room_id;
  if v_room.id is null then
    raise exception 'Room not found';
  end if;

  if v_room.expires_at <= now() then
    raise exception 'Room expired';
  end if;

  if v_room.type = 'party' then
    if not exists (
      select 1 from public.parties p
      where p.id = v_room.related_id and (
        p.host_user_id = v_user or exists (
          select 1 from public.rsvps r where r.party_id = p.id and r.user_id = v_user and r.status = 'approved'
        )
      )
    ) then
      raise exception 'Only approved RSVPs can chat here';
    end if;
  end if;

  if v_room.type = 'venue' then
    select c.post_lat, c.post_lng
    into v_post_lat, v_post_lng
    from public.clips c
    where c.user_id = v_user and c.created_at > now() - interval '2 hours'
    order by c.created_at desc
    limit 1;

    if v_post_lat is null then
      raise exception 'Venue chat requires nearby presence';
    end if;

    if exists (
      select 1
      from public.venues v
      where v.id = v_room.related_id
        and public.haversine_meters(v.lat, v.lng, v_post_lat, v_post_lng) > 2000
    ) then
      raise exception 'Venue chat is restricted to users within 2km';
    end if;
  end if;

  select count(*) into v_count
  from public.chat_messages
  where sender_id = v_user and created_at > now() - interval '5 minutes';

  if v_count >= 20 then
    raise exception 'Rate limit exceeded: 20 messages per 5 minutes';
  end if;

  insert into public.chat_messages(room_id, sender_id, message_text, visibility_until)
  values (
    p_room_id,
    v_user,
    trim(p_message_text),
    case when v_room.type = 'venue' then now() + interval '2 hours' else now() + interval '24 hours' end
  )
  returning id into v_message_id;

  return v_message_id;
end;
$$;

create or replace function public.admin_soft_delete_clip(p_clip_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_admin uuid := auth.uid();
begin
  if not public.is_admin(v_admin) then
    raise exception 'Admin only';
  end if;

  update public.clips set soft_deleted = true where id = p_clip_id;

  insert into public.admin_audit_log(admin_id, action, target_type, target_id, metadata)
  values (v_admin, 'soft_delete_clip', 'clip', p_clip_id, '{}'::jsonb);
end;
$$;

create or replace function public.admin_toggle_shadowban(p_user_id uuid, p_enabled boolean)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_admin uuid := auth.uid();
begin
  if not public.is_admin(v_admin) then
    raise exception 'Admin only';
  end if;

  update public.users_profile set shadow_banned = p_enabled where id = p_user_id;

  insert into public.admin_audit_log(admin_id, action, target_type, target_id, metadata)
  values (v_admin, 'toggle_shadowban', 'user', p_user_id, jsonb_build_object('enabled', p_enabled));
end;
$$;

grant execute on function public.create_clip(uuid, uuid, uuid, uuid, text, int, jsonb, text, text, double precision, double precision, int) to authenticated;
grant execute on function public.get_live_feed(uuid, double precision, double precision, int, text, text, boolean, boolean, boolean, boolean, int) to authenticated;
grant execute on function public.create_chat_message(uuid, text) to authenticated;
grant execute on function public.admin_soft_delete_clip(uuid) to authenticated;
grant execute on function public.admin_toggle_shadowban(uuid, boolean) to authenticated;

alter table public.cities enable row level security;
alter table public.users_profile enable row level security;
alter table public.venues enable row level security;
alter table public.events enable row level security;
alter table public.parties enable row level security;
alter table public.rsvps enable row level security;
alter table public.clips enable row level security;
alter table public.chat_rooms enable row level security;
alter table public.chat_messages enable row level security;
alter table public.reports enable row level security;
alter table public.admin_audit_log enable row level security;
alter table public.venue_suggestions enable row level security;

create policy "cities_read_auth" on public.cities
for select to authenticated using (active = true);

create policy "users_read_auth" on public.users_profile
for select to authenticated using (true);

create policy "users_insert_self" on public.users_profile
for insert to authenticated with check (id = auth.uid());

create policy "users_update_self_or_admin" on public.users_profile
for update to authenticated using (id = auth.uid() or public.is_admin(auth.uid()))
with check (id = auth.uid() or public.is_admin(auth.uid()));

create policy "venues_read_auth" on public.venues
for select to authenticated using (true);

create policy "venues_write_admin" on public.venues
for all to authenticated using (public.is_admin(auth.uid())) with check (public.is_admin(auth.uid()));

create policy "events_read_auth" on public.events
for select to authenticated using (true);

create policy "events_write_admin" on public.events
for all to authenticated using (public.is_admin(auth.uid())) with check (public.is_admin(auth.uid()));

create policy "parties_read_party_scope" on public.parties
for select to authenticated
using (
  host_user_id = auth.uid()
  or exists (
    select 1 from public.rsvps r where r.party_id = id and r.user_id = auth.uid() and r.status = 'approved'
  )
  or public.is_admin(auth.uid())
);

create policy "parties_create_trusted_hosts" on public.parties
for insert to authenticated
with check (
  host_user_id = auth.uid()
  and exists (
    select 1 from public.users_profile up where up.id = auth.uid() and up.role in ('trusted_host', 'admin')
  )
);

create policy "parties_update_host_or_admin" on public.parties
for update to authenticated
using (host_user_id = auth.uid() or public.is_admin(auth.uid()))
with check (host_user_id = auth.uid() or public.is_admin(auth.uid()));

create policy "rsvps_party_scope" on public.rsvps
for select to authenticated
using (user_id = auth.uid() or exists (select 1 from public.parties p where p.id = party_id and p.host_user_id = auth.uid()) or public.is_admin(auth.uid()));

create policy "rsvps_insert_self" on public.rsvps
for insert to authenticated with check (user_id = auth.uid());

create policy "rsvps_update_host_or_admin" on public.rsvps
for update to authenticated
using (exists (select 1 from public.parties p where p.id = party_id and p.host_user_id = auth.uid()) or public.is_admin(auth.uid()))
with check (exists (select 1 from public.parties p where p.id = party_id and p.host_user_id = auth.uid()) or public.is_admin(auth.uid()));

create policy "clips_read_live" on public.clips
for select to authenticated
using (visibility_until > now() and soft_deleted = false);

create policy "clips_insert_owner" on public.clips
for insert to authenticated with check (user_id = auth.uid());

create policy "clips_update_owner_or_admin" on public.clips
for update to authenticated
using (user_id = auth.uid() or public.is_admin(auth.uid()))
with check (user_id = auth.uid() or public.is_admin(auth.uid()));

create policy "chat_rooms_read_auth" on public.chat_rooms
for select to authenticated using (expires_at > now());

create policy "chat_rooms_write_admin" on public.chat_rooms
for all to authenticated using (public.is_admin(auth.uid())) with check (public.is_admin(auth.uid()));

create policy "chat_messages_read_live" on public.chat_messages
for select to authenticated using (visibility_until > now() and soft_deleted = false);

create policy "chat_messages_insert_sender" on public.chat_messages
for insert to authenticated with check (sender_id = auth.uid());

create policy "chat_messages_update_admin" on public.chat_messages
for update to authenticated using (public.is_admin(auth.uid())) with check (public.is_admin(auth.uid()));

create policy "reports_insert_auth" on public.reports
for insert to authenticated with check (reporter_id = auth.uid());

create policy "reports_read_admin" on public.reports
for select to authenticated using (public.is_admin(auth.uid()));

create policy "reports_update_admin" on public.reports
for update to authenticated using (public.is_admin(auth.uid())) with check (public.is_admin(auth.uid()));

create policy "audit_read_admin" on public.admin_audit_log
for select to authenticated using (public.is_admin(auth.uid()));

create policy "audit_insert_admin" on public.admin_audit_log
for insert to authenticated with check (public.is_admin(auth.uid()));

create policy "venue_suggestions_read_auth" on public.venue_suggestions
for select to authenticated using (true);

create policy "venue_suggestions_insert_auth" on public.venue_suggestions
for insert to authenticated with check (suggested_by = auth.uid());

create policy "venue_suggestions_update_admin" on public.venue_suggestions
for update to authenticated using (public.is_admin(auth.uid())) with check (public.is_admin(auth.uid()));

-- Supabase storage policies for clips bucket
create policy "clips_storage_public_read"
on storage.objects for select
to authenticated
using (bucket_id = 'clips');

create policy "clips_storage_user_insert"
on storage.objects for insert
to authenticated
with check (bucket_id = 'clips' and auth.uid()::text = (storage.foldername(name))[1]);

create policy "clips_storage_user_update"
on storage.objects for update
to authenticated
using (bucket_id = 'clips' and auth.uid()::text = (storage.foldername(name))[1])
with check (bucket_id = 'clips' and auth.uid()::text = (storage.foldername(name))[1]);

create policy "clips_storage_user_delete"
on storage.objects for delete
to authenticated
using (bucket_id = 'clips' and auth.uid()::text = (storage.foldername(name))[1]);

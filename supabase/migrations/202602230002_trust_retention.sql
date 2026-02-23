create table if not exists public.user_mission_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users_profile(id) on delete cascade,
  city_id uuid not null references public.cities(id) on delete cascade,
  mission_key text not null,
  progress int not null default 0,
  target int not null default 1,
  completed boolean not null default false,
  completed_at timestamptz,
  mission_date date not null default current_date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint unique_user_mission_per_day unique (user_id, city_id, mission_key, mission_date)
);

create index if not exists idx_user_mission_progress_user_date
  on public.user_mission_progress(user_id, mission_date desc);

create index if not exists idx_user_mission_progress_city_date
  on public.user_mission_progress(city_id, mission_date desc);

create or replace function public.touch_user_mission_progress_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_user_mission_progress_updated_at on public.user_mission_progress;
create trigger trg_user_mission_progress_updated_at
before update on public.user_mission_progress
for each row
execute function public.touch_user_mission_progress_updated_at();

create or replace function public.upsert_mission_progress(
  p_city_id uuid,
  p_mission_key text,
  p_progress int,
  p_target int,
  p_completed boolean
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user uuid := auth.uid();
  v_id uuid;
begin
  if v_user is null then
    raise exception 'Authentication required';
  end if;

  insert into public.user_mission_progress(user_id, city_id, mission_key, progress, target, completed, completed_at)
  values (
    v_user,
    p_city_id,
    p_mission_key,
    greatest(0, p_progress),
    greatest(1, p_target),
    p_completed,
    case when p_completed then now() else null end
  )
  on conflict (user_id, city_id, mission_key, mission_date)
  do update set
    progress = greatest(public.user_mission_progress.progress, excluded.progress),
    target = excluded.target,
    completed = public.user_mission_progress.completed or excluded.completed,
    completed_at = case
      when public.user_mission_progress.completed_at is not null then public.user_mission_progress.completed_at
      when excluded.completed then now()
      else null
    end
  returning id into v_id;

  return v_id;
end;
$$;

grant execute on function public.upsert_mission_progress(uuid, text, int, int, boolean) to authenticated;

alter table public.user_mission_progress enable row level security;

create policy "mission_progress_read_self_or_admin" on public.user_mission_progress
for select to authenticated
using (
  user_id = auth.uid()
  or exists (select 1 from public.users_profile up where up.id = auth.uid() and up.role = 'admin')
);

create policy "mission_progress_insert_self" on public.user_mission_progress
for insert to authenticated
with check (user_id = auth.uid());

create policy "mission_progress_update_self_or_admin" on public.user_mission_progress
for update to authenticated
using (
  user_id = auth.uid()
  or exists (select 1 from public.users_profile up where up.id = auth.uid() and up.role = 'admin')
)
with check (
  user_id = auth.uid()
  or exists (select 1 from public.users_profile up where up.id = auth.uid() and up.role = 'admin')
);

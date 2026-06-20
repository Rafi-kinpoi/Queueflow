begin;

create table if not exists public.public_table_availability (
  id uuid primary key,
  branch_id uuid not null,
  floor_layout_id uuid not null,
  table_number text not null,
  capacity integer not null,
  section public.table_section not null,
  status public.table_status not null,
  x_position integer not null default 0,
  y_position integer not null default 0,
  created_at timestamptz not null,
  updated_at timestamptz not null
);

alter table public.public_table_availability enable row level security;

drop policy if exists "Public reads table availability" on public.public_table_availability;
create policy "Public reads table availability"
on public.public_table_availability for select
using (true);

drop policy if exists "Public can read table status" on public.tables;

drop policy if exists "Members can read tables" on public.tables;
create policy "Members can read tables"
on public.tables for select
using (public.is_admin() or public.has_branch_membership(branch_id));

create or replace function public.sync_public_table_availability()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if tg_op = 'DELETE' then
    delete from public.public_table_availability where id = old.id;
    return old;
  end if;

  insert into public.public_table_availability (
    id, branch_id, floor_layout_id, table_number, capacity, section, status,
    x_position, y_position, created_at, updated_at
  ) values (
    new.id, new.branch_id, new.branch_id, '', new.capacity, new.section,
    new.status, 0, 0, new.created_at, new.updated_at
  )
  on conflict (id) do update set
    branch_id = excluded.branch_id,
    floor_layout_id = excluded.floor_layout_id,
    capacity = excluded.capacity,
    section = excluded.section,
    status = excluded.status,
    updated_at = excluded.updated_at;

  return new;
end;
$$;

drop trigger if exists sync_public_table_availability on public.tables;
create trigger sync_public_table_availability
after insert or update or delete on public.tables
for each row execute function public.sync_public_table_availability();

insert into public.public_table_availability (
  id, branch_id, floor_layout_id, table_number, capacity, section, status,
  x_position, y_position, created_at, updated_at
)
select
  id, branch_id, branch_id, '', capacity, section, status, 0, 0, created_at,
  updated_at
from public.tables
on conflict (id) do update set
  branch_id = excluded.branch_id,
  floor_layout_id = excluded.floor_layout_id,
  capacity = excluded.capacity,
  section = excluded.section,
  status = excluded.status,
  updated_at = excluded.updated_at;

revoke all on public.public_table_availability from public;
grant select on public.public_table_availability to anon, authenticated;
revoke all on function public.sync_public_table_availability() from public, anon, authenticated;

do $$
begin
  alter publication supabase_realtime add table public.public_table_availability;
exception
  when duplicate_object then null;
end $$;

commit;

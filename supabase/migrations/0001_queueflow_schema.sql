create extension if not exists pgcrypto;

do $$
begin
  create type public.user_role as enum ('customer', 'restaurant_owner', 'restaurant_staff', 'admin');
exception
  when duplicate_object then null;
end $$;

alter type public.user_role add value if not exists 'restaurant_owner';

do $$
begin
  create type public.branch_member_role as enum ('owner', 'manager', 'staff');
exception
  when duplicate_object then null;
end $$;

do $$
begin
  create type public.staff_invitation_status as enum ('pending', 'accepted', 'cancelled');
exception
  when duplicate_object then null;
end $$;

do $$
begin
  create type public.activity_event_type as enum (
    'restaurant_created',
    'branch_created',
    'owner_membership_created',
    'staff_invited',
    'queue_joined'
  );
exception
  when duplicate_object then null;
end $$;

do $$
begin
  create type public.notification_audience as enum ('customer', 'staff');
exception
  when duplicate_object then null;
end $$;

do $$
begin
  create type public.notification_type as enum (
    'queue_joined',
    'queue_called',
    'reservation_created',
    'reservation_confirmed',
    'reservation_cancelled',
    'staff_invited'
  );
exception
  when duplicate_object then null;
end $$;

do $$
begin
  create type public.analytics_event_type as enum (
    'queue_joined',
    'queue_called',
    'customer_seated',
    'queue_cancelled',
    'reservation_created',
    'reservation_confirmed',
    'reservation_cancelled',
    'table_occupied',
    'table_freed',
    'menu_item_unavailable'
  );
exception
  when duplicate_object then null;
end $$;

do $$
begin
  create type public.reservation_status as enum ('pending', 'confirmed', 'cancelled', 'completed');
exception
  when duplicate_object then null;
end $$;

do $$
begin
  create type public.queue_entry_status as enum ('waiting', 'called', 'seated', 'cancelled', 'no_show');
exception
  when duplicate_object then null;
end $$;

do $$
begin
  create type public.table_status as enum ('available', 'seating_now', 'occupied', 'finishing_soon', 'reserved', 'cleaning', 'offline');
exception
  when duplicate_object then null;
end $$;

do $$
begin
  create type public.table_section as enum ('indoor', 'patio', 'bar', 'private_room');
exception
  when duplicate_object then null;
end $$;

do $$
begin
  create type public.restaurant_integration_type as enum (
    'digital_queue',
    'pos_turnover',
    'manual_dashboard'
  );
exception
  when duplicate_object then null;
end $$;

do $$
begin
  create type public.restaurant_partner_category as enum (
    'fully_integrated',
    'partially_digital',
    'traditional'
  );
exception
  when duplicate_object then null;
end $$;

do $$
begin
  create type public.referral_source as enum (
    'queueflow_listing',
    'featured_listing',
    'hotel',
    'travel_agency',
    'tourism_organization',
    'mosque_community',
    'direct',
    'other'
  );
exception
  when duplicate_object then null;
end $$;

do $$
begin
  create type public.attribution_status as enum (
    'viewed',
    'queue_joined',
    'reservation_created',
    'completed_visit'
  );
exception
  when duplicate_object then null;
end $$;

do $$
begin
  create type public.tourism_partner_type as enum (
    'hotel',
    'travel_agency',
    'tourism_organization',
    'mosque_community'
  );
exception
  when duplicate_object then null;
end $$;

do $$
begin
  create type public.commission_model as enum (
    'percentage',
    'fixed_completed_visit'
  );
exception
  when duplicate_object then null;
end $$;

do $$
begin
  create type public.commission_event_status as enum (
    'pending',
    'eligible',
    'calculated',
    'void'
  );
exception
  when duplicate_object then null;
end $$;

create table if not exists public.users (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  email text not null unique,
  phone text,
  role public.user_role not null default 'customer',
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.users
add column if not exists role public.user_role not null default 'customer';

create table if not exists public.restaurant_organizations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  owner_user_id uuid references public.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.restaurant_branch (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid references public.restaurant_organizations(id) on delete set null,
  slug text not null unique,
  name text not null,
  description text not null,
  cuisine text not null,
  neighborhood text not null,
  address text not null,
  phone text,
  halal_certified boolean not null default false,
  rating numeric(2, 1) not null check (rating >= 0 and rating <= 5),
  hero_image_url text not null,
  integration_type public.restaurant_integration_type not null default 'manual_dashboard',
  integration_provider text,
  integration_notes text,
  partner_category public.restaurant_partner_category not null default 'traditional',
  customer_satisfaction_score numeric(5, 2) not null default 0 check (customer_satisfaction_score between 0 and 100),
  queue_reliability_score numeric(5, 2) not null default 0 check (queue_reliability_score between 0 and 100),
  queue_accuracy_score numeric(5, 2) not null default 0 check (queue_accuracy_score between 0 and 100),
  queueflow_verified boolean not null default false,
  featured_eligible boolean not null default false,
  sponsored boolean not null default false,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.restaurant_branch
add column if not exists organization_id uuid references public.restaurant_organizations(id) on delete set null;

alter table public.restaurant_branch
add column if not exists integration_type public.restaurant_integration_type not null default 'manual_dashboard';

alter table public.restaurant_branch
add column if not exists integration_provider text;

alter table public.restaurant_branch
add column if not exists integration_notes text;

alter table public.restaurant_branch
add column if not exists partner_category public.restaurant_partner_category not null default 'traditional';

alter table public.restaurant_branch
add column if not exists customer_satisfaction_score numeric(5, 2) not null default 0 check (customer_satisfaction_score between 0 and 100);

alter table public.restaurant_branch
add column if not exists queue_reliability_score numeric(5, 2) not null default 0 check (queue_reliability_score between 0 and 100);

alter table public.restaurant_branch
add column if not exists queue_accuracy_score numeric(5, 2) not null default 0 check (queue_accuracy_score between 0 and 100);

alter table public.restaurant_branch
add column if not exists queueflow_verified boolean not null default false;

alter table public.restaurant_branch
add column if not exists featured_eligible boolean not null default false;

alter table public.restaurant_branch
add column if not exists sponsored boolean not null default false;

create table if not exists public.branch_memberships (
  id uuid primary key default gen_random_uuid(),
  branch_id uuid not null references public.restaurant_branch(id) on delete cascade,
  user_id uuid not null references public.users(id) on delete cascade,
  role public.branch_member_role not null default 'staff',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (branch_id, user_id)
);

create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null unique,
  description text,
  created_at timestamptz not null default now()
);

create table if not exists public.branch_categories (
  branch_id uuid not null references public.restaurant_branch(id) on delete cascade,
  category_id uuid not null references public.categories(id) on delete cascade,
  primary key (branch_id, category_id)
);

create table if not exists public.menu (
  id uuid primary key default gen_random_uuid(),
  branch_id uuid not null references public.restaurant_branch(id) on delete cascade,
  name text not null,
  description text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.menu_items (
  id uuid primary key default gen_random_uuid(),
  menu_id uuid not null references public.menu(id) on delete cascade,
  name text not null,
  description text not null,
  price_cents integer not null check (price_cents >= 0),
  currency text not null default 'USD',
  item_category text not null default 'Main dishes',
  image_url text,
  is_popular boolean not null default false,
  is_available boolean not null default true,
  display_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (menu_id, name)
);

alter table public.menu_items
add column if not exists item_category text not null default 'Main dishes';

alter table public.menu_items
add column if not exists image_url text;

create table if not exists public.floor_layout (
  id uuid primary key default gen_random_uuid(),
  branch_id uuid not null references public.restaurant_branch(id) on delete cascade,
  name text not null,
  version integer not null default 1,
  is_active boolean not null default true,
  width integer not null default 1200,
  height integer not null default 800,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (branch_id, version)
);

create table if not exists public.tables (
  id uuid primary key default gen_random_uuid(),
  branch_id uuid not null references public.restaurant_branch(id) on delete cascade,
  floor_layout_id uuid not null references public.floor_layout(id) on delete cascade,
  table_number text not null,
  capacity integer not null check (capacity > 0),
  section public.table_section not null,
  status public.table_status not null default 'available',
  x_position integer not null default 0,
  y_position integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (branch_id, table_number)
);

create table if not exists public.live_queue (
  id uuid primary key default gen_random_uuid(),
  branch_id uuid not null unique references public.restaurant_branch(id) on delete cascade,
  status text not null default 'open',
  current_queue_length integer not null default 0 check (current_queue_length >= 0),
  quoted_wait_minutes integer not null default 0 check (quoted_wait_minutes >= 0),
  seating_pace text not null,
  average_party_size numeric(3, 1) not null default 2.0 check (average_party_size > 0),
  last_updated_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.live_queue
add column if not exists current_queue_length integer not null default 0 check (current_queue_length >= 0);

create table if not exists public.queue_entries (
  id uuid primary key default gen_random_uuid(),
  live_queue_id uuid not null references public.live_queue(id) on delete cascade,
  branch_id uuid not null references public.restaurant_branch(id) on delete cascade,
  user_id uuid references public.users(id) on delete set null,
  guest_name text not null,
  guest_phone text,
  notes text,
  party_size integer not null check (party_size > 0),
  position integer not null check (position > 0),
  status public.queue_entry_status not null default 'waiting',
  quoted_wait_minutes integer not null default 0 check (quoted_wait_minutes >= 0),
  estimated_call_time timestamptz not null,
  joined_at timestamptz not null default now(),
  called_at timestamptz,
  seated_at timestamptz,
  cancelled_at timestamptz,
  no_show_at timestamptz
);

alter table public.queue_entries
add column if not exists notes text;

create table if not exists public.operating_hours (
  id uuid primary key default gen_random_uuid(),
  branch_id uuid not null references public.restaurant_branch(id) on delete cascade,
  day_of_week integer not null check (day_of_week between 0 and 6),
  opens_at time not null,
  closes_at time not null,
  is_closed boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (branch_id, day_of_week)
);

create table if not exists public.staff_invitations (
  id uuid primary key default gen_random_uuid(),
  branch_id uuid not null references public.restaurant_branch(id) on delete cascade,
  invited_email text not null,
  token text not null default encode(gen_random_bytes(24), 'hex'),
  role public.branch_member_role not null default 'staff',
  status public.staff_invitation_status not null default 'pending',
  invited_by uuid references public.users(id) on delete set null,
  accepted_by uuid references public.users(id) on delete set null,
  expires_at timestamptz not null default now() + interval '7 days',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (branch_id, invited_email)
);

alter table public.staff_invitations
add column if not exists token text not null default encode(gen_random_bytes(24), 'hex');

alter table public.staff_invitations
add column if not exists accepted_by uuid references public.users(id) on delete set null;

alter table public.staff_invitations
add column if not exists expires_at timestamptz not null default now() + interval '7 days';

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.users(id) on delete cascade,
  branch_id uuid references public.restaurant_branch(id) on delete cascade,
  audience public.notification_audience not null,
  type public.notification_type not null,
  title text not null,
  message text not null,
  read_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.analytics_events (
  id uuid primary key default gen_random_uuid(),
  branch_id uuid not null references public.restaurant_branch(id) on delete cascade,
  event_type public.analytics_event_type not null,
  occurred_at timestamptz not null default now(),
  day_of_week integer not null default extract(dow from now())::integer,
  time_of_day time not null default now()::time,
  party_size integer,
  queue_length integer,
  wait_time_estimated integer,
  wait_time_actual integer,
  table_id uuid references public.tables(id) on delete set null,
  table_turnover_time integer,
  reservation_count integer,
  metadata jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.activity_logs (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid references public.restaurant_organizations(id) on delete set null,
  branch_id uuid references public.restaurant_branch(id) on delete cascade,
  actor_user_id uuid references public.users(id) on delete set null,
  event_type public.activity_event_type not null,
  message text not null,
  metadata jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.reservations (
  id uuid primary key default gen_random_uuid(),
  branch_id uuid not null references public.restaurant_branch(id) on delete cascade,
  user_id uuid references public.users(id) on delete set null,
  guest_name text not null,
  guest_email text,
  guest_phone text,
  party_size integer not null check (party_size > 0),
  reservation_time timestamptz not null,
  status public.reservation_status not null default 'pending',
  special_requests text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.reservation_tables (
  reservation_id uuid not null references public.reservations(id) on delete cascade,
  table_id uuid not null references public.tables(id) on delete restrict,
  primary key (reservation_id, table_id)
);

create table if not exists public.tourism_partners (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  partner_type public.tourism_partner_type not null,
  referral_code text not null unique,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.acquisition_referrals (
  id uuid primary key default gen_random_uuid(),
  branch_id uuid not null references public.restaurant_branch(id) on delete cascade,
  user_id uuid references public.users(id) on delete set null,
  tourism_partner_id uuid references public.tourism_partners(id) on delete set null,
  referral_source public.referral_source not null default 'queueflow_listing',
  customer_source text not null default 'queueflow',
  source_reference text,
  referral_code text,
  attribution_status public.attribution_status not null default 'viewed',
  queue_entry_id uuid references public.queue_entries(id) on delete set null,
  reservation_id uuid references public.reservations(id) on delete set null,
  created_at timestamptz not null default now(),
  converted_at timestamptz
);

create table if not exists public.completed_visits (
  id uuid primary key default gen_random_uuid(),
  branch_id uuid not null references public.restaurant_branch(id) on delete cascade,
  user_id uuid references public.users(id) on delete set null,
  referral_id uuid references public.acquisition_referrals(id) on delete set null,
  queue_entry_id uuid references public.queue_entries(id) on delete set null,
  reservation_id uuid references public.reservations(id) on delete set null,
  party_size integer not null default 1 check (party_size > 0),
  completed_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  check (queue_entry_id is not null or reservation_id is not null)
);

create table if not exists public.commission_rules (
  id uuid primary key default gen_random_uuid(),
  branch_id uuid not null references public.restaurant_branch(id) on delete cascade,
  model public.commission_model not null,
  rate_basis_points integer check (rate_basis_points is null or rate_basis_points between 0 and 10000),
  fixed_fee_cents integer check (fixed_fee_cents is null or fixed_fee_cents >= 0),
  currency text not null default 'JPY',
  active boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.commission_events (
  id uuid primary key default gen_random_uuid(),
  commission_rule_id uuid not null references public.commission_rules(id) on delete cascade,
  completed_visit_id uuid not null references public.completed_visits(id) on delete cascade,
  amount_cents integer check (amount_cents is null or amount_cents >= 0),
  currency text not null default 'JPY',
  status public.commission_event_status not null default 'pending',
  created_at timestamptz not null default now(),
  unique (commission_rule_id, completed_visit_id)
);

create index if not exists idx_restaurant_branch_slug on public.restaurant_branch(slug);
create index if not exists idx_restaurant_branch_org on public.restaurant_branch(organization_id);
create index if not exists idx_branch_memberships_user on public.branch_memberships(user_id);
create index if not exists idx_branch_memberships_branch on public.branch_memberships(branch_id);
create index if not exists idx_menu_branch_id on public.menu(branch_id);
create index if not exists idx_menu_items_menu_id on public.menu_items(menu_id);
create index if not exists idx_tables_branch_status on public.tables(branch_id, status);
create index if not exists idx_live_queue_branch_id on public.live_queue(branch_id);
create index if not exists idx_queue_entries_live_queue_status on public.queue_entries(live_queue_id, status, position);
create index if not exists idx_reservations_branch_time on public.reservations(branch_id, reservation_time);
create index if not exists idx_operating_hours_branch on public.operating_hours(branch_id, day_of_week);
create index if not exists idx_staff_invitations_branch on public.staff_invitations(branch_id, status);
create unique index if not exists idx_staff_invitations_token on public.staff_invitations(token);
create index if not exists idx_notifications_user on public.notifications(user_id, created_at desc);
create index if not exists idx_notifications_branch on public.notifications(branch_id, created_at desc);
create index if not exists idx_analytics_events_branch on public.analytics_events(branch_id, occurred_at desc);
create index if not exists idx_activity_logs_branch on public.activity_logs(branch_id, created_at desc);
create index if not exists idx_referrals_branch_created on public.acquisition_referrals(branch_id, created_at desc);
create index if not exists idx_referrals_user on public.acquisition_referrals(user_id, created_at desc);
create index if not exists idx_completed_visits_branch on public.completed_visits(branch_id, completed_at desc);
create index if not exists idx_commission_rules_branch on public.commission_rules(branch_id, active);

create or replace function public.set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create or replace function public.refresh_live_queue_count()
returns trigger as $$
declare
  target_branch uuid;
begin
  target_branch := coalesce(new.branch_id, old.branch_id);

  update public.live_queue
  set
    current_queue_length = (
      select count(*)::integer
      from public.queue_entries
      where queue_entries.branch_id = target_branch
      and queue_entries.status = 'waiting'
    ),
    updated_at = now(),
    last_updated_at = now()
  where live_queue.branch_id = target_branch;

  return coalesce(new, old);
end;
$$ language plpgsql security definer set search_path = public;

drop trigger if exists set_users_updated_at on public.users;
create trigger set_users_updated_at
before update on public.users
for each row execute function public.set_updated_at();

drop trigger if exists set_restaurant_branch_updated_at on public.restaurant_branch;
create trigger set_restaurant_branch_updated_at
before update on public.restaurant_branch
for each row execute function public.set_updated_at();

drop trigger if exists set_restaurant_organizations_updated_at on public.restaurant_organizations;
create trigger set_restaurant_organizations_updated_at
before update on public.restaurant_organizations
for each row execute function public.set_updated_at();

drop trigger if exists set_branch_memberships_updated_at on public.branch_memberships;
create trigger set_branch_memberships_updated_at
before update on public.branch_memberships
for each row execute function public.set_updated_at();

drop trigger if exists set_menu_updated_at on public.menu;
create trigger set_menu_updated_at
before update on public.menu
for each row execute function public.set_updated_at();

drop trigger if exists set_menu_items_updated_at on public.menu_items;
create trigger set_menu_items_updated_at
before update on public.menu_items
for each row execute function public.set_updated_at();

drop trigger if exists set_floor_layout_updated_at on public.floor_layout;
create trigger set_floor_layout_updated_at
before update on public.floor_layout
for each row execute function public.set_updated_at();

drop trigger if exists set_tables_updated_at on public.tables;
create trigger set_tables_updated_at
before update on public.tables
for each row execute function public.set_updated_at();

drop trigger if exists set_operating_hours_updated_at on public.operating_hours;
create trigger set_operating_hours_updated_at
before update on public.operating_hours
for each row execute function public.set_updated_at();

drop trigger if exists set_staff_invitations_updated_at on public.staff_invitations;
create trigger set_staff_invitations_updated_at
before update on public.staff_invitations
for each row execute function public.set_updated_at();

drop trigger if exists set_live_queue_updated_at on public.live_queue;
create trigger set_live_queue_updated_at
before update on public.live_queue
for each row execute function public.set_updated_at();

drop trigger if exists set_reservations_updated_at on public.reservations;
create trigger set_reservations_updated_at
before update on public.reservations
for each row execute function public.set_updated_at();

drop trigger if exists set_tourism_partners_updated_at on public.tourism_partners;
create trigger set_tourism_partners_updated_at
before update on public.tourism_partners
for each row execute function public.set_updated_at();

drop trigger if exists set_commission_rules_updated_at on public.commission_rules;
create trigger set_commission_rules_updated_at
before update on public.commission_rules
for each row execute function public.set_updated_at();

drop trigger if exists refresh_live_queue_count_on_queue_entries on public.queue_entries;
create trigger refresh_live_queue_count_on_queue_entries
after insert or update or delete on public.queue_entries
for each row execute function public.refresh_live_queue_count();

update public.live_queue
set current_queue_length = (
  select count(*)::integer
  from public.queue_entries
  where queue_entries.branch_id = live_queue.branch_id
  and queue_entries.status = 'waiting'
);

alter table public.live_queue replica identity full;
alter table public.queue_entries replica identity full;
alter table public.reservations replica identity full;
alter table public.reservation_tables replica identity full;
alter table public.tables replica identity full;

do $$
begin
  alter publication supabase_realtime add table public.live_queue;
exception
  when duplicate_object then null;
end $$;

do $$
begin
  alter publication supabase_realtime add table public.queue_entries;
exception
  when duplicate_object then null;
end $$;

do $$
begin
  alter publication supabase_realtime add table public.reservations;
exception
  when duplicate_object then null;
end $$;

do $$
begin
  alter publication supabase_realtime add table public.reservation_tables;
exception
  when duplicate_object then null;
end $$;

do $$
begin
  alter publication supabase_realtime add table public.tables;
exception
  when duplicate_object then null;
end $$;

alter table public.users enable row level security;
alter table public.restaurant_organizations enable row level security;
alter table public.restaurant_branch enable row level security;
alter table public.branch_memberships enable row level security;
alter table public.categories enable row level security;
alter table public.branch_categories enable row level security;
alter table public.menu enable row level security;
alter table public.menu_items enable row level security;
alter table public.floor_layout enable row level security;
alter table public.tables enable row level security;
alter table public.live_queue enable row level security;
alter table public.queue_entries enable row level security;
alter table public.reservations enable row level security;
alter table public.reservation_tables enable row level security;
alter table public.operating_hours enable row level security;
alter table public.staff_invitations enable row level security;
alter table public.notifications enable row level security;
alter table public.analytics_events enable row level security;
alter table public.activity_logs enable row level security;
alter table public.tourism_partners enable row level security;
alter table public.acquisition_referrals enable row level security;
alter table public.completed_visits enable row level security;
alter table public.commission_rules enable row level security;
alter table public.commission_events enable row level security;

create or replace function public.current_app_role()
returns text as $$
  select coalesce(auth.jwt() -> 'app_metadata' ->> 'role', 'customer');
$$ language sql stable;

create or replace function public.is_staff_or_admin()
returns boolean as $$
  select public.current_app_role() in ('restaurant_owner', 'restaurant_staff', 'admin');
$$ language sql stable;

create or replace function public.is_admin()
returns boolean as $$
  select public.current_app_role() = 'admin';
$$ language sql stable;

create or replace function public.has_branch_membership(branch uuid)
returns boolean
security definer
set search_path = public
as $$
  select public.is_admin()
    or exists (
      select 1 from public.branch_memberships
      where branch_memberships.branch_id = branch
      and branch_memberships.user_id = auth.uid()
    );
$$ language sql stable;

create or replace function public.can_manage_branch(branch uuid)
returns boolean
security definer
set search_path = public
as $$
  select public.is_admin()
    or exists (
      select 1 from public.branch_memberships
      where branch_memberships.branch_id = branch
      and branch_memberships.user_id = auth.uid()
      and branch_memberships.role in ('owner', 'manager', 'staff')
    );
$$ language sql stable;

create or replace function public.can_own_branch(branch uuid)
returns boolean
security definer
set search_path = public
as $$
  select public.is_admin()
    or exists (
      select 1 from public.branch_memberships
      where branch_memberships.branch_id = branch
      and branch_memberships.user_id = auth.uid()
      and branch_memberships.role in ('owner', 'manager')
    );
$$ language sql stable;

create or replace function public.can_bootstrap_branch_membership(branch uuid)
returns boolean
security definer
set search_path = public
as $$
  select public.is_admin()
    or public.can_own_branch(branch)
    or exists (
      select 1
      from public.restaurant_branch
      join public.restaurant_organizations
        on restaurant_organizations.id = restaurant_branch.organization_id
      where restaurant_branch.id = branch
      and restaurant_organizations.owner_user_id = auth.uid()
    );
$$ language sql stable;

create or replace function public.join_queue_atomic(
  p_branch_id uuid,
  p_user_id uuid,
  p_guest_name text,
  p_guest_phone text,
  p_party_size integer,
  p_notes text default null
)
returns public.queue_entries
language plpgsql
security definer
set search_path = public
as $$
declare
  target_queue public.live_queue%rowtype;
  existing_entry public.queue_entries%rowtype;
  next_position integer;
  inserted_entry public.queue_entries%rowtype;
begin
  if auth.uid() is null or p_user_id is distinct from auth.uid() then
    raise exception 'Queue entry user must match the authenticated user.';
  end if;

  if p_party_size is null or p_party_size < 1 then
    raise exception 'Party size must be greater than zero.';
  end if;

  select *
  into target_queue
  from public.live_queue
  where branch_id = p_branch_id
  and status = 'open'
  for update;

  if not found then
    raise exception 'This restaurant is not accepting queue entries right now.';
  end if;

  select *
  into existing_entry
  from public.queue_entries
  where branch_id = p_branch_id
  and user_id = p_user_id
  and status in ('waiting', 'called')
  order by joined_at desc
  limit 1;

  if found then
    return existing_entry;
  end if;

  select coalesce(max(position), 0) + 1
  into next_position
  from public.queue_entries
  where branch_id = p_branch_id
  and status in ('waiting', 'called');

  insert into public.queue_entries (
    live_queue_id,
    branch_id,
    user_id,
    guest_name,
    guest_phone,
    notes,
    party_size,
    position,
    status,
    quoted_wait_minutes,
    estimated_call_time,
    joined_at
  ) values (
    target_queue.id,
    p_branch_id,
    p_user_id,
    coalesce(nullif(trim(p_guest_name), ''), 'QueueFlow Guest'),
    nullif(trim(coalesce(p_guest_phone, '')), ''),
    nullif(trim(coalesce(p_notes, '')), ''),
    p_party_size,
    next_position,
    'waiting',
    target_queue.quoted_wait_minutes,
    now() + make_interval(mins => target_queue.quoted_wait_minutes + greatest(next_position - 1, 0) * 3),
    now()
  )
  returning * into inserted_entry;

  update public.live_queue
  set
    current_queue_length = (
      select count(*)::integer
      from public.queue_entries
      where queue_entries.branch_id = p_branch_id
      and queue_entries.status = 'waiting'
    ),
    last_updated_at = now(),
    updated_at = now()
  where id = target_queue.id;

  insert into public.activity_logs (
    organization_id,
    branch_id,
    actor_user_id,
    event_type,
    message,
    metadata
  )
  select
    restaurant_branch.organization_id,
    p_branch_id,
    p_user_id,
    'queue_joined',
    'Customer joined the virtual queue.',
    jsonb_build_object('queue_entry_id', inserted_entry.id, 'position', inserted_entry.position, 'party_size', inserted_entry.party_size)
  from public.restaurant_branch
  where restaurant_branch.id = p_branch_id;

  insert into public.notifications (
    user_id,
    branch_id,
    audience,
    type,
    title,
    message
  ) values (
    p_user_id,
    p_branch_id,
    'customer',
    'queue_joined',
    'You joined the queue',
    'Your virtual queue position is #' || inserted_entry.position || '.'
  );

  insert into public.analytics_events (
    branch_id,
    event_type,
    occurred_at,
    day_of_week,
    time_of_day,
    party_size,
    queue_length,
    wait_time_estimated,
    metadata
  ) values (
    p_branch_id,
    'queue_joined',
    now(),
    extract(dow from now())::integer,
    now()::time,
    inserted_entry.party_size,
    (
      select count(*)::integer
      from public.queue_entries
      where queue_entries.branch_id = p_branch_id
      and queue_entries.status = 'waiting'
    ),
    inserted_entry.quoted_wait_minutes,
    jsonb_build_object('queue_entry_id', inserted_entry.id, 'position', inserted_entry.position)
  );

  return inserted_entry;
end;
$$;

create or replace function public.accept_staff_invitation(p_token text)
returns public.staff_invitations
language plpgsql
security definer
set search_path = public
as $$
declare
  target_invitation public.staff_invitations%rowtype;
  current_email text;
begin
  if auth.uid() is null then
    raise exception 'You must be logged in to accept a staff invitation.';
  end if;

  current_email := lower(coalesce(auth.jwt() ->> 'email', ''));

  select *
  into target_invitation
  from public.staff_invitations
  where token = p_token
  for update;

  if not found then
    raise exception 'Invitation not found.';
  end if;

  if target_invitation.status <> 'pending' then
    raise exception 'Invitation has already been used.';
  end if;

  if target_invitation.expires_at < now() then
    raise exception 'Invitation has expired.';
  end if;

  if current_email <> '' and lower(target_invitation.invited_email) <> current_email then
    raise exception 'Invitation email does not match the signed-in user.';
  end if;

  insert into public.branch_memberships (
    branch_id,
    user_id,
    role
  ) values (
    target_invitation.branch_id,
    auth.uid(),
    target_invitation.role
  )
  on conflict (branch_id, user_id)
  do update set
    role = excluded.role,
    updated_at = now();

  update public.staff_invitations
  set
    status = 'accepted',
    accepted_by = auth.uid(),
    updated_at = now()
  where id = target_invitation.id
  returning * into target_invitation;

  insert into public.notifications (
    user_id,
    branch_id,
    audience,
    type,
    title,
    message
  ) values (
    auth.uid(),
    target_invitation.branch_id,
    'staff',
    'staff_invited',
    'Staff invitation accepted',
    'A staff member accepted their QueueFlow branch invitation.'
  );

  return target_invitation;
end;
$$;

drop policy if exists "Users can read own profile" on public.users;
create policy "Users can read own profile"
on public.users for select
using (auth.uid() = id or public.is_staff_or_admin());

drop policy if exists "Users can create own profile" on public.users;
create policy "Users can create own profile"
on public.users for insert
with check (auth.uid() = id);

drop policy if exists "Users can update own profile" on public.users;
create policy "Users can update own profile"
on public.users for update
using (auth.uid() = id or public.is_staff_or_admin())
with check (auth.uid() = id or public.is_staff_or_admin());

drop policy if exists "Users can read owned organizations" on public.restaurant_organizations;
create policy "Users can read owned organizations"
on public.restaurant_organizations for select
using (
  public.is_admin()
  or owner_user_id = auth.uid()
  or exists (
    select 1 from public.restaurant_branch
    join public.branch_memberships
      on branch_memberships.branch_id = restaurant_branch.id
    where restaurant_branch.organization_id = restaurant_organizations.id
    and branch_memberships.user_id = auth.uid()
  )
);

drop policy if exists "Owners can manage organizations" on public.restaurant_organizations;
create policy "Owners can manage organizations"
on public.restaurant_organizations for all
using (public.is_admin() or owner_user_id = auth.uid())
with check (public.is_admin() or owner_user_id = auth.uid());

drop policy if exists "Users can read branch memberships" on public.branch_memberships;
create policy "Users can read branch memberships"
on public.branch_memberships for select
using (
  public.is_admin()
  or user_id = auth.uid()
  or public.can_own_branch(branch_id)
);

drop policy if exists "Owners can manage branch memberships" on public.branch_memberships;
create policy "Owners can manage branch memberships"
on public.branch_memberships for all
using (public.is_admin() or public.can_bootstrap_branch_membership(branch_id))
with check (public.is_admin() or public.can_bootstrap_branch_membership(branch_id));

drop policy if exists "Public can read restaurant branches" on public.restaurant_branch;
create policy "Public can read restaurant branches"
on public.restaurant_branch for select
using (active = true);

drop policy if exists "Staff can manage restaurant branches" on public.restaurant_branch;
create policy "Staff can manage restaurant branches"
on public.restaurant_branch for all
using (public.can_own_branch(id))
with check (
  public.can_own_branch(id)
  or public.is_admin()
  or exists (
    select 1 from public.restaurant_organizations
    where restaurant_organizations.id = restaurant_branch.organization_id
    and restaurant_organizations.owner_user_id = auth.uid()
  )
);

drop policy if exists "Public can read categories" on public.categories;
create policy "Public can read categories"
on public.categories for select
using (true);

drop policy if exists "Staff can manage categories" on public.categories;
create policy "Staff can manage categories"
on public.categories for all
using (public.is_staff_or_admin())
with check (public.is_staff_or_admin());

drop policy if exists "Public can read branch categories" on public.branch_categories;
create policy "Public can read branch categories"
on public.branch_categories for select
using (true);

drop policy if exists "Staff can manage branch categories" on public.branch_categories;
create policy "Staff can manage branch categories"
on public.branch_categories for all
using (public.can_own_branch(branch_id))
with check (public.can_own_branch(branch_id));

drop policy if exists "Public can read menus" on public.menu;
create policy "Public can read menus"
on public.menu for select
using (is_active = true);

drop policy if exists "Staff can manage menus" on public.menu;
create policy "Staff can manage menus"
on public.menu for all
using (public.can_manage_branch(branch_id))
with check (public.can_manage_branch(branch_id));

drop policy if exists "Public can read menu items" on public.menu_items;
create policy "Public can read menu items"
on public.menu_items for select
using (
  is_available = true
  or exists (
    select 1 from public.menu
    where menu.id = menu_items.menu_id
    and public.has_branch_membership(menu.branch_id)
  )
);

drop policy if exists "Staff can manage menu items" on public.menu_items;
create policy "Staff can manage menu items"
on public.menu_items for all
using (
  exists (
    select 1 from public.menu
    where menu.id = menu_items.menu_id
    and public.can_manage_branch(menu.branch_id)
  )
)
with check (
  exists (
    select 1 from public.menu
    where menu.id = menu_items.menu_id
    and public.can_manage_branch(menu.branch_id)
  )
);

drop policy if exists "Staff can read floor layouts" on public.floor_layout;
create policy "Staff can read floor layouts"
on public.floor_layout for select
using (public.can_manage_branch(branch_id));

drop policy if exists "Staff can manage floor layouts" on public.floor_layout;
create policy "Staff can manage floor layouts"
on public.floor_layout for all
using (public.can_own_branch(branch_id))
with check (public.can_own_branch(branch_id));

drop policy if exists "Public can read table status" on public.tables;
create policy "Public can read table status"
on public.tables for select
using (true);

drop policy if exists "Staff can manage tables" on public.tables;
create policy "Staff can manage tables"
on public.tables for all
using (public.can_manage_branch(branch_id))
with check (public.can_manage_branch(branch_id));

drop policy if exists "Public can read live queue" on public.live_queue;
create policy "Public can read live queue"
on public.live_queue for select
using (true);

drop policy if exists "Staff can manage live queue" on public.live_queue;
create policy "Staff can manage live queue"
on public.live_queue for all
using (public.can_manage_branch(branch_id))
with check (public.can_manage_branch(branch_id));

drop policy if exists "Public can read queue entries" on public.queue_entries;
drop policy if exists "Members can read queue entries" on public.queue_entries;
create policy "Members can read queue entries"
on public.queue_entries for select
using (user_id = auth.uid() or public.has_branch_membership(branch_id));

drop policy if exists "Users can join queues" on public.queue_entries;
create policy "Users can join queues"
on public.queue_entries for insert
with check (user_id = auth.uid());

drop policy if exists "Users can cancel own queue entries" on public.queue_entries;
create policy "Users can cancel own queue entries"
on public.queue_entries for update
using (user_id = auth.uid() or public.can_manage_branch(branch_id))
with check (user_id = auth.uid() or public.can_manage_branch(branch_id));

drop policy if exists "Users can read own reservations" on public.reservations;
create policy "Users can read own reservations"
on public.reservations for select
using (user_id = auth.uid() or public.has_branch_membership(branch_id));

drop policy if exists "Users can create reservations" on public.reservations;
create policy "Users can create reservations"
on public.reservations for insert
with check (user_id = auth.uid());

drop policy if exists "Staff can update reservations" on public.reservations;
create policy "Staff can update reservations"
on public.reservations for update
using (public.can_manage_branch(branch_id))
with check (public.can_manage_branch(branch_id));

drop policy if exists "Reservation table access" on public.reservation_tables;
create policy "Reservation table access"
on public.reservation_tables for select
using (
  public.is_admin()
  or exists (
    select 1 from public.reservations
    where reservations.id = reservation_tables.reservation_id
    and (
      reservations.user_id = auth.uid()
      or public.has_branch_membership(reservations.branch_id)
    )
  )
);

drop policy if exists "Reservation table staff writes" on public.reservation_tables;
create policy "Reservation table staff writes"
on public.reservation_tables for all
using (
  public.is_admin()
  or exists (
    select 1 from public.reservations
    where reservations.id = reservation_tables.reservation_id
    and public.can_manage_branch(reservations.branch_id)
  )
)
with check (
  public.is_admin()
  or exists (
    select 1 from public.reservations
    where reservations.id = reservation_tables.reservation_id
    and public.can_manage_branch(reservations.branch_id)
  )
);

drop policy if exists "Reservation owners can create initial table bridge" on public.reservation_tables;
create policy "Reservation owners can create initial table bridge"
on public.reservation_tables for insert
with check (
  exists (
    select 1 from public.reservations
    where reservations.id = reservation_tables.reservation_id
    and reservations.user_id = auth.uid()
  )
);

drop policy if exists "Public can read operating hours" on public.operating_hours;
create policy "Public can read operating hours"
on public.operating_hours for select
using (true);

drop policy if exists "Owners can manage operating hours" on public.operating_hours;
create policy "Owners can manage operating hours"
on public.operating_hours for all
using (public.can_own_branch(branch_id))
with check (public.can_own_branch(branch_id));

drop policy if exists "Members can read staff invitations" on public.staff_invitations;
create policy "Members can read staff invitations"
on public.staff_invitations for select
using (public.can_own_branch(branch_id));

drop policy if exists "Owners can manage staff invitations" on public.staff_invitations;
create policy "Owners can manage staff invitations"
on public.staff_invitations for all
using (public.can_own_branch(branch_id))
with check (public.can_own_branch(branch_id));

drop policy if exists "Users can read own notifications" on public.notifications;
create policy "Users can read own notifications"
on public.notifications for select
using (
  user_id = auth.uid()
  or public.is_admin()
  or (
    audience = 'staff'
    and branch_id is not null
    and public.has_branch_membership(branch_id)
  )
);

drop policy if exists "Users can create scoped notifications" on public.notifications;
create policy "Users can create scoped notifications"
on public.notifications for insert
with check (
  user_id = auth.uid()
  or public.is_admin()
  or (
    branch_id is not null
    and public.has_branch_membership(branch_id)
  )
);

drop policy if exists "Users can mark own notifications read" on public.notifications;
create policy "Users can mark own notifications read"
on public.notifications for update
using (
  user_id = auth.uid()
  or (
    audience = 'staff'
    and branch_id is not null
    and public.has_branch_membership(branch_id)
  )
)
with check (
  user_id = auth.uid()
  or (
    audience = 'staff'
    and branch_id is not null
    and public.has_branch_membership(branch_id)
  )
);

drop policy if exists "Members can read analytics events" on public.analytics_events;
create policy "Members can read analytics events"
on public.analytics_events for select
using (public.is_admin() or public.has_branch_membership(branch_id));

drop policy if exists "Members can create analytics events" on public.analytics_events;
create policy "Members can create analytics events"
on public.analytics_events for insert
with check (auth.uid() is not null or public.is_admin() or public.has_branch_membership(branch_id));

drop policy if exists "Members can read activity logs" on public.activity_logs;
create policy "Members can read activity logs"
on public.activity_logs for select
using (
  public.is_admin()
  or (branch_id is not null and public.has_branch_membership(branch_id))
  or (
    branch_id is null
    and exists (
      select 1 from public.restaurant_organizations
      where restaurant_organizations.id = activity_logs.organization_id
      and restaurant_organizations.owner_user_id = auth.uid()
    )
  )
);

drop policy if exists "Members can create activity logs" on public.activity_logs;
create policy "Members can create activity logs"
on public.activity_logs for insert
with check (
  public.is_admin()
  or actor_user_id = auth.uid()
  or (branch_id is not null and public.has_branch_membership(branch_id))
);

drop policy if exists "Public can read active tourism partners" on public.tourism_partners;
create policy "Public can read active tourism partners"
on public.tourism_partners for select
using (active or public.is_admin());

drop policy if exists "Admins manage tourism partners" on public.tourism_partners;
create policy "Admins manage tourism partners"
on public.tourism_partners for all
using (public.is_admin())
with check (public.is_admin());

drop policy if exists "Users and members read acquisition referrals" on public.acquisition_referrals;
create policy "Users and members read acquisition referrals"
on public.acquisition_referrals for select
using (
  public.is_admin()
  or user_id = auth.uid()
  or public.has_branch_membership(branch_id)
);

drop policy if exists "Authenticated users create acquisition referrals" on public.acquisition_referrals;
create policy "Authenticated users create acquisition referrals"
on public.acquisition_referrals for insert
with check (
  auth.uid() is not null
  and (user_id is null or user_id = auth.uid())
);

drop policy if exists "Members update acquisition attribution" on public.acquisition_referrals;
create policy "Members update acquisition attribution"
on public.acquisition_referrals for update
using (
  public.is_admin()
  or user_id = auth.uid()
  or public.has_branch_membership(branch_id)
)
with check (
  public.is_admin()
  or user_id = auth.uid()
  or public.has_branch_membership(branch_id)
);

drop policy if exists "Users and members read completed visits" on public.completed_visits;
create policy "Users and members read completed visits"
on public.completed_visits for select
using (
  public.is_admin()
  or user_id = auth.uid()
  or public.has_branch_membership(branch_id)
);

drop policy if exists "Members create completed visits" on public.completed_visits;
create policy "Members create completed visits"
on public.completed_visits for insert
with check (
  public.is_admin()
  or public.has_branch_membership(branch_id)
);

drop policy if exists "Owners manage commission rules" on public.commission_rules;
create policy "Owners manage commission rules"
on public.commission_rules for all
using (public.is_admin() or public.can_own_branch(branch_id))
with check (public.is_admin() or public.can_own_branch(branch_id));

drop policy if exists "Owners read commission events" on public.commission_events;
create policy "Owners read commission events"
on public.commission_events for select
using (
  public.is_admin()
  or exists (
    select 1
    from public.commission_rules
    where commission_rules.id = commission_events.commission_rule_id
    and public.can_own_branch(commission_rules.branch_id)
  )
);

drop policy if exists "Admins manage commission events" on public.commission_events;
create policy "Admins manage commission events"
on public.commission_events for all
using (public.is_admin())
with check (public.is_admin());

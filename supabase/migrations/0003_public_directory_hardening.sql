begin;

drop view if exists public.public_restaurant_branches;

create table if not exists public.public_restaurant_branches (
  id uuid primary key,
  organization_id uuid,
  slug text not null unique,
  name text not null,
  description text not null,
  cuisine text not null,
  neighborhood text not null,
  address text not null,
  phone text,
  halal_certified boolean not null,
  rating numeric(2, 1) not null,
  hero_image_url text not null,
  integration_type public.restaurant_integration_type not null,
  integration_provider text,
  integration_notes text,
  partner_category public.restaurant_partner_category not null,
  customer_satisfaction_score numeric(5, 2) not null,
  queue_reliability_score numeric(5, 2) not null,
  queue_accuracy_score numeric(5, 2) not null,
  queueflow_verified boolean not null,
  featured_eligible boolean not null,
  sponsored boolean not null,
  active boolean not null,
  created_at timestamptz not null,
  updated_at timestamptz not null
);

alter table public.public_restaurant_branches enable row level security;

drop policy if exists "Public reads restaurant directory" on public.public_restaurant_branches;
create policy "Public reads restaurant directory"
on public.public_restaurant_branches for select
using (active = true);

create or replace function public.sync_public_restaurant_branch()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if tg_op = 'DELETE' or new.active = false then
    delete from public.public_restaurant_branches
    where id = coalesce(new.id, old.id);
    return coalesce(new, old);
  end if;

  insert into public.public_restaurant_branches (
    id, organization_id, slug, name, description, cuisine, neighborhood,
    address, phone, halal_certified, rating, hero_image_url, integration_type,
    integration_provider, integration_notes, partner_category,
    customer_satisfaction_score, queue_reliability_score, queue_accuracy_score,
    queueflow_verified, featured_eligible, sponsored, active, created_at,
    updated_at
  ) values (
    new.id, null, new.slug, new.name, new.description, new.cuisine,
    new.neighborhood, new.address, null, new.halal_certified, new.rating,
    new.hero_image_url, new.integration_type, null, null, new.partner_category,
    new.customer_satisfaction_score, new.queue_reliability_score,
    new.queue_accuracy_score, new.queueflow_verified, new.featured_eligible,
    new.sponsored, new.active, new.created_at, new.updated_at
  )
  on conflict (id) do update set
    slug = excluded.slug,
    name = excluded.name,
    description = excluded.description,
    cuisine = excluded.cuisine,
    neighborhood = excluded.neighborhood,
    address = excluded.address,
    halal_certified = excluded.halal_certified,
    rating = excluded.rating,
    hero_image_url = excluded.hero_image_url,
    integration_type = excluded.integration_type,
    partner_category = excluded.partner_category,
    customer_satisfaction_score = excluded.customer_satisfaction_score,
    queue_reliability_score = excluded.queue_reliability_score,
    queue_accuracy_score = excluded.queue_accuracy_score,
    queueflow_verified = excluded.queueflow_verified,
    featured_eligible = excluded.featured_eligible,
    sponsored = excluded.sponsored,
    active = excluded.active,
    updated_at = excluded.updated_at;

  return new;
end;
$$;

drop trigger if exists sync_public_restaurant_branch on public.restaurant_branch;
create trigger sync_public_restaurant_branch
after insert or update or delete on public.restaurant_branch
for each row execute function public.sync_public_restaurant_branch();

insert into public.public_restaurant_branches (
  id, organization_id, slug, name, description, cuisine, neighborhood,
  address, phone, halal_certified, rating, hero_image_url, integration_type,
  integration_provider, integration_notes, partner_category,
  customer_satisfaction_score, queue_reliability_score, queue_accuracy_score,
  queueflow_verified, featured_eligible, sponsored, active, created_at,
  updated_at
)
select
  id, null, slug, name, description, cuisine, neighborhood, address, null,
  halal_certified, rating, hero_image_url, integration_type, null, null,
  partner_category, customer_satisfaction_score, queue_reliability_score,
  queue_accuracy_score, queueflow_verified, featured_eligible, sponsored,
  active, created_at, updated_at
from public.restaurant_branch
where active = true
on conflict (id) do update set
  slug = excluded.slug,
  name = excluded.name,
  description = excluded.description,
  cuisine = excluded.cuisine,
  neighborhood = excluded.neighborhood,
  address = excluded.address,
  halal_certified = excluded.halal_certified,
  rating = excluded.rating,
  hero_image_url = excluded.hero_image_url,
  integration_type = excluded.integration_type,
  partner_category = excluded.partner_category,
  customer_satisfaction_score = excluded.customer_satisfaction_score,
  queue_reliability_score = excluded.queue_reliability_score,
  queue_accuracy_score = excluded.queue_accuracy_score,
  queueflow_verified = excluded.queueflow_verified,
  featured_eligible = excluded.featured_eligible,
  sponsored = excluded.sponsored,
  active = excluded.active,
  updated_at = excluded.updated_at;

drop view if exists public.public_tourism_partners;

create table if not exists public.public_tourism_partners (
  id uuid primary key,
  name text not null,
  partner_type public.tourism_partner_type not null
);

alter table public.public_tourism_partners enable row level security;

drop policy if exists "Public reads tourism directory" on public.public_tourism_partners;
create policy "Public reads tourism directory"
on public.public_tourism_partners for select
using (true);

create or replace function public.sync_public_tourism_partner()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if tg_op = 'DELETE' or new.active = false then
    delete from public.public_tourism_partners
    where id = coalesce(new.id, old.id);
    return coalesce(new, old);
  end if;

  insert into public.public_tourism_partners (id, name, partner_type)
  values (new.id, new.name, new.partner_type)
  on conflict (id) do update set
    name = excluded.name,
    partner_type = excluded.partner_type;

  return new;
end;
$$;

drop trigger if exists sync_public_tourism_partner on public.tourism_partners;
create trigger sync_public_tourism_partner
after insert or update or delete on public.tourism_partners
for each row execute function public.sync_public_tourism_partner();

insert into public.public_tourism_partners (id, name, partner_type)
select id, name, partner_type
from public.tourism_partners
where active = true
on conflict (id) do update set
  name = excluded.name,
  partner_type = excluded.partner_type;

revoke all on public.public_restaurant_branches from public;
revoke all on public.public_tourism_partners from public;
grant select on public.public_restaurant_branches to anon, authenticated;
grant select on public.public_tourism_partners to anon, authenticated;

revoke all on function public.sync_public_restaurant_branch() from public, anon, authenticated;
revoke all on function public.sync_public_tourism_partner() from public, anon, authenticated;

commit;

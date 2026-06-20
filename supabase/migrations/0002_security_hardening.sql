begin;

alter table public.staff_invitations
add column if not exists token_hashed boolean not null default false;

update public.staff_invitations
set
  token = encode(digest(token, 'sha256'), 'hex'),
  token_hashed = true
where token_hashed = false;

alter table public.staff_invitations
alter column token set default encode(digest(gen_random_bytes(32), 'sha256'), 'hex');

alter table public.staff_invitations
alter column token_hashed set default true;

create or replace view public.public_restaurant_branches
with (security_barrier = true)
as
select
  id,
  null::uuid as organization_id,
  slug,
  name,
  description,
  cuisine,
  neighborhood,
  address,
  null::text as phone,
  halal_certified,
  rating,
  hero_image_url,
  integration_type,
  null::text as integration_provider,
  null::text as integration_notes,
  partner_category,
  customer_satisfaction_score,
  queue_reliability_score,
  queue_accuracy_score,
  queueflow_verified,
  featured_eligible,
  sponsored,
  active,
  created_at,
  updated_at
from public.restaurant_branch
where active = true;

revoke all on public.public_restaurant_branches from public;
grant select on public.public_restaurant_branches to anon, authenticated;

drop policy if exists "Public can read restaurant branches" on public.restaurant_branch;
drop policy if exists "Members can read restaurant branches" on public.restaurant_branch;
create policy "Members can read restaurant branches"
on public.restaurant_branch for select
using (public.is_admin() or public.has_branch_membership(id));

drop policy if exists "Users can read own profile" on public.users;
create policy "Users can read own profile"
on public.users for select
using (auth.uid() = id or public.is_admin());

drop policy if exists "Staff can manage categories" on public.categories;
create policy "Admins can manage categories"
on public.categories for all
using (public.is_admin())
with check (public.is_admin());

drop policy if exists "Public can read active tourism partners" on public.tourism_partners;

create or replace view public.public_tourism_partners
with (security_barrier = true)
as
select id, name, partner_type
from public.tourism_partners
where active = true;

revoke all on public.public_tourism_partners from public;
grant select on public.public_tourism_partners to anon, authenticated;

create or replace function public.is_branch_owner(branch uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select public.is_admin()
    or exists (
      select 1
      from public.branch_memberships
      where branch_memberships.branch_id = branch
        and branch_memberships.user_id = auth.uid()
        and branch_memberships.role = 'owner'
    )
    or exists (
      select 1
      from public.restaurant_branch
      join public.restaurant_organizations
        on restaurant_organizations.id = restaurant_branch.organization_id
      where restaurant_branch.id = branch
        and restaurant_organizations.owner_user_id = auth.uid()
    );
$$;

create or replace function public.protect_user_security_fields()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if auth.uid() is not null and not public.is_admin() then
    if tg_op = 'INSERT' then
      new.role := 'customer';
    elsif new.role is distinct from old.role or new.email is distinct from old.email then
      raise exception 'Role and email are managed by trusted authentication workflows.';
    end if;
  end if;

  return new;
end;
$$;

drop trigger if exists protect_user_security_fields on public.users;
create trigger protect_user_security_fields
before insert or update on public.users
for each row execute function public.protect_user_security_fields();

create or replace function public.protect_membership_roles()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if new.role = 'owner' and not public.is_branch_owner(new.branch_id) then
    raise exception 'Only an existing owner or admin can grant owner access.';
  end if;

  if tg_op = 'UPDATE' and new.branch_id is distinct from old.branch_id then
    raise exception 'Memberships cannot be moved between branches.';
  end if;

  return new;
end;
$$;

drop trigger if exists protect_membership_roles on public.branch_memberships;
create trigger protect_membership_roles
before insert or update on public.branch_memberships
for each row execute function public.protect_membership_roles();

create or replace function public.protect_staff_invitation()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.invited_email := lower(trim(new.invited_email));

  if new.invited_email = '' or length(new.invited_email) > 254 then
    raise exception 'A valid invitation email is required.';
  end if;

  if new.role = 'owner' then
    raise exception 'Owner access cannot be granted by staff invitation.';
  end if;

  if current_setting('queueflow.trusted_write', true) = 'on' then
    return new;
  end if;

  if tg_op = 'INSERT' and auth.uid() is not null and not public.is_admin() then
    new.invited_by := auth.uid();
    new.status := 'pending';
    new.accepted_by := null;
    new.expires_at := least(new.expires_at, now() + interval '7 days');
  elsif tg_op = 'UPDATE' and not public.is_admin() then
    if new.branch_id is distinct from old.branch_id
      or new.invited_email is distinct from old.invited_email
      or new.token is distinct from old.token
      or new.token_hashed is distinct from old.token_hashed
      or new.role is distinct from old.role
      or new.invited_by is distinct from old.invited_by
      or new.accepted_by is distinct from old.accepted_by
      or new.expires_at is distinct from old.expires_at
      or old.status <> 'pending'
      or new.status <> 'cancelled' then
      raise exception 'Pending invitations may only be cancelled by branch owners.';
    end if;
  end if;

  return new;
end;
$$;

drop trigger if exists protect_staff_invitation on public.staff_invitations;
create trigger protect_staff_invitation
before insert or update on public.staff_invitations
for each row execute function public.protect_staff_invitation();

create or replace function public.protect_queue_entry_mutation()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if new.live_queue_id is distinct from old.live_queue_id
    or new.branch_id is distinct from old.branch_id
    or new.user_id is distinct from old.user_id
    or new.guest_name is distinct from old.guest_name
    or new.guest_phone is distinct from old.guest_phone
    or new.notes is distinct from old.notes
    or new.party_size is distinct from old.party_size
    or new.position is distinct from old.position
    or new.quoted_wait_minutes is distinct from old.quoted_wait_minutes
    or new.estimated_call_time is distinct from old.estimated_call_time
    or new.joined_at is distinct from old.joined_at then
    raise exception 'Immutable queue entry fields cannot be changed.';
  end if;

  if current_setting('queueflow.trusted_write', true) = 'on'
    or public.can_manage_branch(old.branch_id) then
    return new;
  end if;

  if old.user_id = auth.uid()
    and old.status in ('waiting', 'called')
    and new.status = 'cancelled'
    and new.cancelled_at is not null then
    return new;
  end if;

  raise exception 'Customers may only cancel their own active queue entry.';
end;
$$;

drop trigger if exists protect_queue_entry_mutation on public.queue_entries;
create trigger protect_queue_entry_mutation
before update on public.queue_entries
for each row execute function public.protect_queue_entry_mutation();

create or replace function public.protect_reservation_mutation()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if new.branch_id is distinct from old.branch_id
    or new.user_id is distinct from old.user_id
    or new.guest_name is distinct from old.guest_name
    or new.guest_email is distinct from old.guest_email
    or new.guest_phone is distinct from old.guest_phone
    or new.party_size is distinct from old.party_size
    or new.reservation_time is distinct from old.reservation_time
    or new.special_requests is distinct from old.special_requests
    or new.created_at is distinct from old.created_at then
    raise exception 'Immutable reservation fields cannot be changed.';
  end if;

  return new;
end;
$$;

drop trigger if exists protect_reservation_mutation on public.reservations;
create trigger protect_reservation_mutation
before update on public.reservations
for each row execute function public.protect_reservation_mutation();

create or replace function public.validate_table_branch_relationships()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if not exists (
    select 1 from public.floor_layout
    where floor_layout.id = new.floor_layout_id
      and floor_layout.branch_id = new.branch_id
  ) then
    raise exception 'Table and floor layout must belong to the same branch.';
  end if;

  return new;
end;
$$;

drop trigger if exists validate_table_branch_relationships on public.tables;
create trigger validate_table_branch_relationships
before insert or update on public.tables
for each row execute function public.validate_table_branch_relationships();

create or replace function public.validate_queue_branch_relationships()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if not exists (
    select 1 from public.live_queue
    where live_queue.id = new.live_queue_id
      and live_queue.branch_id = new.branch_id
  ) then
    raise exception 'Queue entry and live queue must belong to the same branch.';
  end if;

  return new;
end;
$$;

drop trigger if exists validate_queue_branch_relationships on public.queue_entries;
create trigger validate_queue_branch_relationships
before insert or update on public.queue_entries
for each row execute function public.validate_queue_branch_relationships();

create or replace function public.validate_reservation_table_relationships()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if not exists (
    select 1
    from public.reservations
    join public.tables on tables.id = new.table_id
    where reservations.id = new.reservation_id
      and reservations.branch_id = tables.branch_id
  ) then
    raise exception 'Reservation and table must belong to the same branch.';
  end if;

  return new;
end;
$$;

drop trigger if exists validate_reservation_table_relationships on public.reservation_tables;
create trigger validate_reservation_table_relationships
before insert or update on public.reservation_tables
for each row execute function public.validate_reservation_table_relationships();

create unique index if not exists idx_queue_entries_one_active_per_user_branch
on public.queue_entries(branch_id, user_id)
where user_id is not null and status in ('waiting', 'called');

create unique index if not exists idx_referrals_queue_entry_unique
on public.acquisition_referrals(queue_entry_id)
where queue_entry_id is not null;

create unique index if not exists idx_referrals_reservation_unique
on public.acquisition_referrals(reservation_id)
where reservation_id is not null;

create unique index if not exists idx_completed_visits_queue_entry_unique
on public.completed_visits(queue_entry_id)
where queue_entry_id is not null;

create unique index if not exists idx_completed_visits_reservation_unique
on public.completed_visits(reservation_id)
where reservation_id is not null;

create index if not exists idx_queue_entries_user_status
on public.queue_entries(user_id, status, joined_at desc);

create index if not exists idx_reservations_user_time
on public.reservations(user_id, reservation_time desc);

create index if not exists idx_staff_invitations_email_status
on public.staff_invitations(lower(invited_email), status, expires_at);

create index if not exists idx_analytics_events_type_time
on public.analytics_events(branch_id, event_type, occurred_at desc);

create index if not exists idx_activity_logs_actor
on public.activity_logs(actor_user_id);

create index if not exists idx_activity_logs_organization
on public.activity_logs(organization_id);

create index if not exists idx_analytics_events_table
on public.analytics_events(table_id);

create index if not exists idx_branch_categories_category
on public.branch_categories(category_id);

create index if not exists idx_queue_entries_branch
on public.queue_entries(branch_id);

create index if not exists idx_reservation_tables_table
on public.reservation_tables(table_id);

create index if not exists idx_restaurant_organizations_owner
on public.restaurant_organizations(owner_user_id);

create index if not exists idx_staff_invitations_invited_by
on public.staff_invitations(invited_by);

create index if not exists idx_staff_invitations_accepted_by
on public.staff_invitations(accepted_by);

create index if not exists idx_tables_floor_layout
on public.tables(floor_layout_id);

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

  if p_party_size is null or p_party_size not between 1 and 20 then
    raise exception 'Party size must be between 1 and 20.';
  end if;

  if length(trim(coalesce(p_guest_name, ''))) not between 1 and 120
    or length(trim(coalesce(p_guest_phone, ''))) > 32
    or length(trim(coalesce(p_notes, ''))) > 1000 then
    raise exception 'Queue entry details are invalid.';
  end if;

  select * into target_queue
  from public.live_queue
  where branch_id = p_branch_id and status = 'open'
  for update;

  if not found then
    raise exception 'This restaurant is not accepting queue entries right now.';
  end if;

  select * into existing_entry
  from public.queue_entries
  where branch_id = p_branch_id
    and user_id = auth.uid()
    and status in ('waiting', 'called')
  order by joined_at desc
  limit 1;

  if found then
    return existing_entry;
  end if;

  select coalesce(max(position), 0) + 1 into next_position
  from public.queue_entries
  where branch_id = p_branch_id and status in ('waiting', 'called');

  perform set_config('queueflow.trusted_write', 'on', true);

  insert into public.queue_entries (
    live_queue_id, branch_id, user_id, guest_name, guest_phone, notes,
    party_size, position, status, quoted_wait_minutes, estimated_call_time
  ) values (
    target_queue.id, p_branch_id, auth.uid(), trim(p_guest_name),
    nullif(trim(coalesce(p_guest_phone, '')), ''),
    nullif(trim(coalesce(p_notes, '')), ''),
    p_party_size, next_position, 'waiting', target_queue.quoted_wait_minutes,
    now() + make_interval(mins => target_queue.quoted_wait_minutes + greatest(next_position - 1, 0) * 3)
  )
  returning * into inserted_entry;

  insert into public.activity_logs (
    organization_id, branch_id, actor_user_id, event_type, message, metadata
  )
  select organization_id, p_branch_id, auth.uid(), 'queue_joined',
    'Customer joined the virtual queue.',
    jsonb_build_object('queue_entry_id', inserted_entry.id, 'position', inserted_entry.position, 'party_size', inserted_entry.party_size)
  from public.restaurant_branch where id = p_branch_id;

  insert into public.notifications (
    user_id, branch_id, audience, type, title, message
  ) values (
    auth.uid(), p_branch_id, 'customer', 'queue_joined',
    'You joined the queue',
    'Your virtual queue position is #' || inserted_entry.position || '.'
  );

  insert into public.analytics_events (
    branch_id, event_type, party_size, queue_length, wait_time_estimated, metadata
  ) values (
    p_branch_id, 'queue_joined', inserted_entry.party_size,
    (select count(*)::integer from public.queue_entries where branch_id = p_branch_id and status = 'waiting'),
    inserted_entry.quoted_wait_minutes,
    jsonb_build_object('queue_entry_id', inserted_entry.id, 'position', inserted_entry.position)
  );

  insert into public.acquisition_referrals (
    branch_id, user_id, referral_source, customer_source, source_reference,
    attribution_status, queue_entry_id, converted_at
  ) values (
    p_branch_id, auth.uid(), 'queueflow_listing', 'queueflow_customer_app',
    '/restaurants/' || (select slug from public.restaurant_branch where id = p_branch_id),
    'queue_joined', inserted_entry.id, now()
  )
  on conflict (queue_entry_id) where queue_entry_id is not null do nothing;

  return inserted_entry;
end;
$$;

create or replace function public.cancel_queue_entry(p_entry_id uuid)
returns public.queue_entries
language plpgsql
security definer
set search_path = public
as $$
declare
  target_entry public.queue_entries%rowtype;
begin
  select * into target_entry
  from public.queue_entries
  where id = p_entry_id
  for update;

  if not found or target_entry.user_id is distinct from auth.uid() then
    raise exception 'Queue entry not found.';
  end if;

  if target_entry.status not in ('waiting', 'called') then
    raise exception 'Only an active queue entry can be cancelled.';
  end if;

  perform set_config('queueflow.trusted_write', 'on', true);

  update public.queue_entries
  set status = 'cancelled', cancelled_at = now()
  where id = p_entry_id
  returning * into target_entry;

  insert into public.analytics_events (
    branch_id, event_type, party_size, queue_length, wait_time_estimated, metadata
  ) values (
    target_entry.branch_id, 'queue_cancelled', target_entry.party_size,
    (select count(*)::integer from public.queue_entries where branch_id = target_entry.branch_id and status = 'waiting'),
    target_entry.quoted_wait_minutes,
    jsonb_build_object('queue_entry_id', target_entry.id, 'status', target_entry.status)
  );

  return target_entry;
end;
$$;

create or replace function public.create_reservation_atomic(
  p_branch_id uuid,
  p_guest_name text,
  p_guest_email text,
  p_guest_phone text,
  p_party_size integer,
  p_reservation_time timestamptz,
  p_special_requests text default null,
  p_source_reference text default null
)
returns public.reservations
language plpgsql
security definer
set search_path = public
as $$
declare
  inserted_reservation public.reservations%rowtype;
begin
  if auth.uid() is null then
    raise exception 'You must be logged in to create a reservation.';
  end if;

  if not exists (select 1 from public.restaurant_branch where id = p_branch_id and active) then
    raise exception 'Restaurant branch not found.';
  end if;

  if p_party_size is null or p_party_size not between 1 and 20
    or p_reservation_time < now() + interval '30 minutes'
    or p_reservation_time > now() + interval '1 year'
    or length(trim(coalesce(p_guest_name, ''))) not between 1 and 120
    or length(trim(coalesce(p_guest_email, ''))) > 254
    or length(trim(coalesce(p_guest_phone, ''))) > 32
    or length(trim(coalesce(p_special_requests, ''))) > 1000 then
    raise exception 'Reservation details are invalid.';
  end if;

  insert into public.reservations (
    branch_id, user_id, guest_name, guest_email, guest_phone, party_size,
    reservation_time, status, special_requests
  ) values (
    p_branch_id, auth.uid(), trim(p_guest_name),
    nullif(lower(trim(coalesce(p_guest_email, ''))), ''),
    nullif(trim(coalesce(p_guest_phone, '')), ''),
    p_party_size, p_reservation_time, 'pending',
    nullif(trim(coalesce(p_special_requests, '')), '')
  )
  returning * into inserted_reservation;

  insert into public.notifications (
    user_id, branch_id, audience, type, title, message
  ) values (
    auth.uid(), p_branch_id, 'customer', 'reservation_created',
    'Reservation request received',
    'The restaurant team will review your booking request.'
  );

  insert into public.analytics_events (
    branch_id, event_type, party_size, reservation_count, metadata
  ) values (
    p_branch_id, 'reservation_created', p_party_size, 1,
    jsonb_build_object('reservation_id', inserted_reservation.id, 'status', inserted_reservation.status)
  );

  insert into public.acquisition_referrals (
    branch_id, user_id, referral_source, customer_source, source_reference,
    attribution_status, reservation_id, converted_at
  ) values (
    p_branch_id, auth.uid(), 'queueflow_listing', 'queueflow_customer_app',
    left(p_source_reference, 500), 'reservation_created',
    inserted_reservation.id, now()
  )
  on conflict (reservation_id) where reservation_id is not null do nothing;

  return inserted_reservation;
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
  if auth.uid() is null or length(coalesce(p_token, '')) < 32 then
    raise exception 'A valid authenticated invitation request is required.';
  end if;

  current_email := lower(coalesce(auth.jwt() ->> 'email', ''));
  if current_email = '' then
    raise exception 'The authenticated account does not have a verified email.';
  end if;

  select * into target_invitation
  from public.staff_invitations
  where token = encode(digest(p_token, 'sha256'), 'hex')
    and token_hashed = true
  for update;

  if not found
    or target_invitation.status <> 'pending'
    or target_invitation.expires_at <= now()
    or lower(target_invitation.invited_email) <> current_email then
    raise exception 'Invitation is invalid, expired, used, or belongs to another account.';
  end if;

  insert into public.branch_memberships (branch_id, user_id, role)
  values (target_invitation.branch_id, auth.uid(), target_invitation.role)
  on conflict (branch_id, user_id) do nothing;

  perform set_config('queueflow.trusted_write', 'on', true);

  update public.staff_invitations
  set status = 'accepted', accepted_by = auth.uid()
  where id = target_invitation.id
  returning * into target_invitation;

  insert into public.notifications (
    user_id, branch_id, audience, type, title, message
  ) values (
    auth.uid(), target_invitation.branch_id, 'staff', 'staff_invited',
    'Staff invitation accepted',
    'Your QueueFlow branch invitation was accepted.'
  );

  return target_invitation;
end;
$$;

drop policy if exists "Users can join queues" on public.queue_entries;
drop policy if exists "Users can create reservations" on public.reservations;
drop policy if exists "Reservation owners can create initial table bridge" on public.reservation_tables;

drop policy if exists "Users can create scoped notifications" on public.notifications;
create policy "Branch staff can create notifications"
on public.notifications for insert
with check (
  public.is_admin()
  or (branch_id is not null and public.can_manage_branch(branch_id))
);

drop policy if exists "Members can create analytics events" on public.analytics_events;
create policy "Branch staff can create analytics events"
on public.analytics_events for insert
with check (public.is_admin() or public.can_manage_branch(branch_id));

drop policy if exists "Members can create activity logs" on public.activity_logs;
create policy "Authorized users can create activity logs"
on public.activity_logs for insert
with check (
  public.is_admin()
  or (branch_id is not null and public.has_branch_membership(branch_id))
  or (
    branch_id is null
    and actor_user_id = auth.uid()
    and exists (
      select 1 from public.restaurant_organizations
      where restaurant_organizations.id = activity_logs.organization_id
        and restaurant_organizations.owner_user_id = auth.uid()
    )
  )
);

drop policy if exists "Authenticated users create acquisition referrals" on public.acquisition_referrals;
drop policy if exists "Members update acquisition attribution" on public.acquisition_referrals;
create policy "Branch staff update acquisition attribution"
on public.acquisition_referrals for update
using (public.is_admin() or public.can_manage_branch(branch_id))
with check (public.is_admin() or public.can_manage_branch(branch_id));

drop policy if exists "Members create completed visits" on public.completed_visits;
create policy "Branch staff create completed visits"
on public.completed_visits for insert
with check (public.is_admin() or public.can_manage_branch(branch_id));

revoke all on function public.join_queue_atomic(uuid, uuid, text, text, integer, text) from public;
revoke all on function public.cancel_queue_entry(uuid) from public;
revoke all on function public.create_reservation_atomic(uuid, text, text, text, integer, timestamptz, text, text) from public;
revoke all on function public.accept_staff_invitation(text) from public;

alter function public.set_updated_at() set search_path = public;
alter function public.current_app_role() set search_path = public;
alter function public.is_staff_or_admin() set search_path = public;
alter function public.is_admin() set search_path = public;

revoke all on function public.refresh_live_queue_count() from public, anon, authenticated;
revoke all on function public.has_branch_membership(uuid) from public, anon, authenticated;
revoke all on function public.can_manage_branch(uuid) from public, anon, authenticated;
revoke all on function public.can_own_branch(uuid) from public, anon, authenticated;
revoke all on function public.can_bootstrap_branch_membership(uuid) from public, anon, authenticated;
revoke all on function public.is_branch_owner(uuid) from public, anon, authenticated;

grant execute on function public.has_branch_membership(uuid) to authenticated;
grant execute on function public.can_manage_branch(uuid) to authenticated;
grant execute on function public.can_own_branch(uuid) to authenticated;
grant execute on function public.can_bootstrap_branch_membership(uuid) to authenticated;
grant execute on function public.is_branch_owner(uuid) to authenticated;
grant execute on function public.join_queue_atomic(uuid, uuid, text, text, integer, text) to authenticated;
grant execute on function public.cancel_queue_entry(uuid) to authenticated;
grant execute on function public.create_reservation_atomic(uuid, text, text, text, integer, timestamptz, text, text) to authenticated;
grant execute on function public.accept_staff_invitation(text) to authenticated;

commit;

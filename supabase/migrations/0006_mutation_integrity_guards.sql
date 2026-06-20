begin;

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

  if new.status is distinct from old.status and not (
    (old.status = 'waiting' and new.status in ('called', 'cancelled', 'no_show'))
    or (old.status = 'called' and new.status in ('seated', 'cancelled', 'no_show'))
  ) then
    raise exception 'Invalid queue status transition.';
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

  if new.status is distinct from old.status and not (
    (old.status = 'pending' and new.status in ('confirmed', 'cancelled'))
    or (old.status = 'confirmed' and new.status in ('completed', 'cancelled'))
  ) then
    raise exception 'Invalid reservation status transition.';
  end if;

  return new;
end;
$$;

create or replace function public.protect_table_mutation()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if new.branch_id is distinct from old.branch_id
    or new.floor_layout_id is distinct from old.floor_layout_id then
    raise exception 'Tables cannot be moved between branches or floor layouts.';
  end if;

  if auth.uid() is not null
    and not public.can_own_branch(old.branch_id)
    and (
      new.table_number is distinct from old.table_number
      or new.capacity is distinct from old.capacity
      or new.section is distinct from old.section
      or new.x_position is distinct from old.x_position
      or new.y_position is distinct from old.y_position
      or new.status not in ('available', 'occupied', 'reserved', 'cleaning')
    ) then
    raise exception 'Branch staff may only update supported table statuses.';
  end if;

  return new;
end;
$$;

drop trigger if exists protect_table_mutation on public.tables;
create trigger protect_table_mutation
before update on public.tables
for each row execute function public.protect_table_mutation();

create or replace function public.protect_notification_mutation()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if not public.is_admin() and (
    new.user_id is distinct from old.user_id
    or new.branch_id is distinct from old.branch_id
    or new.audience is distinct from old.audience
    or new.type is distinct from old.type
    or new.title is distinct from old.title
    or new.message is distinct from old.message
    or new.created_at is distinct from old.created_at
  ) then
    raise exception 'Only notification read state can be changed.';
  end if;

  return new;
end;
$$;

drop trigger if exists protect_notification_mutation on public.notifications;
create trigger protect_notification_mutation
before update on public.notifications
for each row execute function public.protect_notification_mutation();

create or replace function public.protect_referral_mutation()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if new.branch_id is distinct from old.branch_id
    or new.user_id is distinct from old.user_id
    or new.tourism_partner_id is distinct from old.tourism_partner_id
    or new.referral_source is distinct from old.referral_source
    or new.customer_source is distinct from old.customer_source
    or new.source_reference is distinct from old.source_reference
    or new.referral_code is distinct from old.referral_code
    or new.queue_entry_id is distinct from old.queue_entry_id
    or new.reservation_id is distinct from old.reservation_id
    or new.created_at is distinct from old.created_at then
    raise exception 'Referral source and ownership fields are immutable.';
  end if;

  return new;
end;
$$;

drop trigger if exists protect_referral_mutation on public.acquisition_referrals;
create trigger protect_referral_mutation
before update on public.acquisition_referrals
for each row execute function public.protect_referral_mutation();

create or replace function public.validate_completed_visit()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if (new.queue_entry_id is null) = (new.reservation_id is null) then
    raise exception 'A completed visit must reference exactly one queue entry or reservation.';
  end if;

  if new.queue_entry_id is not null and not exists (
    select 1 from public.queue_entries
    where queue_entries.id = new.queue_entry_id
      and queue_entries.branch_id = new.branch_id
      and queue_entries.status = 'seated'
      and queue_entries.party_size = new.party_size
      and queue_entries.user_id is not distinct from new.user_id
  ) then
    raise exception 'Completed queue visit does not match a seated queue entry.';
  end if;

  if new.reservation_id is not null and not exists (
    select 1 from public.reservations
    where reservations.id = new.reservation_id
      and reservations.branch_id = new.branch_id
      and reservations.status = 'completed'
      and reservations.party_size = new.party_size
      and reservations.user_id is not distinct from new.user_id
  ) then
    raise exception 'Completed reservation visit does not match a completed reservation.';
  end if;

  if new.referral_id is not null and not exists (
    select 1 from public.acquisition_referrals
    where acquisition_referrals.id = new.referral_id
      and acquisition_referrals.branch_id = new.branch_id
      and acquisition_referrals.user_id is not distinct from new.user_id
  ) then
    raise exception 'Completed visit referral does not match the visit.';
  end if;

  return new;
end;
$$;

drop trigger if exists validate_completed_visit on public.completed_visits;
create trigger validate_completed_visit
before insert or update on public.completed_visits
for each row execute function public.validate_completed_visit();

commit;

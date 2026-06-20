create index if not exists idx_acquisition_referrals_branch
on public.acquisition_referrals(branch_id);

create index if not exists idx_acquisition_referrals_user
on public.acquisition_referrals(user_id);

create index if not exists idx_acquisition_referrals_tourism_partner
on public.acquisition_referrals(tourism_partner_id);

create index if not exists idx_completed_visits_branch
on public.completed_visits(branch_id);

create index if not exists idx_completed_visits_user
on public.completed_visits(user_id);

create index if not exists idx_completed_visits_referral
on public.completed_visits(referral_id);

create index if not exists idx_commission_rules_branch
on public.commission_rules(branch_id);

create index if not exists idx_commission_events_completed_visit
on public.commission_events(completed_visit_id);

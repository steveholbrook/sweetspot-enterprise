create extension if not exists pgcrypto;

do $$ begin
  create type public.user_role as enum ('homeowner', 'consultant', 'admin', 'super_admin');
exception
  when duplicate_object then null;
end $$;

do $$ begin
  create type public.inventory_status as enum ('Existing', 'Proposed');
exception
  when duplicate_object then null;
end $$;

create table if not exists public.organisations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  organisation_id uuid references public.organisations(id) on delete set null,
  full_name text,
  email text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.user_roles (
  user_id uuid not null references public.profiles(id) on delete cascade,
  organisation_id uuid references public.organisations(id) on delete cascade,
  role public.user_role not null default 'homeowner',
  created_at timestamptz not null default now(),
  primary key (user_id, role, organisation_id)
);

create table if not exists public.properties (
  id uuid primary key default gen_random_uuid(),
  organisation_id uuid not null references public.organisations(id) on delete cascade,
  owner_id uuid not null references public.profiles(id) on delete cascade,
  consultant_id uuid references public.profiles(id) on delete set null,
  address text not null,
  suburb text,
  state text,
  postcode text,
  country text not null default 'Australia',
  latitude numeric,
  longitude numeric,
  property_type text,
  floor_area_m2 numeric,
  storeys integer,
  roof_type text,
  house_age text,
  solar_suitability_score numeric,
  max_solar_capacity_kw numeric,
  confidence_score numeric,
  data_source text not null default 'User-entered',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.property_profiles (
  property_id uuid primary key references public.properties(id) on delete cascade,
  energy_rating text,
  construction_type text,
  insulation_quality text,
  window_glazing text,
  adults integer default 0,
  children integer default 0,
  occupants integer default 0,
  work_from_home_days integer default 0,
  daytime_occupancy text,
  evening_occupancy text,
  weekend_occupancy text,
  holiday_vacancy_days integer default 0,
  updated_at timestamptz not null default now()
);

create table if not exists public.archetypes (
  id uuid primary key default gen_random_uuid(),
  organisation_id uuid references public.organisations(id) on delete cascade,
  name text not null,
  description text,
  is_default boolean not null default false,
  baseline_monthly_kwh numeric[] not null,
  reference_floor_area_m2 numeric not null default 210,
  reference_occupants integer not null default 4,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.archetype_assumptions (
  id uuid primary key default gen_random_uuid(),
  archetype_id uuid not null references public.archetypes(id) on delete cascade,
  assumption_key text not null,
  assumption_value jsonb not null,
  source text not null default 'Admin',
  confidence_score numeric not null default 70,
  created_at timestamptz not null default now()
);

create table if not exists public.demand_plans (
  id uuid primary key default gen_random_uuid(),
  property_id uuid not null references public.properties(id) on delete cascade,
  archetype_id uuid references public.archetypes(id) on delete set null,
  floor_area_m2 numeric,
  occupants integer,
  adults integer,
  children integer,
  work_from_home_days integer,
  manual_overrides jsonb not null default '{}'::jsonb,
  annual_demand_kwh numeric,
  average_daily_demand_kwh numeric,
  confidence_score numeric,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.demand_plan_months (
  id uuid primary key default gen_random_uuid(),
  demand_plan_id uuid not null references public.demand_plans(id) on delete cascade,
  month_index integer not null check (month_index between 0 and 11),
  month_label text not null,
  baseline_kwh numeric not null default 0,
  property_adjustment_kwh numeric not null default 0,
  occupancy_adjustment_kwh numeric not null default 0,
  major_load_adjustment_kwh numeric not null default 0,
  seasonal_adjustment_kwh numeric not null default 0,
  manual_override_kwh numeric not null default 0,
  demand_kwh numeric not null,
  daytime_demand_kwh numeric not null,
  night_demand_kwh numeric not null,
  formula text,
  inputs jsonb not null default '{}'::jsonb,
  confidence_score numeric not null default 70,
  unique (demand_plan_id, month_index)
);

create table if not exists public.major_loads (
  id uuid primary key default gen_random_uuid(),
  organisation_id uuid references public.organisations(id) on delete cascade,
  name text not null,
  category text not null,
  default_usage_kwh_per_month numeric not null,
  power_rating_kw numeric not null,
  hours_per_day numeric not null,
  days_per_month numeric not null,
  seasonal_factors numeric[] not null,
  peak_split numeric not null default 0.33,
  shoulder_split numeric not null default 0.34,
  off_peak_split numeric not null default 0.33,
  confidence_score numeric not null default 70,
  active boolean not null default true
);

create table if not exists public.property_major_loads (
  id uuid primary key default gen_random_uuid(),
  property_id uuid not null references public.properties(id) on delete cascade,
  major_load_id uuid not null references public.major_loads(id) on delete restrict,
  present boolean not null default false,
  custom_usage_kwh_per_month numeric,
  power_rating_kw numeric,
  hours_per_day numeric,
  days_per_month numeric,
  seasonal_factor_override numeric[],
  confidence_score numeric not null default 70,
  updated_at timestamptz not null default now()
);

create table if not exists public.supply_plans (
  id uuid primary key default gen_random_uuid(),
  property_id uuid not null references public.properties(id) on delete cascade,
  tariff_plan_id uuid,
  annual_solar_generation_kwh numeric,
  annual_battery_contribution_kwh numeric,
  annual_grid_import_kwh numeric,
  annual_grid_export_kwh numeric,
  solar_utilisation_percent numeric,
  grid_reliance_percent numeric,
  self_sufficiency_percent numeric,
  confidence_score numeric,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.supply_plan_months (
  id uuid primary key default gen_random_uuid(),
  supply_plan_id uuid not null references public.supply_plans(id) on delete cascade,
  month_index integer not null check (month_index between 0 and 11),
  month_label text not null,
  demand_kwh numeric not null,
  solar_generation_kwh numeric not null,
  direct_solar_self_consumption_kwh numeric not null,
  solar_surplus_kwh numeric not null,
  battery_charge_from_solar_kwh numeric not null,
  battery_discharge_to_household_kwh numeric not null,
  grid_import_kwh numeric not null,
  grid_export_kwh numeric not null,
  solar_utilisation_percent numeric not null,
  grid_reliance_percent numeric not null,
  self_sufficiency_percent numeric not null,
  formula text,
  inputs jsonb not null default '{}'::jsonb,
  confidence_score numeric not null default 70,
  unique (supply_plan_id, month_index)
);

create table if not exists public.energy_inventory_items (
  id uuid primary key default gen_random_uuid(),
  property_id uuid not null references public.properties(id) on delete cascade,
  item_name text not null,
  category text not null,
  status public.inventory_status not null,
  install_date date,
  capital_cost numeric not null default 0,
  expected_life_years numeric not null default 10,
  demand_reduction_kwh numeric not null default 0,
  supply_increase_kwh numeric not null default 0,
  peak_reduction_kwh numeric not null default 0,
  off_peak_shift_kwh numeric not null default 0,
  estimated_annual_saving numeric not null default 0,
  payback_years numeric,
  roi_percent numeric,
  co2_reduction_kg numeric,
  confidence_score numeric not null default 70,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.solar_assets (
  id uuid primary key default gen_random_uuid(),
  property_id uuid not null references public.properties(id) on delete cascade,
  existing boolean not null default false,
  solar_size_kw numeric not null default 0,
  panel_count integer,
  panel_wattage numeric,
  panel_orientation text,
  roof_pitch numeric,
  inverter_size_kw numeric,
  solar_age_years numeric,
  shading_percent numeric,
  performance_ratio numeric,
  export_limit_kw numeric,
  degradation_rate numeric,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.battery_assets (
  id uuid primary key default gen_random_uuid(),
  property_id uuid not null references public.properties(id) on delete cascade,
  existing boolean not null default false,
  battery_size_kwh numeric not null default 0,
  usable_capacity_percent numeric,
  round_trip_efficiency_percent numeric,
  max_charge_rate_kw numeric,
  max_discharge_rate_kw numeric,
  reserve_percent numeric,
  battery_brand text,
  battery_age_years numeric,
  smart_battery_mode_enabled boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.tariff_plans (
  id uuid primary key default gen_random_uuid(),
  organisation_id uuid references public.organisations(id) on delete cascade,
  retailer text not null,
  tariff_type text not null,
  peak_rate numeric not null,
  shoulder_rate numeric not null,
  off_peak_rate numeric not null,
  daily_supply_charge numeric not null,
  feed_in_tariff numeric not null,
  demand_tariff numeric not null default 0,
  wholesale_price_exposure boolean not null default false,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.weather_profiles (
  id uuid primary key default gen_random_uuid(),
  property_id uuid references public.properties(id) on delete cascade,
  region text,
  peak_sun_hours numeric[] not null,
  cloud_cover numeric[] not null,
  temperature numeric[] not null,
  solar_irradiance numeric[] not null,
  source text not null default 'Estimated',
  confidence_score numeric not null default 70,
  created_at timestamptz not null default now()
);

create table if not exists public.solar_forecasts (
  id uuid primary key default gen_random_uuid(),
  property_id uuid not null references public.properties(id) on delete cascade,
  solar_asset_id uuid references public.solar_assets(id) on delete cascade,
  month_index integer not null check (month_index between 0 and 11),
  solar_generation_kwh numeric not null,
  formula text,
  inputs jsonb not null default '{}'::jsonb,
  confidence_score numeric not null default 70
);

create table if not exists public.battery_forecasts (
  id uuid primary key default gen_random_uuid(),
  property_id uuid not null references public.properties(id) on delete cascade,
  battery_asset_id uuid references public.battery_assets(id) on delete cascade,
  month_index integer not null check (month_index between 0 and 11),
  charge_from_solar_kwh numeric not null,
  discharge_to_household_kwh numeric not null,
  reserve_percent numeric,
  formula text,
  inputs jsonb not null default '{}'::jsonb,
  confidence_score numeric not null default 70
);

create table if not exists public.scenarios (
  id uuid primary key default gen_random_uuid(),
  property_id uuid not null references public.properties(id) on delete cascade,
  name text not null,
  description text,
  scenario_config jsonb not null default '{}'::jsonb,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.scenario_results (
  id uuid primary key default gen_random_uuid(),
  scenario_id uuid not null references public.scenarios(id) on delete cascade,
  capital_cost numeric not null,
  annual_bill numeric not null,
  annual_savings numeric not null,
  payback_years numeric,
  roi_percent numeric,
  grid_import_kwh numeric,
  grid_export_kwh numeric,
  self_sufficiency_percent numeric,
  solar_utilisation_percent numeric,
  co2_reduction_kg numeric,
  confidence_score numeric,
  rank_score numeric,
  result_json jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.proposals (
  id uuid primary key default gen_random_uuid(),
  property_id uuid not null references public.properties(id) on delete cascade,
  scenario_id uuid references public.scenarios(id) on delete set null,
  generated_by uuid references public.profiles(id) on delete set null,
  file_path text,
  proposal_json jsonb not null default '{}'::jsonb,
  version integer not null default 1,
  created_at timestamptz not null default now()
);

create table if not exists public.api_connections (
  id uuid primary key default gen_random_uuid(),
  organisation_id uuid not null references public.organisations(id) on delete cascade,
  provider text not null,
  connection_name text not null,
  status text not null default 'inactive',
  secret_reference text,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  removed_at timestamptz
);

create table if not exists public.assumption_sets (
  id uuid primary key default gen_random_uuid(),
  organisation_id uuid references public.organisations(id) on delete cascade,
  name text not null,
  category text not null,
  effective_date date not null default current_date,
  version integer not null default 1,
  active boolean not null default true,
  created_by uuid references public.profiles(id) on delete set null,
  updated_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.assumption_values (
  id uuid primary key default gen_random_uuid(),
  assumption_set_id uuid not null references public.assumption_sets(id) on delete cascade,
  name text not null,
  category text not null,
  default_value jsonb not null,
  unit text,
  description text,
  effective_date date not null default current_date,
  version integer not null default 1,
  active boolean not null default true,
  created_by uuid references public.profiles(id) on delete set null,
  updated_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete set null,
  property_id uuid references public.properties(id) on delete set null,
  event_type text not null,
  entity_type text not null,
  entity_id uuid,
  old_value jsonb,
  new_value jsonb,
  ip_address inet,
  user_agent text,
  created_at timestamptz not null default now()
);

create index if not exists properties_owner_idx on public.properties(owner_id);
create index if not exists properties_consultant_idx on public.properties(consultant_id);
create index if not exists demand_plans_property_idx on public.demand_plans(property_id);
create index if not exists supply_plans_property_idx on public.supply_plans(property_id);
create index if not exists inventory_property_idx on public.energy_inventory_items(property_id);
create index if not exists audit_property_idx on public.audit_logs(property_id);

create or replace function public.is_super_admin()
returns boolean
language sql
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.user_roles
    where user_id = auth.uid()
      and role = 'super_admin'
  );
$$;

create or replace function public.is_admin()
returns boolean
language sql
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.user_roles
    where user_id = auth.uid()
      and role in ('admin', 'super_admin')
  );
$$;

create or replace function public.is_org_member(target_organisation_id uuid)
returns boolean
language sql
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles p
    where p.id = auth.uid()
      and p.organisation_id = target_organisation_id
  )
  or exists (
    select 1
    from public.user_roles r
    where r.user_id = auth.uid()
      and r.organisation_id = target_organisation_id
  )
  or public.is_super_admin();
$$;

create or replace function public.can_access_property(target_property_id uuid)
returns boolean
language sql
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.properties p
    where p.id = target_property_id
      and (
        p.owner_id = auth.uid()
        or p.consultant_id = auth.uid()
        or public.is_super_admin()
        or exists (
          select 1
          from public.user_roles r
          where r.user_id = auth.uid()
            and r.organisation_id = p.organisation_id
            and r.role in ('admin', 'super_admin')
        )
      )
  );
$$;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  default_org uuid;
begin
  insert into public.organisations(name)
  values (coalesce(new.raw_user_meta_data->>'organisation_name', 'Sweet Spot Demo Organisation'))
  returning id into default_org;

  insert into public.profiles(id, organisation_id, full_name, email)
  values (
    new.id,
    default_org,
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
    new.email
  );

  insert into public.user_roles(user_id, organisation_id, role)
  values (new.id, default_org, 'homeowner');

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

alter table public.organisations enable row level security;
alter table public.profiles enable row level security;
alter table public.user_roles enable row level security;
alter table public.properties enable row level security;
alter table public.property_profiles enable row level security;
alter table public.archetypes enable row level security;
alter table public.archetype_assumptions enable row level security;
alter table public.demand_plans enable row level security;
alter table public.demand_plan_months enable row level security;
alter table public.major_loads enable row level security;
alter table public.property_major_loads enable row level security;
alter table public.supply_plans enable row level security;
alter table public.supply_plan_months enable row level security;
alter table public.energy_inventory_items enable row level security;
alter table public.solar_assets enable row level security;
alter table public.battery_assets enable row level security;
alter table public.tariff_plans enable row level security;
alter table public.weather_profiles enable row level security;
alter table public.solar_forecasts enable row level security;
alter table public.battery_forecasts enable row level security;
alter table public.scenarios enable row level security;
alter table public.scenario_results enable row level security;
alter table public.proposals enable row level security;
alter table public.api_connections enable row level security;
alter table public.assumption_sets enable row level security;
alter table public.assumption_values enable row level security;
alter table public.audit_logs enable row level security;

create policy "org members can read organisations" on public.organisations
  for select using (public.is_org_member(id));
create policy "admins can manage organisations" on public.organisations
  for all using (public.is_admin()) with check (public.is_admin());

create policy "users can read own profile" on public.profiles
  for select using (id = auth.uid() or public.is_admin());
create policy "users can update own profile" on public.profiles
  for update using (id = auth.uid() or public.is_admin()) with check (id = auth.uid() or public.is_admin());

create policy "users can read own roles" on public.user_roles
  for select using (user_id = auth.uid() or public.is_admin());
create policy "admins can manage roles" on public.user_roles
  for all using (public.is_admin()) with check (public.is_admin());

create policy "property access select" on public.properties
  for select using (public.can_access_property(id));
create policy "property owner or admin insert" on public.properties
  for insert with check (owner_id = auth.uid() or public.is_admin());
create policy "property owner consultant or admin update" on public.properties
  for update using (public.can_access_property(id)) with check (public.can_access_property(id));
create policy "property owner or admin delete" on public.properties
  for delete using (owner_id = auth.uid() or public.is_admin());

create policy "profile rows follow property access" on public.property_profiles
  for all using (public.can_access_property(property_id)) with check (public.can_access_property(property_id));

create policy "archetypes readable by authenticated users" on public.archetypes
  for select using (auth.role() = 'authenticated');
create policy "admins manage archetypes" on public.archetypes
  for all using (public.is_admin()) with check (public.is_admin());
create policy "archetype assumptions readable" on public.archetype_assumptions
  for select using (auth.role() = 'authenticated');
create policy "admins manage archetype assumptions" on public.archetype_assumptions
  for all using (public.is_admin()) with check (public.is_admin());

create policy "major loads readable" on public.major_loads
  for select using (auth.role() = 'authenticated');
create policy "admins manage major loads" on public.major_loads
  for all using (public.is_admin()) with check (public.is_admin());

create policy "tariffs readable" on public.tariff_plans
  for select using (auth.role() = 'authenticated');
create policy "admins manage tariffs" on public.tariff_plans
  for all using (public.is_admin()) with check (public.is_admin());

create policy "assumption sets readable" on public.assumption_sets
  for select using (auth.role() = 'authenticated');
create policy "admins manage assumption sets" on public.assumption_sets
  for all using (public.is_admin()) with check (public.is_admin());
create policy "assumption values readable" on public.assumption_values
  for select using (auth.role() = 'authenticated');
create policy "admins manage assumption values" on public.assumption_values
  for all using (public.is_admin()) with check (public.is_admin());

create policy "weather access" on public.weather_profiles
  for all using (property_id is null or public.can_access_property(property_id) or public.is_admin())
  with check (property_id is null or public.can_access_property(property_id) or public.is_admin());

create policy "demand plans property access" on public.demand_plans
  for all using (public.can_access_property(property_id)) with check (public.can_access_property(property_id));
create policy "demand months property access" on public.demand_plan_months
  for all using (exists (select 1 from public.demand_plans p where p.id = demand_plan_id and public.can_access_property(p.property_id)))
  with check (exists (select 1 from public.demand_plans p where p.id = demand_plan_id and public.can_access_property(p.property_id)));
create policy "property major loads property access" on public.property_major_loads
  for all using (public.can_access_property(property_id)) with check (public.can_access_property(property_id));
create policy "supply plans property access" on public.supply_plans
  for all using (public.can_access_property(property_id)) with check (public.can_access_property(property_id));
create policy "supply months property access" on public.supply_plan_months
  for all using (exists (select 1 from public.supply_plans p where p.id = supply_plan_id and public.can_access_property(p.property_id)))
  with check (exists (select 1 from public.supply_plans p where p.id = supply_plan_id and public.can_access_property(p.property_id)));
create policy "inventory property access" on public.energy_inventory_items
  for all using (public.can_access_property(property_id)) with check (public.can_access_property(property_id));
create policy "solar assets property access" on public.solar_assets
  for all using (public.can_access_property(property_id)) with check (public.can_access_property(property_id));
create policy "battery assets property access" on public.battery_assets
  for all using (public.can_access_property(property_id)) with check (public.can_access_property(property_id));
create policy "solar forecasts property access" on public.solar_forecasts
  for all using (public.can_access_property(property_id)) with check (public.can_access_property(property_id));
create policy "battery forecasts property access" on public.battery_forecasts
  for all using (public.can_access_property(property_id)) with check (public.can_access_property(property_id));
create policy "scenarios property access" on public.scenarios
  for all using (public.can_access_property(property_id)) with check (public.can_access_property(property_id));
create policy "scenario results property access" on public.scenario_results
  for all using (exists (select 1 from public.scenarios s where s.id = scenario_id and public.can_access_property(s.property_id)))
  with check (exists (select 1 from public.scenarios s where s.id = scenario_id and public.can_access_property(s.property_id)));
create policy "proposals property access" on public.proposals
  for all using (public.can_access_property(property_id)) with check (public.can_access_property(property_id));

create policy "admins manage api connections" on public.api_connections
  for all using (public.is_admin() and public.is_org_member(organisation_id))
  with check (public.is_admin() and public.is_org_member(organisation_id));

create policy "audit readable by property access or admin" on public.audit_logs
  for select using (public.is_admin() or property_id is null or public.can_access_property(property_id));
create policy "audit append only insert" on public.audit_logs
  for insert with check (auth.role() = 'authenticated');

create or replace function public.audit_property_change()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.audit_logs(user_id, property_id, event_type, entity_type, entity_id, old_value, new_value)
  values (
    auth.uid(),
    coalesce(new.id, old.id),
    case when tg_op = 'INSERT' then 'property_created' else 'property_updated' end,
    'property',
    coalesce(new.id, old.id),
    case when tg_op = 'UPDATE' then to_jsonb(old) else null end,
    to_jsonb(new)
  );
  return new;
end;
$$;

drop trigger if exists audit_property_insert_update on public.properties;
create trigger audit_property_insert_update
after insert or update on public.properties
for each row execute function public.audit_property_change();

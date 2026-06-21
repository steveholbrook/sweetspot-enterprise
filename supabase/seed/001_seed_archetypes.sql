insert into public.archetypes (name, description, is_default, baseline_monthly_kwh, reference_floor_area_m2, reference_occupants)
values
  ('4-person Sydney family with solar, battery and spa', 'Free-standing house, 4 occupants, part-time work from home, spa, 15 kW solar and 12.5 kWh battery.', true, array[770,720,690,620,610,650,690,670,620,640,700,760], 210, 4),
  ('4-person family with pool and air conditioning', 'Family home with pool pump and summer cooling load.', false, array[860,820,760,640,590,610,650,660,690,730,790,850], 220, 4),
  ('Retired couple', 'Lower total demand with higher daytime occupancy.', false, array[420,390,380,360,380,410,430,420,390,370,380,410], 165, 2),
  ('Young professional couple', 'Lower occupancy with evening-focused demand.', false, array[360,340,330,310,320,340,360,350,330,320,340,360], 120, 2),
  ('EV household', 'EV charging load with off-peak charging default.', false, array[760,720,700,680,690,720,740,730,700,710,740,770], 190, 3),
  ('High-consumption family', 'High appliance, comfort and discretionary loads.', false, array[1080,1020,950,860,830,880,930,910,860,900,980,1060], 260, 5),
  ('Gas-heavy household', 'Gas hot water and cooking reduce electric baseline.', false, array[460,430,420,390,400,420,440,430,410,400,420,450], 190, 3),
  ('All-electric household', 'Electric hot water, cooking, heating and cooling.', false, array[830,790,750,700,730,810,880,850,760,720,760,820], 210, 4),
  ('Home office household', 'Part-time or full-time home office occupancy.', false, array[620,590,570,540,550,580,610,600,570,560,590,620], 180, 3),
  ('Large house with pool, spa and ducted air conditioning', 'Large premium home with high discretionary loads.', false, array[1250,1190,1110,940,900,980,1060,1030,960,1010,1120,1230], 320, 5)
on conflict do nothing;

insert into public.major_loads (name, category, default_usage_kwh_per_month, power_rating_kw, hours_per_day, days_per_month, seasonal_factors, peak_split, shoulder_split, off_peak_split, confidence_score)
values
  ('Pool pump', 'Major Loads', 180, 1.2, 5, 30, array[1.25,1.2,1.1,0.8,0.65,0.6,0.6,0.72,0.9,1.05,1.15,1.25], 0.18, 0.52, 0.30, 74),
  ('Pool heating', 'Major Loads', 420, 5.5, 2.5, 22, array[0.8,0.85,0.95,1.1,1.25,1.35,1.4,1.3,1.15,1.0,0.9,0.82], 0.45, 0.25, 0.30, 62),
  ('Spa / hot tub', 'Major Loads', 360, 3.4, 3.5, 30, array[0.95,0.95,1,1.12,1.25,1.35,1.4,1.3,1.18,1.05,0.98,0.95], 0.45, 0.25, 0.30, 71),
  ('Ducted air conditioning', 'Major Loads', 310, 7.2, 2.1, 22, array[1.55,1.45,1.1,0.55,0.35,0.45,0.55,0.62,0.7,0.9,1.15,1.48], 0.58, 0.28, 0.14, 68),
  ('EV charger', 'Major Loads', 280, 7, 1.3, 28, array[1,1,1,1,1,1,1,1,1,1,1,1], 0.10, 0.15, 0.75, 65),
  ('Home office equipment', 'Major Loads', 75, 0.45, 6, 18, array[1,1,1,1,1,1,1,1,1,1,1,1], 0.25, 0.65, 0.10, 82)
on conflict do nothing;

insert into public.assumption_sets (name, category, version, active)
values ('Sweet Spot default assumptions', 'Global', 1, true)
on conflict do nothing;

insert into public.assumption_values (assumption_set_id, name, category, default_value, unit, description, version, active)
select
  s.id,
  v.name,
  v.category,
  v.default_value::jsonb,
  v.unit,
  v.description,
  1,
  true
from public.assumption_sets s
cross join (
  values
    ('Solar performance ratio', 'Solar', '0.82', 'ratio', 'Default solar performance ratio after losses.'),
    ('North orientation factor', 'Solar', '1.00', 'ratio', 'North-facing panel orientation factor.'),
    ('Battery round-trip efficiency', 'Battery', '90', '%', 'Default AC round-trip battery efficiency.'),
    ('Battery reserve', 'Battery', '12', '%', 'Default preserved reserve level.'),
    ('CO2 emissions factor', 'Carbon', '0.66', 'kg/kWh', 'Default grid emissions factor.'),
    ('Default feed-in tariff', 'Tariffs', '0.07', 'AUD/kWh', 'Default solar export credit.')
) as v(name, category, default_value, unit, description)
where s.name = 'Sweet Spot default assumptions'
on conflict do nothing;

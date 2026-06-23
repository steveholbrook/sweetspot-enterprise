# Sizing engine

The typed sizing engine lives in `lib/sizing-engine`.

Inputs:
- validated address and solar roof potential,
- four-load demand model,
- selected inventory,
- tariff assumptions,
- export limitation and seasonal mismatch assumptions,
- future EV readiness.

Outputs include recommended solar kW, battery kWh, inverter kW, current/proposed bills, annual savings, simple payback, 10-year net benefit, ROI, export earnings, battery utilisation, backup value, confidence, assumptions, warnings and ranking tags.

The engine must be willing to recommend: “Do not buy a battery yet” when economics or utilisation do not justify the battery.

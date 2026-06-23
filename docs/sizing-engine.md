# Sizing engine

The sizing engine models demand as four editable loads: daytime flexible loads, evening fixed loads, hot water/heating/cooling loads and future EV loads. Every demand result carries a source badge and confidence rating.

Scenario comparisons include current state, solar only, solar + battery and tariff optimisation. Outputs always include kWh flow and cost: grid import, solar generation, battery discharge, export and total cost.

The typed recommendation model returns recommended solar kW, battery kWh, inverter kW, selected scenario, current/proposed annual bills, annual savings, payback, ten-year net benefit, ROI, export earnings, battery utilisation, blackout backup value, confidence, assumptions, warnings and ranking tags.

Battery sizing includes a utilisation guardrail and can recommend: “Do not buy a battery yet.”

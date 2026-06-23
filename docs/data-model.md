# Data model

Firestore collections:

- `properties`: validated address, formatted address, lat/lng, validation metadata, owner/session metadata, timestamps.
- `assessments`: `assessmentId`, `propertyId`, `flowStatus`, `demandSource`, `addressValidation`, `solarPotential`, `currentTariffAssumptions`, `fourLoadModel`, `selectedInventory`, `scenarioResults`, `finalRecommendation`, `confidenceScore`, `createdAt`, `updatedAt`.
- `catalogueProducts`: `productId`, `productClass`, `supplier`, `model`, `displayName`, `status`, `compatibleWith`, `requires`, `capex`, `performanceAssumptions`, `sortOrder`.
- `reports`: `reportId`, `assessmentId`, `selectedOptions`, `rankingResults`, `pdfUrl`, `assumptions`, `confidenceScore`, `createdAt`.

Current product classes are `solarPanel` and `battery`; the schema already reserves inverter, hybrid inverter, solar hot water, heat-pump hot water, EV charger, smart controller, backup gateway and tariff software classes.

# Data model

Firestore is the source of truth. Recommended collections:

## `properties`
Stores validated address data: `propertyId`, `formattedAddress`, `lat`, `lng`, `validationMetadata`, `createdAt`, `updatedAt`.

## `assessments`
Stores `assessmentId`, `propertyId`, `flowStatus`, `demandSource`, `addressValidation`, `solarPotential`, `currentTariffAssumptions`, `fourLoadModel`, `selectedInventory`, `scenarioResults`, `finalRecommendation`, `confidenceScore`, `createdAt`, `updatedAt`.

## `catalogueProducts`
Uses `productId`, `productClass`, `supplier`, `model`, `displayName`, `status`, `compatibleWith`, `requires`, `capex`, `performanceAssumptions`, `sortOrder`.

Current classes are `solarPanel` and `battery`; the schema already allows `inverter`, `hybridInverter`, `solarHotWater`, `heatPumpHotWater`, `EVCharger`, `smartController`, `backupGateway`, and `tariffSoftware`.

## `reports`
Stores `reportId`, `assessmentId`, `selectedOptions`, `rankingResults`, `pdfUrl`, `assumptions`, `confidenceScore`, `createdAt`.

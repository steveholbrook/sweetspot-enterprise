# Sweet Spot User Guide

Sweet Spot helps homeowners, solar consultants and energy advisors build a traceable 12-month residential energy plan. Use it to model demand, solar, battery, grid import, savings, payback and proposal outputs.

## 1. Getting Started

Start the app:

```powershell
cd "C:\Users\Steve\Documents\Codex\2026-06-20\you-are-building-an-enterprise-grade\sweetspot-enterprise"
npm.cmd run dev
```

Open the local URL shown in the terminal, usually:

```text
http://localhost:3000
```

If port `3000` is busy, Next.js may choose another port such as `3001` or `3002`.

## 2. Demo Mode

The app currently runs in demo mode unless Firebase and integration credentials are configured.

In demo mode:

- You can open the app without a real login.
- Created properties are saved in your browser storage.
- Address validation works with fallback demo data if Google API keys are missing.
- Calculations, dashboards, scenario comparison, PDF export and XLSX export work with demo assumptions.

Browser-saved properties are local to that browser and device. Clearing site data will remove them.

## 3. Main Navigation

Use the top navigation:

- **Dashboard**: Overall energy planning summary.
- **Properties**: View demo and browser-saved properties.
- **Demand**: Demo property demand plan shortcut.
- **Supply**: Demo property supply plan shortcut.
- **Battery**: Smart battery dashboard shortcut.
- **Proposal**: Demo proposal shortcut.
- **Admin**: Admin console and assumptions.
- **Settings**: Profile and integration placeholders.

For a specific property, use the property tabs:

- Overview
- Address
- Demand
- Supply
- Inventory
- Battery
- Scenarios
- Proposal

## 4. Create A New Property

Go to:

```text
/properties/new
```

The setup wizard has five steps:

1. **Address**
2. **Household**
3. **Major Loads**
4. **Inventory**
5. **Forecast**

### Step 1: Address

Enter:

- Address
- Suburb
- State
- Postcode
- Property type
- Floor area

Click **Validate address and continue**.

If Google API keys are not configured, Sweet Spot will still continue using fallback demo coordinates and solar data. The property display name will use the address you typed.

### Step 2: Household

Confirm:

- Occupants
- Adults
- Children
- Work-from-home days
- Daytime occupancy

Click **Continue to major loads**.

### Step 3: Major Loads

Select the major energy loads that apply, such as:

- Spa / hot tub
- Ducted air conditioning
- EV charger
- Home office equipment
- Heat pump hot water

Click **Continue to inventory**.

### Step 4: Inventory

Select current or planned assets and upgrades, such as:

- Existing solar
- Battery
- Heat pump hot water
- Smart battery management
- Efficient pool pump
- Smart EV charging

Click **Continue to forecast**.

### Step 5: Forecast

Review the setup summary, then click:

```text
Create property and open plan
```

The app opens the new property overview at a URL like:

```text
/properties/property-1781929343612
```

## 5. View Created Properties

Go to:

```text
/properties
```

Created demo-mode properties appear under:

```text
Saved in this browser
```

Click **Open property** to return to a saved property.

Click **Delete** to remove a saved demo-mode property from this browser. The built-in demo property cannot be deleted.

## 6. Property Overview

The property overview shows:

- Property address
- Property type
- Floor area
- Setup data source
- Maximum solar capacity
- Annual bill
- Grid reliance
- Solar generation
- Best scenario
- 12-month energy balance chart

For browser-saved demo properties, the overview also includes **Delete property**. This removes the property from local browser storage and returns you to the Properties page.

In demo mode, the energy model still uses the app's demo calculation assumptions. The created property metadata is shown in the header and summary.

## 7. Address Tab

Use the Address tab to review:

- Validated address
- Latitude and longitude
- Property type
- Floor area
- Property ID
- Data source
- Solar suitability score
- Maximum solar capacity
- Confidence score

If API keys are missing, the tab will identify fallback/demo data.

## 8. Demand Plan

Use the Demand tab to inspect:

- Annual demand
- Average daily demand
- Peak month
- Lowest month
- Major-load assumptions
- Monthly demand forecast
- Formula and source drawer for calculated values

Click **Source** beside a monthly result to see:

- Formula
- Inputs
- Data source
- Confidence score
- Warnings

## 9. Supply Plan

Use the Supply tab to inspect:

- Solar generation
- Battery contribution
- Grid import
- Grid export
- Solar utilisation
- Grid reliance
- Self-sufficiency

Monthly supply rows also include source drawers for traceability.

## 10. Energy Inventory

Use the Inventory tab to compare:

- Current state
- Proposed upgrade state

The before/after toggle recalculates summary impacts from inventory selections and demo assumptions.

Inventory rows show:

- Category
- Existing or proposed status
- Capital cost
- Annual saving
- Payback
- CO2 reduction

## 11. Smart Battery Dashboard

Use the Battery tab to review simulated smart battery operation.

The dashboard shows:

- State of charge
- Reserve level
- Current solar generation
- Household load
- Price forecast
- Recommended charge window
- Recommended discharge window
- Estimated smart-mode savings

Important: Sweet Spot does not claim live battery control unless a connected battery API is configured.

## 12. Scenario Comparison

Use the Scenarios tab to compare options such as:

- Current state
- Solar only
- Battery only
- Solar + battery
- Maximum roof solar
- Smart battery mode
- Energy efficiency upgrade
- Full optimisation

Scenario tiles show:

- Capital cost
- Annual bill
- Annual savings
- Payback
- ROI
- Grid import
- Grid export
- Self-sufficiency
- Solar utilisation
- CO2 reduction
- Confidence score

Scenarios are ranked by a combined score across cost, savings, payback, ROI, self-sufficiency and carbon reduction.

## 13. Proposal And Exports

Use the Proposal tab to generate customer-ready outputs.

Available actions:

- **Generate PDF**: Downloads a proposal PDF.
- **XLSX export**: Downloads forecast, scenario and inventory spreadsheet data.
- **JSON export**: Downloads the proposal model as JSON.

The proposal preview includes:

- Property summary
- Recommended scenario
- Annual demand
- Annual bill
- Annual savings
- Payback
- Self-sufficiency
- Grid import
- CO2 reduction
- Confidence score

## 14. Admin Console

Use Admin for configuration and governance.

Admin sections:

- **Overview**: Admin capabilities and role model.
- **Archetypes**: Default household demand archetypes.
- **Assumptions**: Versioned assumptions and defaults.
- **Tariffs**: Retailer and tariff inputs.
- **Audit**: Append-only event history.

In production, only Admin and Super Admin users should access these routes.

## 15. Real Address And Solar API Setup

For real Google address and solar validation, create:

```text
.env.local
```

In the project root:

```powershell
C:\Users\Steve\Documents\Codex\2026-06-20\you-are-building-an-enterprise-grade\sweetspot-enterprise\.env.local
```

Add:

```env
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_DEMO_MODE=true
GOOGLE_MAPS_API_KEY=your_google_maps_key
GOOGLE_SOLAR_API_KEY=your_google_solar_key
```

Restart the dev server after changing environment variables.

## 16. Troubleshooting

### App says another dev server is already running

Stop the old server:

```powershell
taskkill /PID 19576 /F
```

Then restart:

```powershell
npm.cmd run dev
```

Use the PID shown in your own terminal if it differs.

### npm does not run in PowerShell

Use:

```powershell
npm.cmd run dev
```

instead of:

```powershell
npm run dev
```

### Hydration warning overlay appears

Hard refresh:

```text
Ctrl + F5
```

If it persists, try an incognito/private browser window with extensions disabled. Some browser extensions modify HTML before React loads.

### Address validation uses fallback data

This means Google API keys are not configured or the API request failed. The app can still continue in demo mode.

### Created property disappears

In demo mode, created properties are stored in browser local storage. They can disappear if:

- You clear site data.
- You switch browsers.
- You use a private/incognito window.
- You open the app on another device.

Configure Firebase persistence for production storage.

## 17. Recommended Workflow

For a consultant demo:

1. Open `/properties/new`.
2. Create a property.
3. Confirm household details.
4. Select major loads.
5. Select inventory items.
6. Open the property overview.
7. Review Demand, Supply and Battery.
8. Compare Scenarios.
9. Generate the PDF proposal.
10. Export XLSX if the customer wants spreadsheet detail.

## 18. Production Notes

Before using Sweet Spot with real customers:

- Configure Firebase Auth and Firestore persistence.
- Configure Google Maps and Google Solar API keys server-side.
- Replace remaining demo reads with Firestore queries.
- Confirm tariff assumptions.
- Confirm CO2 emissions factors.
- Add organisation-specific proposal branding.
- Review disclaimers with a qualified advisor.

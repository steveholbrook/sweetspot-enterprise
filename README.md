# Sweet Spot Enterprise

Sweet Spot is a residential energy planning and optimisation platform for 12-month demand forecasts, grid/solar/battery supply modelling, energy inventory planning, scenario comparison, PDF proposals, XLSX exports and auditability.

The app is built with Next.js App Router, TypeScript, Tailwind CSS, ShadCN-style components, Recharts, Supabase Auth/Postgres/RLS/Edge Functions, PDF generation and XLSX export.

## Quick Start

```bash
npm install
npm run dev
```

Open `http://localhost:3000`. Demo mode is enabled by default through `.env.example`, so the app runs with local demo data before Supabase is configured.

For app usage instructions, see [docs/user-guide.md](docs/user-guide.md).
For beginner GitHub, Vercel and Cloudflare domain deployment, see [docs/github-cloudflare-domain.md](docs/github-cloudflare-domain.md).

## Environment

Copy `.env.example` to `.env.local` and fill production values:

```bash
NEXT_PUBLIC_APP_URL=
NEXT_PUBLIC_DEMO_MODE=false
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
GOOGLE_MAPS_API_KEY=
GOOGLE_SOLAR_API_KEY=
WEATHER_API_KEY=
AMBER_API_BASE_URL=
PDF_SERVICE_SECRET=
```

Only `NEXT_PUBLIC_*` variables are browser-visible. Keep service role, Google, Weather, Amber and PDF secrets server-side only.

## Routes

- `/`, `/login`, `/register`
- `/dashboard`
- `/properties`, `/properties/new`, `/properties/[propertyId]`
- `/properties/[propertyId]/address`
- `/properties/[propertyId]/demand`
- `/properties/[propertyId]/supply`
- `/properties/[propertyId]/inventory`
- `/properties/[propertyId]/battery`
- `/properties/[propertyId]/scenarios`
- `/properties/[propertyId]/proposal`
- `/admin`, `/admin/archetypes`, `/admin/assumptions`, `/admin/tariffs`, `/admin/audit`
- `/settings`

All app routes are protected by `middleware.ts` unless `NEXT_PUBLIC_DEMO_MODE=true`. Admin routes require `admin` or `super_admin` roles when Supabase is configured.

## Calculation Engine

The standalone engine lives in `lib/energy-engine`:

- `demand.ts`
- `supply.ts`
- `solar.ts`
- `battery.ts`
- `tariffs.ts`
- `scenarios.ts`
- `carbon.ts`
- `financials.ts`
- `confidence.ts`
- `explainability.ts`

Every calculated number returns value, unit, formula, input values, source, confidence score and warnings.

## Supabase

Apply the database migration and seed data:

```bash
supabase db push
supabase db reset
```

Deploy Edge Functions:

```bash
supabase functions deploy google-maps
supabase functions deploy google-solar
```

Set Supabase function secrets:

```bash
supabase secrets set GOOGLE_MAPS_API_KEY=...
supabase secrets set GOOGLE_SOLAR_API_KEY=...
```

The migration creates all requested tables, enables RLS, implements owner/consultant/admin access rules and keeps audit logs append-only.

## Exports

- PDF proposal: `/api/proposal/[propertyId]`
- XLSX export: `/api/export/xlsx/[propertyId]`
- JSON export: `/api/export/json/[propertyId]`

## Testing

```bash
npm run typecheck
npm test
npm run test:e2e
```

Coverage includes demand, solar, battery, tariff, inventory impact, scenarios, financials, carbon, confidence, RLS policy checks, admin route protection, proposal generation and a Playwright critical flow.

## Vercel Deployment

1. Create a Vercel project from this repository.
2. Set production environment variables in Vercel.
3. Set `NEXT_PUBLIC_APP_URL=https://sweet-spot.info`.
4. Connect Supabase project credentials.
5. Deploy with the default Next.js build command.

Use Cloudflare DNS:

- `sweet-spot.info` apex record to the value Vercel shows.
- `www.sweet-spot.info` CNAME to the value Vercel shows.
- `app.sweet-spot.info` CNAME to the value Vercel shows, if used.
- `admin.sweet-spot.info` CNAME to the value Vercel shows, if used.
- `app.sweetspot.com.au` CNAME to Vercel.
- `www.sweetspot.com.au` CNAME to Vercel or a marketing site.
- `admin.sweetspot.com.au` CNAME to Vercel with middleware still enforcing admin roles.

Keep Cloudflare proxy enabled after Vercel domain verification if your SSL mode is compatible.

## Optional Cloudflare Pages / Workers

Vercel is the preferred first deployment target. For Cloudflare Pages, use a Next.js adapter such as OpenNext for Cloudflare, configure the same environment variables in Cloudflare, and keep Supabase as the backend. External private API calls should stay in Supabase Edge Functions, Next.js route handlers or Cloudflare Workers.

## Production Notes

- Replace demo data reads with Supabase queries incrementally.
- Add real Google OAuth provider settings in Supabase Auth.
- Connect a supported battery API before enabling live monitoring or control.
- Add object storage for saved proposal PDFs.
- Configure centralised error logging before production launch.

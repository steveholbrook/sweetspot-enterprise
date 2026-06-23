# Architecture

Sweet Spot is a clean Next.js + TypeScript homeowner assessment app deployed to Cloudflare Workers through the OpenNext adapter. Firebase Firestore is the canonical application database and Firebase Storage is the report-artifact store when PDFs need durable storage.

## Runtime
- `app/` uses the Next.js App Router.
- Cloudflare Workers is the production runtime via `opennextjs-cloudflare` scripts.
- Secrets stay server-side in route handlers and integration adapters.
- Public intake is protected by Cloudflare Turnstile, verified server-side before address validation.

## Core routes
- `/` landing page with one address CTA.
- `/start` creates the assessment journey redirect.
- `/assessment/[id]/demand`
- `/assessment/[id]/inventory`
- `/assessment/[id]/supply`
- `/assessment/[id]/report`
- `/api/address-validation`
- `/api/report/pdf`

## Product sections
Demand, Inventory, Supply and Report are intentionally separate so the user can complete the flow in about 3 minutes and can navigate back without losing conceptual context.

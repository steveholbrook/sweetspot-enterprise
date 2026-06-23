# Sweet Spot Enterprise

Sweet Spot is a free homeowner energy assessment app for comparing solar, battery and tariff pathways before purchase. The clean build uses Next.js App Router, TypeScript, Tailwind CSS, Recharts, Firebase Firestore/Storage, PDF generation, Cloudflare Turnstile and Cloudflare Workers via OpenNext.

## Core flow

Landing page → address validation → Demand → Inventory → Supply → Report → PDF download.

Recommended routes are `/`, `/start`, `/assessment/[id]/demand`, `/assessment/[id]/inventory`, `/assessment/[id]/supply`, and `/assessment/[id]/report`.

## Data and deployment

Firebase Firestore is the canonical application database. Firebase Storage can hold generated PDF/report artefacts. Cloudflare hosts the production Worker runtime, custom domain, DNS, TLS, Turnstile and edge controls.

## Local checks

```bash
npm run lint
npm run typecheck
npm test
npm run build
```

## Documentation

Living technical memory is in `/docs`, including architecture, data model, integrations, sizing engine, UI design, privacy, Cloudflare deployment, testing and changelog notes.

# Sweet Spot Enterprise

Sweet Spot is a free homeowner energy assessment app built with Next.js, TypeScript, Firebase Firestore, Firebase Storage-ready report artefacts, Cloudflare Workers through OpenNext, Turnstile, Google address/solar adapters, Basiq demand adapter boundaries and a typed sizing engine.

## Primary flow

Landing page → address validation → Demand → Inventory → Supply → Report → PDF download.

## Commands

```bash
npm run dev
npm run lint
npm run typecheck
npm run test
npm run build
npm run preview
npm run deploy
```

## Data source

Firebase Firestore is the canonical database. See `docs/data-model.md`.

## Deployment

Cloudflare Workers is the production runtime and Cloudflare DNS/custom domains host production traffic. See `docs/deployment-cloudflare.md`.

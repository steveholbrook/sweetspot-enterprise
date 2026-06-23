# Sweet Spot architecture

Sweet Spot is a free homeowner assessment app built with Next.js, TypeScript, Firebase and Cloudflare Workers via OpenNext. The production source of application truth is Firebase Firestore; Cloudflare provides the runtime, DNS, custom domain, edge security and Turnstile.

Routes: `/`, `/start`, `/assessment/[id]/demand`, `/assessment/[id]/inventory`, `/assessment/[id]/supply`, and `/assessment/[id]/report`.

The app flow is landing page → address validation → Demand → Inventory → Supply → Report → PDF download. Protected integrations live behind server routes and adapter boundaries under `lib/integrations`, `lib/security`, `lib/sizing-engine`, and `lib/reporting/pdf`.

Supabase is not part of the target architecture. Existing Supabase files are legacy and should be migrated or removed once historical data and auth dependencies are confirmed.

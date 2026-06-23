# Integrations

- Google Address Validation API: `lib/integrations/google/address-validation` standardises the address and returns confidence metadata. Weak confidence should ask the user to confirm.
- Google Solar API: `lib/integrations/google/solar` provides rooftop potential and supports 6.6 kW, 10 kW and 15 kW comparisons.
- Basiq: `lib/integrations/basiq` is the first CDR demand-data adapter. Store derived summaries rather than raw sensitive data.
- Tariffs: `lib/integrations/tariffs` centralises retailer and plan assumptions.
- Turnstile: `lib/security/turnstile` verifies public intake tokens server-side.
- PDF: `lib/reporting/pdf` generates downloadable proposal artefacts.

Supabase has been removed from the application dependency graph. If historical Supabase data exists, migrate tables into Firestore collections matching `docs/data-model.md` and store generated reports in Firebase Storage.

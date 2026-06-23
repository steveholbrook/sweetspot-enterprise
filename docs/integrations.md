# Integrations

- Google Address Validation API: server-side adapter validates and standardises addresses, stores confidence and metadata, and asks users to confirm weak matches.
- Google Solar API: server-side adapter supplies roof solar potential when credentials are configured.
- Basiq: first CDR/demand adapter. Store derived summaries instead of raw sensitive transaction or interval data where possible.
- Tariffs: reference assumption module for retailer and plan modelling.
- Cloudflare Turnstile: token verification is server-side only on public intake submissions.
- Firebase: Firestore is canonical data; Storage can hold generated PDF/report artefacts.

Required secret environment variables include `GOOGLE_ADDRESS_VALIDATION_API_KEY`, `GOOGLE_SOLAR_API_KEY`, `BASIQ_API_KEY`, `TURNSTILE_SECRET_KEY`, and Firebase server/runtime configuration.

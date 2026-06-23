# Privacy

- Keep secrets server-side only.
- Verify Turnstile tokens server-side.
- Validate all external input with schemas.
- Do not store more CDR data than necessary.
- Prefer derived demand summaries over raw Basiq interval or transaction data.
- Store PDF artefacts in Firebase Storage only when users request durable access.

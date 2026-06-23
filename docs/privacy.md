# Privacy and security

Sweet Spot should collect the minimum data needed to produce a credible homeowner assessment. CDR/Basiq integrations should prefer derived usage summaries over raw sensitive records. Secrets remain server-side only.

Cloudflare Turnstile protects the public address intake. High-value submission routes should be rate-limited at Cloudflare where practical. External input is validated with schema checks before integration adapters run.

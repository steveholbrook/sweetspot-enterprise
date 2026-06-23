# Cloudflare deployment

The app deploys to Cloudflare Workers using OpenNext. Commands:

- `npm run preview` builds and previews the Worker locally.
- `npm run deploy` builds and deploys to Cloudflare.
- `npm run cf-typegen` generates Worker environment types.

Production uses a Cloudflare custom domain, DNS, TLS, Turnstile and edge security controls. Configure Firebase and integration secrets in Cloudflare environment variables, not client code.

# Cloudflare deployment

Production runs on Cloudflare Workers with OpenNext.

Commands:
- `npm run build` for local Next.js build validation.
- `npm run preview` for OpenNext Cloudflare preview.
- `npm run deploy` for Cloudflare deployment.
- `npm run cf-typegen` for Worker environment typing.

Configure the production custom domain in Cloudflare DNS and Workers routes. Set server-side environment variables for Firebase Admin, Google APIs, Basiq and Turnstile in Cloudflare.

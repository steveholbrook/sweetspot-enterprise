# Deployment

## Preferred Path

Use Cloudflare Workers via OpenNext for the Next.js app, Firebase for Auth/Firestore/Storage, and Cloudflare for DNS and domain management.

## Domains

Configure these DNS records in Cloudflare:

| Host | Type | Target |
| --- | --- | --- |
| `sweet-spot.info` | A or Vercel-recommended apex record | Value shown in Vercel Domains |
| `www.sweet-spot.info` | CNAME | Value shown in Vercel Domains |
| `app.sweet-spot.info` | CNAME | Value shown in Vercel Domains |
| `admin.sweet-spot.info` | CNAME | Value shown in Vercel Domains |
| `app.sweetspot.com.au` | CNAME | Vercel project domain |
| `www.sweetspot.com.au` | CNAME | Vercel project or marketing site |
| `admin.sweetspot.com.au` | CNAME | Vercel project domain |

After Vercel verifies the custom domains, enable Cloudflare proxy if your SSL/TLS setting is compatible with Vercel.

For a beginner walkthrough using GitHub, Vercel and Cloudflare, see `docs/github-cloudflare-domain.md`.

## Firebase

Run migrations and deploy functions:

```bash
Configure Firestore indexes/rules and deploy server-side Google adapters through the Cloudflare Worker.
```

Set project secrets in Cloudflare and Firebase. Never expose private keys through `NEXT_PUBLIC_*`.

## Optional Cloudflare Runtime

For Cloudflare Workers, use OpenNext for Cloudflare and keep private external API calls in server route handlers or Worker bindings.

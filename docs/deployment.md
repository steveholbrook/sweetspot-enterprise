# Deployment

## Preferred Path

Use Vercel for the Next.js app, Supabase for Auth/Postgres/RLS/Edge Functions, and Cloudflare for DNS and domain management.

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

## Supabase

Run migrations and deploy functions:

```bash
supabase db push
supabase functions deploy google-maps
supabase functions deploy google-solar
```

Set project secrets in Supabase and Vercel. Never expose private keys through `NEXT_PUBLIC_*`.

## Optional Cloudflare Runtime

For Cloudflare Pages or Workers, use OpenNext for Cloudflare or another maintained Next.js adapter. Keep the same Supabase backend and move private external API calls into Supabase Edge Functions or Cloudflare Workers.

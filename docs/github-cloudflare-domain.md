# Beginner Deployment Guide: GitHub, Vercel and Cloudflare

This guide publishes Sweet Spot at:

```text
https://sweet-spot.info
https://www.sweet-spot.info
```

## Important Concept

GitHub stores your source code. It does not run this full Next.js app by itself.

Sweet Spot uses Next.js API routes and server behavior, so a normal GitHub Pages static site is not the right host. Use this flow instead:

```text
Local code -> GitHub repository -> Vercel builds/runs app -> Cloudflare points domain to Vercel
```

## Accounts You Need

Create or log into:

1. GitHub
2. Vercel
3. Cloudflare

You already have the Cloudflare domain:

```text
sweet-spot.info
```

## Step 1: Open The Project Folder

Open PowerShell and run:

```powershell
cd "C:\Users\Steve\Documents\Codex\2026-06-20\you-are-building-an-enterprise-grade\sweetspot-enterprise"
```

Check you are in the right place:

```powershell
dir package.json
```

If it shows `package.json`, you are in the project root.

## Step 2: Check The App Still Builds

Run:

```powershell
npm.cmd install
npm.cmd run typecheck
npm.cmd run build
```

Do not upload `node_modules`, `.next` or `.env.local` to GitHub. The `.gitignore` already excludes them.

## Step 3: Create A GitHub Repository

Beginner dashboard method:

1. Go to `https://github.com`.
2. Click the `+` button in the top-right.
3. Click **New repository**.
4. Repository name: `sweetspot-enterprise`.
5. Choose **Private** unless you intentionally want it public.
6. Do **not** add a README, `.gitignore` or license, because this project already has those files.
7. Click **Create repository**.
8. Copy the repository URL. It will look like:

```text
https://github.com/YOUR-USERNAME/sweetspot-enterprise.git
```

## Step 4: Push The Code To GitHub

In PowerShell, from the project root:

```powershell
git init -b main
git add .
git commit -m "Initial Sweet Spot app"
git remote add origin https://github.com/YOUR-USERNAME/sweetspot-enterprise.git
git push -u origin main
```

Replace `YOUR-USERNAME` with your GitHub username.

If `git` is not recognized, install Git for Windows from:

```text
https://git-scm.com/download/win
```

Then close and reopen PowerShell.

## Step 5: Import The GitHub Repo Into Vercel

1. Go to `https://vercel.com`.
2. Sign in with GitHub.
3. Click **Add New**.
4. Click **Project**.
5. Find `sweetspot-enterprise`.
6. Click **Import**.
7. Framework should detect as **Next.js**.
8. Root directory should be the repository root.
9. Build command should be:

```text
npm run build
```

10. Install command should be:

```text
npm install
```

11. Output directory should be left blank/default for Next.js.

## Step 6: Add Environment Variables In Vercel

In Vercel project setup, add these variables.

For demo deployment:

```env
NEXT_PUBLIC_APP_URL=https://sweet-spot.info
NEXT_PUBLIC_DEMO_MODE=true
AMBER_API_BASE_URL=https://api.amber.com.au/v1
```

For real Supabase and API deployment, also add:

```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
GOOGLE_MAPS_API_KEY=
GOOGLE_SOLAR_API_KEY=
WEATHER_API_KEY=
PDF_SERVICE_SECRET=
```

Important:

- `NEXT_PUBLIC_*` values can be seen by the browser.
- Never expose `SUPABASE_SERVICE_ROLE_KEY`.
- Never expose Google private API keys in frontend code.

Click **Deploy**.

After deployment, Vercel gives you a temporary URL like:

```text
https://sweetspot-enterprise-yourname.vercel.app
```

Test that URL first.

## Step 7: Add The Custom Domain In Vercel

In Vercel:

1. Open your Sweet Spot project.
2. Go to **Settings**.
3. Go to **Domains**.
4. Add:

```text
sweet-spot.info
```

5. Add:

```text
www.sweet-spot.info
```

Optional:

```text
app.sweet-spot.info
admin.sweet-spot.info
```

Vercel will show the DNS records it expects. Keep that screen open.

## Step 8: Configure DNS In Cloudflare

In Cloudflare:

1. Open the `sweet-spot.info` zone.
2. Go to **DNS**.
3. Go to **Records**.
4. Remove or edit any old conflicting records for:

```text
@
www
app
admin
```

5. Add the records Vercel shows.

Typical Vercel setup:

| Type | Name | Content |
| --- | --- | --- |
| A | `@` | Vercel value shown in Vercel |
| CNAME | `www` | Vercel value shown in Vercel |

If Vercel asks for a TXT verification record, add that too.

Use **DNS only** first if Vercel verification fails with the Cloudflare orange cloud enabled. After Vercel verifies the domain and SSL works, you can try switching web records to **Proxied**.

## Step 9: Wait For Verification

DNS can update quickly, but sometimes it takes 10 to 60 minutes.

In Vercel Domains, wait until both domains show as valid:

```text
sweet-spot.info
www.sweet-spot.info
```

Then open:

```text
https://sweet-spot.info
```

## Step 10: Future Updates

After this is set up, your workflow is simple:

1. Edit code locally.
2. Test:

```powershell
npm.cmd run typecheck
npm.cmd run build
```

3. Commit:

```powershell
git add .
git commit -m "Describe the change"
git push
```

4. Vercel automatically builds and deploys the new version from GitHub.

## Troubleshooting

### Git says remote already exists

Run:

```powershell
git remote -v
```

If the URL is wrong:

```powershell
git remote set-url origin https://github.com/YOUR-USERNAME/sweetspot-enterprise.git
```

### Vercel build fails

Run locally:

```powershell
npm.cmd run build
```

Fix local errors first, then push again.

### Domain does not load

Check:

1. Vercel project deployed successfully.
2. Domain was added in Vercel.
3. Cloudflare DNS records exactly match Vercel's requested records.
4. No duplicate `A`, `AAAA` or `CNAME` records conflict for the same host.
5. Try DNS-only mode first, then proxy later.

### App works on Vercel URL but not on sweet-spot.info

This is almost always DNS or domain verification. Go back to Vercel **Settings -> Domains** and copy the records exactly into Cloudflare.

## Official References

- GitHub: add locally hosted code to GitHub
- Vercel: deploy GitHub projects
- Vercel: add and configure custom domains
- Cloudflare: manage DNS records

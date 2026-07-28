# The Living Archive — deployment guide (Vercel + Supabase)

One codebase powers both `roadmap.lucabombassei.art` and
`roadmap.lucabombassei.org` — they're two separate Vercel projects pointing
at the same GitHub repo, each with its own environment variables (different
curator name, different admin passphrase, same visitor passphrase). Both
share one Supabase project, kept apart internally by `SITE_KEY`.

## 1. Set up Supabase (once, shared by both sites)

1. Go to supabase.com → **New project**
2. Once created: **SQL Editor** → paste the contents of `supabase.sql` → Run
3. **Storage** → **New bucket** → name it `uploads` → toggle **Public bucket** ON
4. **Project Settings → API** → copy:
   - **Project URL** → this is your `SUPABASE_URL`
   - **service_role key** (NOT the anon/public key) → this is your `SUPABASE_SERVICE_ROLE_KEY`

## 2. Push this repo to GitHub

```bash
cd living-archive
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/alldeveloper0/living-archive.git
git push -u origin main
```

## 3. Create TWO Vercel projects from the same repo

Go to vercel.com → **Add New → Project** → import `living-archive` — do this
**twice**, once per domain. Vercel lets the same repo back multiple projects;
just give them different names when importing (e.g. `living-archive-art`
and `living-archive-org`).

## 4. Set environment variables — different per project

For the **`.art` project** (Vercel → your project → Settings → Environment Variables):
```
SUPABASE_URL=<from step 1>
SUPABASE_SERVICE_ROLE_KEY=<from step 1>
JWT_SECRET=<generate one — see .env.example>
VISITOR_PASSPHRASE=the living archive
ADMIN_PASSPHRASE=<pick one, only for this site>
SITE_KEY=art
NEXT_PUBLIC_CURATOR_NAME=Daniels Matthew
NODE_ENV=production
```

For the **`.org` project**, identical except:
```
ADMIN_PASSPHRASE=<a DIFFERENT one, only for this site>
SITE_KEY=org
NEXT_PUBLIC_CURATOR_NAME=Linda Williams
```

Both can reuse the same `SUPABASE_URL` / `SUPABASE_SERVICE_ROLE_KEY` /
`JWT_SECRET` — those aren't domain-specific.

## 5. Point your domains at Vercel

For each Vercel project → **Settings → Domains** → add:
- `roadmap.lucabombassei.art` (to the `.art` project)
- `roadmap.lucabombassei.org` (to the `.org` project)

Vercel shows you a CNAME record to add at your domain registrar for each —
add those in wherever `lucabombassei.art` / `lucabombassei.org` are managed.
Vercel handles SSL automatically once the CNAME resolves — no certbot, no
nginx, no manual cert renewal.

## 6. Redeploy

Vercel auto-deploys on every push to `main` — after setting env vars for the
first time, trigger one deploy manually (Vercel → Deployments → Redeploy) so
they take effect.

## Using it

- **Visitors:** `https://roadmap.lucabombassei.art` (or `.org`) → passphrase
  `the living archive` → cover → title card → article
- **You (editing):** `/admin` on either domain → that site's own admin
  passphrase → format text, upload images, Save — writes straight to Supabase

## Notes

- No pm2, no nginx, no certbot, no SSH — Vercel handles hosting, scaling, and
  HTTPS entirely. Pushing to `main` is the whole deploy process going forward.
- If either site later needs different colors/copy beyond the curator name,
  that's a small code change (not a config one) since both currently share
  one design — say the word and I'll branch the styling per site.

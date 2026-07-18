## Local development with docker

```Bash
sudo docker compose \
--progress plain \
-f docker-compose.dev.yml \
up \
--build
```

## Local development

### Postgres

To run with postgres locally, initialize empty database
```Bash
initDb ./postgres -U postgres -W
```

Run postgres server on *localhost:5432*
```Bash
postgres -D ./postgres
```

Check migrations
```Bash
npx dotenv-cli -e .env.local -- npx keystone prisma migrate status
```

Apply pending migrations
```Bash
npx dotenv-cli -e .env.local -- npx keystone prisma migrate dev
```

### Next.js

```Bash
npm run next:dev
```

### Keystone admin and api routes

```Bash
npm run keystone:dev
```

## Production

To create production build localy pass .env variables
```Bash
npx dotenv-cli -e .env.local -- next build
```

## Test production build
sudo docker compose --progress plain -f docker-compose.prd.yml build --no-cache db && \
sudo docker compose --progress plain -f docker-compose.prd.yml up -d db && \
sudo docker compose --progress plain -f docker-compose.prd.yml up --build

---

# Deploy and catalog reseed

Production runs on three managed free tiers (full architecture and one-time
setup live in [DEPLOYMENT.md](DEPLOYMENT.md)):

| Component | Host | Deploys from |
|---|---|---|
| Storefront (Next.js) | Vercel | pushes to `master` (Vercel GitHub integration) |
| Admin / GraphQL (Keystone) | Google Cloud Run service `keystone-admin` (region `us-central1`) | pushes to `master` -> GitHub Action `deploy-keystone.yml` |
| Database (Postgres) | Neon | single source of truth; changed via reseed, admin, or supplier sync |

- Production site: `https://digital-products-shop.vercel.app`
- Repo: `github.com/vavilov2212/digital-products-shop`
- The storefront talks to Neon **directly** (embedded Keystone/Prisma). It never
  calls the Cloud Run server, so Cloud Run cold starts never affect visitors.

## Environment variables

| Variable | Vercel (storefront) | Cloud Run (`keystone-admin`) | Local (`.env.local` / dev compose) | Notes |
|---|:---:|:---:|:---:|---|
| `DATABASE_URL` | yes (Neon **pooled**, `?sslmode=require&pgbouncer=true&connect_timeout=15`) | yes (Neon **direct**) | optional (else `DB_*`) | full URL wins over the `DB_*` block |
| `DB_NAME` / `DB_USER` / `DB_PASSWORD` / `DB_HOST` / `DB_PORT` | - | - | yes (docker compose) | dev-only fallback when no `DATABASE_URL` |
| `SESSION_SECRET` | yes | yes | optional | `openssl rand -hex 32`; same value on both surfaces |
| `REVALIDATE_SECRET` | yes | - | optional | guards `POST /api/revalidate` and `/api/sync-supplier` |
| `STORAGE_KIND` | `local` | `local` | `local` (dev) | `local` or `s3` for admin-uploaded images |
| `KEYSTONE_PUBLIC_URL` | - | yes | - | public base URL for Keystone-served images |
| `PRISMA_SCHEMA_DISABLE_ADVISORY_LOCK` | - | `true` | - | needed for Neon migrations on start |
| `SEED_ON_STARTUP` | - | temporarily `true` to (re)seed, then remove | `true` (dev compose sets it) | see "Reseed the catalog" |
| `SUPPLIER_API_URL` / `SUPPLIER_CLIENT_ID` / `SUPPLIER_SECRET_KEY` | yes | yes | yes | B2B supplier API |
| `SUPPLIER_IMAGE_DOMAIN` | yes (after a real sync) | - | - | supplier CDN host for `next.config` images |

Template with every var: [.env.example](.env.example).

## A. Redeploy the app (code, images, storefront)

Everything on `master` is production. A push to `master` rebuilds **both** Vercel
(storefront + everything under `public/`, including product images) and Cloud Run
(Keystone). Pick one way to get work onto `master`:

**1. Terminal, fast-forward (preferred when `master` is behind `dev`):**
```bash
git fetch origin
# safety check - must print "yes" for a clean fast-forward:
git merge-base --is-ancestor origin/master dev && echo yes
git push origin dev            # update remote dev
git push origin dev:master     # fast-forward master to dev
```

**2. Terminal, HTTPS fallback (if SSH hangs / asks for a passphrase):**
```bash
R="https://x-access-token:$(gh auth token)@github.com/vavilov2212/digital-products-shop.git"
git push "$R" dev:master
git push "$R" dev
```

**3. GitHub UI (review before merge):**
```bash
gh pr create --base master --head dev --title "Deploy" --body ""
# then merge in the browser, or:
gh pr merge --merge
```

**4. Force a fresh rebuild with no code change** (see the revalidation caveat in
section B - this is the reliable way to make the storefront pick up DB changes):
```bash
git commit --allow-empty -m "chore: trigger redeploy"
git push origin dev && git push origin dev:master
```

Vercel deploy status is on the Vercel dashboard (not visible to `gh`). Cloud Run
deploy status:
```bash
gh run list --branch master --workflow "Deploy Keystone to Cloud Run" --limit 3
gh run watch <run-id> --exit-status     # block until it finishes
```

## B. Refresh the storefront after content changes

Pages are ISR (`revalidate: 86400`), so they self-refresh within 24h. To refresh
now:

**On-demand revalidation (after editing in the Keystone admin):**
```bash
curl -X POST "https://digital-products-shop.vercel.app/api/revalidate?secret=$REVALIDATE_SECRET"                    # whole site
curl -X POST "https://digital-products-shop.vercel.app/api/revalidate?secret=$REVALIDATE_SECRET&path=/en"          # one page
```

> **Caveat (observed):** on-demand `revalidate` did not always refresh a build
> that was produced *before* the DB change. If the site still shows stale data
> after a revalidate, force a fresh Vercel build instead (section A option 4) -
> a new build prerenders every page from the current Neon data.

## C. Reseed the catalog (replace all products)

`seed.ts` has a guard `if (Product.count() > 0) return`, so a reseed is always
**wipe, then seed**. Seeding data lives only in [seed.ts](seed.ts) (single
source) and runs through Keystone's `onConnect`; `scripts/reseed.mjs` only wipes.

**Step 1 - wipe the catalog** (keeps Currency / Cart / Order):

```bash
# Preferred: repo helper (Prisma, no psql needed). Dry-run first, then --yes.
node scripts/reseed.mjs --url="$NEON_DIRECT_URL"          # dry run: show counts
node scripts/reseed.mjs --url="$NEON_DIRECT_URL" --yes    # wipe
```
```bash
# Equivalent raw SQL:
psql "$NEON_DIRECT_URL" <<'SQL'
DELETE FROM "CartProduct";
DELETE FROM "_Category_products";
DELETE FROM "Product";
DELETE FROM "Category";
SQL
```

**Step 2 - seed** (Keystone runs `seedDemoData` on connect when
`SEED_ON_STARTUP=true` and the catalog is empty). Pick one:

```bash
# Cloud Run via gcloud CLI:
gcloud run services update keystone-admin --region us-central1 --update-env-vars SEED_ON_STARTUP=true
# open the service URL once to force a cold start -> it seeds; verify 21 products / 4 categories
gcloud run services update keystone-admin --region us-central1 --remove-env-vars SEED_ON_STARTUP
```
- **Cloud Run via console (manual):** Cloud Run -> `keystone-admin` -> Edit & Deploy
  New Revision -> Variables -> add `SEED_ON_STARTUP=true` -> Deploy -> verify 21/4
  in the admin/GraphQL -> remove the variable -> Deploy.
- **Local docker:** after wiping the local DB, `docker compose -f docker-compose.dev.yml restart keystone-server` (dev compose already sets `SEED_ON_STARTUP=true`).

**Step 3 - refresh the storefront:** see section B (revalidate, or force a rebuild).

## D. Regenerate catalog data and images from scratch

The product images are generated by [scripts/remix-images.mjs](scripts/remix-images.mjs)
(requires **ImageMagick 7** - the `magick` binary - on PATH; set `MAGICK=<full path>`
if it is not). To produce a new catalog:

1. Edit the `categories` array in [seed.ts](seed.ts) (labels, descriptions, USD
   prices, `imageUrl` paths) and the `PRODUCTS` array in `scripts/remix-images.mjs`.
2. Regenerate the images: `node scripts/remix-images.mjs` (writes `public/images_seed/gen-*.jpg`).
3. Deploy (section A) so Vercel serves the new images and code.
4. Reseed Neon (section C).
5. Refresh the storefront (section B).

> The original source images used by the remix are deleted from the repo once
> regenerated. To re-run the remix, restore them first:
> `git checkout 7b03d3f -- public/images_seed/`.

## End-to-end checklist (regenerate + go live)

1. Commit the new `seed.ts` + regenerated `public/images_seed/gen-*.jpg`.
2. Deploy to `master` (section A). Wait for **both** the Vercel build and the
   "Deploy Keystone to Cloud Run" action to finish - the reseed needs Cloud Run
   running the new `seed.ts`.
3. Wipe Neon (section C step 1).
4. Reseed via Cloud Run (section C step 2). Verify 21 products / 4 categories.
5. Force a fresh Vercel rebuild (section A option 4) or revalidate (section B).
6. Verify the live site (`/en` shows the new labels + `gen-*` images, 200s).
7. **Remove `SEED_ON_STARTUP`** from Cloud Run.
8. Between steps 2 and 5 there is a short window where product images 404 / the
   catalog is stale. Run steps 3-5 promptly to keep it short.

The step-by-step production runbook is also in
[docs/regenerate-catalog-runbook.md](docs/regenerate-catalog-runbook.md).

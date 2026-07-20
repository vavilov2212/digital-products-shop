# Deployment (free tier): Vercel + Google Cloud Run + Neon

Production architecture — three managed free tiers, $0/month at demo traffic:

| Component | Host | Role |
|---|---|---|
| Next.js storefront | Vercel Hobby | Static + ISR pages (`revalidate: 86400`), API routes. Talks to Postgres **directly** through the embedded Keystone/Prisma context — it never calls the Keystone server. |
| Keystone | Google Cloud Run (us-central1, scale-to-zero, max 1 instance) | Admin UI + its GraphQL API only (the admin UI is a GraphQL client). Cold starts (~seconds) are fine - nothing user-facing depends on it. Runs `prisma migrate deploy` on start. See §6 for how the endpoint is locked down. |
| Postgres | Neon free tier | Single source of truth. **Pooled** connection string for Vercel, **direct** for Cloud Run (migrations don't work through pgbouncer). |

Content flow: edit products in the Keystone admin → `curl -X POST ".../api/revalidate?secret=..."` → Vercel re-renders cached pages. Without the curl, pages refresh on their own within 24h.

---

## 1. Neon (database)

1. Create a free project at https://neon.tech (pick an AWS us-east/us-central region to sit near Cloud Run/Vercel).
2. From the dashboard copy **both** connection strings:
   - **Direct** (`...@ep-xxx.region.aws.neon.tech/neondb?sslmode=require`) → Cloud Run.
   - **Pooled** (host contains `-pooler`) → Vercel, with Prisma params appended:
     `?sslmode=require&pgbouncer=true&connect_timeout=15`
     (`pgbouncer=true` is required by Prisma against Neon's transaction-mode pooler; `connect_timeout=15` covers Neon's cold resume during builds.)
3. Free-tier notes: compute auto-suspends after ~5 min idle and resumes in ~0.5–2 s on the next query; 0.5 GB storage / 100 compute-hours per month — far above this app's needs.

## 2. Cloud Run (Keystone admin)

One-time setup (billing account must be linked — usage within the always-free tier still bills $0).

> **No local CLI needed:** every `gcloud`/`docker` command below can be run from **Cloud Shell** — the `>_` terminal icon in the top bar of console.cloud.google.com. It comes pre-authenticated with gcloud and docker installed; just `git clone` this repo there first.

```bash
gcloud auth login   # not needed in Cloud Shell
gcloud projects create <PROJECT_ID> && gcloud config set project <PROJECT_ID>
# link billing in the console, then:
gcloud services enable run.googleapis.com artifactregistry.googleapis.com
gcloud artifacts repositories create shop --repository-format=docker --location=us-central1
```

First deploy (seeds the catalog — note `SEED_ON_STARTUP=true`):

```bash
gcloud auth configure-docker us-central1-docker.pkg.dev
docker build -f docker/production/Dockerfile.keystone \
  -t us-central1-docker.pkg.dev/<PROJECT_ID>/shop/keystone:initial .
docker push us-central1-docker.pkg.dev/<PROJECT_ID>/shop/keystone:initial
# If the push fails with a network error from Cloud Shell (e.g. "connection
# refused"), retry it; if it keeps failing, build remotely instead:
#   gcloud builds submit --config cloudbuild.initial.yaml .

gcloud run deploy keystone-admin \
  --image us-central1-docker.pkg.dev/<PROJECT_ID>/shop/keystone:initial \
  --region us-central1 --min-instances 0 --max-instances 1 \
  --memory 512Mi --cpu 1 --allow-unauthenticated \
  --set-env-vars "DATABASE_URL=<NEON_DIRECT_URL>,SESSION_SECRET=<openssl rand -hex 32>,STORAGE_KIND=local,PRISMA_SCHEMA_DISABLE_ADVISORY_LOCK=true,SEED_ON_STARTUP=true,KEYSTONE_PUBLIC_URL=<filled in after first deploy>"
```

Immediately after the first deploy:

1. **Open the service URL and create the first admin user.** `initFirstItem` lets *anyone* create the first user while the User table is empty — close that window right away.
2. Verify 21 products / 4 categories exist, then remove the seed flag and set the real public URL:
   ```bash
   gcloud run services update keystone-admin --region us-central1 \
     --remove-env-vars SEED_ON_STARTUP \
     --update-env-vars KEYSTONE_PUBLIC_URL=https://<service-url>
   ```
3. **Budget alert** (the "limit"): Console → Billing → Budgets & alerts → create a **$1** budget scoped to the project, email alerts at 50/90/100%. Cloud Run + Artifact Registry are the only billable surfaces; at demo traffic usage stays inside the always-free tier (2M requests + 180k vCPU-s/month, us-central1).

Notes:
- Migrations (`prisma migrate deploy`) run on every container start via `keystone:start`. Safe because `--max-instances 1` prevents concurrent runs; they need the **direct** Neon URL.
- The seed's own `Product.count() > 0` guard remains as a backstop — setting `SEED_ON_STARTUP=true` twice cannot duplicate data.
- Filesystem is ephemeral: anything uploaded through the admin (`STORAGE_KIND=local`) disappears on the next cold start. The catalog itself lives in Neon and repo-shipped `public/images_seed/` — unaffected. Wire real S3/R2 credentials and `STORAGE_KIND=s3` if uploads ever need to persist.

## 3. Vercel (storefront)

1. Import the GitHub repo at https://vercel.com/new, framework preset **Next.js**.
2. Override **Build Command**: `npx keystone postinstall && next build`
   (`keystone postinstall` generates the Keystone types + Prisma client without a DB; the build then prerenders all pages, which **does** query Neon — the pooled URL must be available at build time).
3. Environment variables (Production + Preview):

   | Variable | Value |
   |---|---|
   | `DATABASE_URL` | Neon **pooled** URL with `?sslmode=require&pgbouncer=true&connect_timeout=15` |
   | `SESSION_SECRET` | same value as Cloud Run (build imports auth.ts, which requires it) |
   | `REVALIDATE_SECRET` | `openssl rand -hex 32` — protects `/api/revalidate` and `/api/sync-supplier` |
   | `SUPPLIER_API_URL` / `SUPPLIER_CLIENT_ID` / `SUPPLIER_SECRET_KEY` | B2B supplier API credentials (used by `/api/make-order` and the manual sync) |
   | `SUPPLIER_IMAGE_DOMAIN` | supplier CDN host for product images (only needed after a real catalog sync) |
   | `STORAGE_KIND` | `local` |

4. Vercel deploys automatically on every push via its GitHub integration.

## 4. GitHub Actions

- `ci.yml` — typecheck (+ non-blocking lint) on PRs and pushes to `dev`.
- `deploy-keystone.yml` — on push to `master`: builds `docker/production/Dockerfile.keystone`, pushes to Artifact Registry, deploys to Cloud Run. Runtime env vars are **not** touched by CI (set once in step 2, preserved across deploys).

Repository secrets needed (CLI below, or in the browser: Console → IAM & Admin → Service Accounts → create `github-deploy`, grant the three roles, Keys → Add key (JSON); then GitHub repo → Settings → Secrets and variables → Actions):

```bash
gcloud iam service-accounts create github-deploy
for role in run.admin artifactregistry.writer iam.serviceAccountUser; do
  gcloud projects add-iam-policy-binding <PROJECT_ID> \
    --member serviceAccount:github-deploy@<PROJECT_ID>.iam.gserviceaccount.com \
    --role roles/$role
done
gcloud iam service-accounts keys create key.json \
  --iam-account github-deploy@<PROJECT_ID>.iam.gserviceaccount.com
```

→ `GCP_PROJECT_ID` = project id, `GCP_SA_KEY` = contents of `key.json` (then delete the local file).

## 5. Operations

| Task | How |
|---|---|
| Refresh site after editing content in admin | `curl -X POST "https://<site>/api/revalidate?secret=$REVALIDATE_SECRET"` |
| Refresh a single page | `curl -X POST "https://<site>/api/revalidate?secret=...&path=/en/l/seed-0001"` |
| Run supplier catalog sync (needs valid key) | `curl -X POST -H "Authorization: Bearer $REVALIDATE_SECRET" https://<site>/api/sync-supplier` — **replaces** the local catalog with the supplier's, deletions included |
| Watch Keystone logs | `gcloud run services logs read keystone-admin --region us-central1` |
| Production smoke test | `node scripts/smoke.mjs --base-url=https://<vercel-domain>` |

ISR failure semantics (verified locally): when a **time-based** background revalidation fails (DB unreachable), the stale page keeps serving — visitors never see an error. But an **on-demand** `/api/revalidate` marks pages for a *blocking* re-render: if the DB is down at that moment, those pages 500 until the DB is back (they self-heal on the next successful request — no redeploy needed). So: don't curl the revalidate route while Neon is having problems; if you did, just wait for the DB and reload.

## 6. Security

The Cloud Run GraphQL endpoint is reachable from the internet, so access is controlled at two layers. The application layer (below) is mandatory and already in code; the network layer is optional hardening.

### Application layer (in code)

- **Per-list access control** (`schema/*.ts`): `User`, `Order`, `Cart`, `CartProduct` are fully session-gated (`query`/`create`/`update`/`delete` = `isAdmin`). Anonymous callers on the public endpoint cannot read customer emails, enumerate users, or forge/delete orders. `Product`, `Category`, `Currency` stay publicly queryable (read-only catalog, no private data); their writes are `isAdmin`. The storefront never depends on this endpoint - it reads/writes Postgres through the in-process `sudo()` context (`context.ts`), which bypasses access control, so tightening list access does not affect Vercel.
- **Playground + introspection are disabled in production** (`keystone.ts`, gated on `isDev`) so the endpoint does not advertise its schema. They are on automatically in local dev (`NODE_ENV != production`).
- `initFirstItem` stays enabled; its exposure window is only until the first admin user exists (step 2 above).

> Note: because the storefront reads the whole catalog in one query through the same GraphQL executor, `graphql.queryLimits.maxTotalResults` is deliberately **not** set - it would silently cap catalog size. Query-volume abuse is addressed at the network layer instead.

### Network layer (take the endpoint off the public internet)

The storefront never calls this service (it uses the in-process context), so the **entire** Cloud Run service - Admin UI and `/api/graphql` together - can be made private without breaking anything.

**Recommended (free): Cloud Run IAM auth + authenticated proxy.** No load balancer, $0.

```bash
# Make the service private: anonymous traffic is rejected at the ingress, before
# a container starts, so bot spam costs no instance time and is not billed.
gcloud run services update keystone-admin --region us-central1 --no-allow-unauthenticated

# To use the admin in a browser, open an authenticated local proxy (signed in as
# your gcloud account) and browse http://localhost:8080 :
gcloud run services proxy keystone-admin --region us-central1 --port 8080
```

Trade-off: no bookmarkable public admin URL - you start the proxy when you need the admin. Fine for a single operator. This directly answers the "someone spams my endpoint" worry: bots cannot reach it at all, and rejected requests are not billed.

**Paid alternatives (only if you need a public, bookmarkable admin URL).** Both require an external HTTPS load balancer, which has **no free tier**.

| Option | What it does | Rough cost / month |
|---|---|---|
| **Cloud Run IAM + proxy** (above) | Only your Google identity, via a local proxy | **$0** |
| **App-level IP check** | Read `X-Forwarded-For` in Keystone, allow your IP | **$0**, but the request still hits the container (counts against the free request quota) and header trust needs care |
| **IAP** | Google sign-in in front of a public URL | LB ~$18 (the IAP feature itself is free) |
| **Cloud Armor** IP allowlist / rate-limit | Allow only your IP, or throttle per-IP | LB ~$18 + policy ~$5 + ~$1/rule + ~$0.75 per 1M requests |

Cost notes (GCP pricing, approximate and subject to change): the global external Application Load Balancer is ~$0.025/hr for the first forwarding rule (a ~$18/mo floor, charged whether or not there is traffic) plus ~$0.01/GB processed. IAP as a feature has no per-request charge - the load balancer is the entire cost. Cloud Armor (Standard tier) adds ~$5 per policy + ~$1 per rule per month + ~$0.75 per million requests, on top of the LB.

<details>
<summary>IAP / Cloud Armor setup commands (paid route)</summary>

```bash
# Restrict the run service so only the load balancer can reach it:
gcloud run services update keystone-admin --region us-central1 \
  --ingress internal-and-cloud-load-balancing
# Then create a serverless NEG + external HTTPS LB pointing at keystone-admin
# (Console -> Network services -> Load balancing; multi-step UI wizard), and either:

# --- IAP: enable on the LB backend service and grant yourself access ---
gcloud iap web enable  --resource-type=backend-services --service=<backend>
gcloud iap web add-iam-policy-binding --resource-type=backend-services \
  --service=<backend> --member=user:you@example.com \
  --role=roles/iap.httpsResourceAccessor

# --- Cloud Armor: allow only your IP, deny the rest ---
gcloud compute security-policies create keystone-allowlist
gcloud compute security-policies rules create 1000 \
  --security-policy keystone-allowlist --action allow --src-ip-ranges <YOUR_IP>/32
gcloud compute security-policies rules update 2147483647 \
  --security-policy keystone-allowlist --action deny-403
# optional per-IP throttle instead of a hard allowlist:
gcloud compute security-policies rules create 900 \
  --security-policy keystone-allowlist --action throttle \
  --enforce-on-key IP --src-ip-ranges '*' \
  --rate-limit-threshold-count 60 --rate-limit-threshold-interval-sec 60 \
  --conform-action allow --exceed-action deny-429
```

Do **not** set ingress to `internal` only - that also blocks your own browser. Use `internal-and-cloud-load-balancing` and reach the admin through the LB.
</details>

Keep the application-layer access control in place regardless of the network layer: it is the baseline that protects the data even if the endpoint is ever public. If you leave the endpoint publicly reachable, `--max-instances 1` (already set) bounds cost and the `$1` budget alert (§2) surfaces abuse.

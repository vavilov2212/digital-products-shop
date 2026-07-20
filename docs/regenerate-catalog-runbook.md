# Catalog reseed runbook (production: Neon + Cloud Run + Vercel)

The seed's `Product.count() > 0` guard blocks re-seeding over existing data, so
production must be cleared first, then re-seeded.

## 1. Ship the code
Merge/push this branch. Vercel redeploys and starts serving
`/images_seed/gen-00NN.jpg` statically; the storefront picks up
`DEFAULT_CURRENCY=USD`.

> Note: this deploy deletes the old `/images_seed/*` files, but Neon still holds
> the old catalog (whose `imageUrl`s point at them) until you reseed. So product
> images 404 during the gap. Run steps 2-4 promptly after step 1 to keep the
> window short.

## 2. Clear the existing catalog in Neon
Use the DIRECT Neon connection string (not the pooled one).

Easiest — the helper script (no `psql` needed, uses the repo's Prisma client;
dry-run first, then `--yes`):
```bash
node scripts/reseed.mjs --url="$NEON_DIRECT_URL"         # dry run: show counts
node scripts/reseed.mjs --url="$NEON_DIRECT_URL" --yes   # wipe
```

Or the raw SQL (equivalent):
```bash
psql "$NEON_DIRECT_URL" <<'SQL'
DELETE FROM "CartProduct";
DELETE FROM "_Category_products";
DELETE FROM "Product";
DELETE FROM "Category";
SQL
```
Currency rows are kept (the seed reuses the existing USD row). Cart and Order
rows are independent and untouched.

## 3. Re-seed via Cloud Run
```bash
gcloud run services update keystone-admin --region us-central1 \
  --update-env-vars SEED_ON_STARTUP=true
# Trigger a cold start (open the service URL). Confirm 21 products / 4 categories
# in the admin, then remove the flag:
gcloud run services update keystone-admin --region us-central1 \
  --remove-env-vars SEED_ON_STARTUP
```

## 4. Revalidate the storefront cache
```bash
curl -X POST "https://<site>/api/revalidate?secret=$REVALIDATE_SECRET"
```
Without this, pages refresh on their own within 24h (ISR).

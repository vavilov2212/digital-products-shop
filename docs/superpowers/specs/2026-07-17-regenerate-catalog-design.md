# Regenerate catalog: new English entries + remixed images

Date: 2026-07-17
Status: approved (design)

## Goal

Replace the entire demo catalog (4 categories / 21 products) with all-new,
English, international entries in the same digital-goods domain, and give each
product a freshly remixed image derived from the existing `public/images_seed/`
assets. The user performs the production wipe + reseed against Neon; this work
produces the new `seed.ts`, the new image files, and a one-line currency change.

## Non-goals

- No direct writes to the Neon production database from this work (user reseeds).
- No new runtime dependencies (image remix uses host ImageMagick, already present).
- No changes to schema, storefront components, or the Keystone lists.
- No AI/photoreal image generation (chosen approach is a remix of existing art).

## Catalog structure (locked)

Keep the exact same shape as today so URLs and ISR paths stay valid:

| Category        | Products | productId range      |
|-----------------|----------|----------------------|
| In-game currency| 2        | seed-0001 .. seed-0002 |
| Gift cards      | 12       | seed-0003 .. seed-0014 |
| Subscriptions   | 5        | seed-0015 .. seed-0019 |
| Software        | 2        | seed-0020 .. seed-0021 |

- `productId` values stay `seed-0001..seed-0021`, `categoryId` stays
  `seed-category-0001..0004` (preserves product-detail URLs `/en/l/seed-000X`
  and ISR revalidation paths).
- 21 products total, 4 categories total.

## Content rules

- Language: English only. International framing - no Russia-region ties (remove
  Zigmund.Online, TOGAS, Welltory, Krokha parental control, iTunes-RU / Blizzard
  EUR "activation consultation" style entries, RUB pricing).
- All `label` and `description` values are brand-new (not the current ones).
- `description` stays plain text (rendered via `createSafeMarkup` ->
  `dangerouslySetInnerHTML`; no HTML injected to keep it safe).
- Prices in USD as plain numeric strings (e.g. `"19.99"`, `"49.99"`).
- Each product connects to the seeded `USD` currency via `DEFAULT_CURRENCY`.

## Currency change

- `src/constants/currency.ts`: `DEFAULT_CURRENCY` `'RUB'` -> `'USD'`.
- The `USD` currency row is already created by `seed.ts` (`currencies` array),
  so the products' `currency: { connect }` resolves correctly.

## Image remix pipeline (approach A)

Script: `scripts/remix-images.mjs` (Node driving the host `magick` binary via
child_process). Deterministic, offline, $0.

For each of the 21 new products:
1. Map it to a thematically close source image in `public/images_seed/`
   (e.g. a new gift-card product derives from a current gift-card image) so the
   subject stays plausible.
2. Apply a deterministic transform chain: hue rotation + `-modulate`
   (brightness/saturation shift), optional flip/flop, a category-tinted gradient
   overlay, and a subtle vignette. Each category shares a palette so its images
   read as a set.
3. Overlay the new product label text (approach A) so the image is tied to the
   new data.
4. Write to `public/images_seed/gen-00NN.jpg` (NN = 01..21), new names distinct
   from the current files.

`seed.ts` `imageUrl` values point to the new `/images_seed/gen-00NN.jpg` paths.

### Revision (during implementation, user-approved)

The plain "recolor + gradient + label" remix left the original brand logos and
foreign (Russian) text legible, which contradicted the new labels
(e.g. a Fortnite image under a "Roblox" title) and violated the "no Russia
ties / all-new English" rule. The pipeline was reworked to **obscure** the
source: grayscale + normalize, downscale to ~16px and back up with a heavy
blur (brand logos/text become abstract colour blobs), duotoned into the
category palette and dissolved at ~40% over a bright category gradient
(light -> accent), with a category chip and the product title in a dark
footer band. Per user choice the look is the brighter/cleaner variant. The
four category palettes: In-game currency = violet, Gift cards = teal,
Subscriptions = orange, Software = blue. Output remains 21x
`gen-00NN.jpg`, 900x900.

## Old image cleanup

- Delete the 21 current files in `public/images_seed/` after the new ones are
  generated and referenced. Nothing references them once `seed.ts` is replaced.

## Files touched

- `seed.ts` - rewritten `categories` array (labels, descriptions, USD prices,
  new imageUrl paths). Seeding mechanics unchanged (productId/categoryId
  generation, currency connect, `Product.count() > 0` guard).
- `src/constants/currency.ts` - `DEFAULT_CURRENCY` -> `'USD'`.
- `public/images_seed/` - add 21 `gen-00NN.jpg`, remove the 21 old files.
- `scripts/remix-images.mjs` - new remix script (kept for reproducibility).

## Verification

1. `npm run typecheck` - clean.
2. `magick identify` on all 21 `gen-00NN.jpg` - valid, expected dimensions.
3. Optional local preview: reseed the docker-dev Postgres and eyeball the
   storefront at localhost:3000 before touching prod.
4. Provide the exact production runbook: wipe Product/Category/CartProduct rows
   (order-safe), reseed (`SEED_ON_STARTUP=true` on a fresh Keystone start, or a
   direct reseed), then `POST /api/revalidate?secret=...` so Vercel re-renders.

## Production apply (runbook - executed by user)

- The `Product.count() > 0` guard means seed will not re-run over existing data;
  the user must clear the catalog tables first, then start Keystone with
  `SEED_ON_STARTUP=true` (or run the seed directly against the Neon direct URL).
- New image files must be committed and pushed so Vercel redeploys and serves
  `/images_seed/gen-00NN.jpg` statically.
- After reseed, `curl -X POST "https://<site>/api/revalidate?secret=$REVALIDATE_SECRET"`.

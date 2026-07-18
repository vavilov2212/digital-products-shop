# Regenerate Catalog Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the demo catalog (4 categories / 21 products) with all-new English, international, USD-priced entries, each carrying a freshly remixed image derived from the existing `public/images_seed/` art.

**Architecture:** A Node script drives the host ImageMagick 7 binary to remix each existing seed image (recolor + category-tinted wash + product-title caption) into a new `gen-00NN.jpg`. `seed.ts` is rewritten to reference the new images with new English copy and USD prices; `DEFAULT_CURRENCY` flips to `'USD'`. The old images are removed. The user performs the production wipe + reseed via a provided runbook.

**Tech Stack:** Node (ESM, `node:child_process`), ImageMagick 7 (`magick`), Keystone 6 seed (`seed.ts`), TypeScript.

## Global Constraints

- 4 categories, 21 products total; per-category counts stay: In-game currency 2, Gift cards 12, Subscriptions 5, Software 2.
- `productId` stays `seed-0001`..`seed-0021`; `categoryId` stays `seed-category-0001`..`seed-category-0004` (preserves `/en/l/seed-000X` URLs and ISR paths).
- All copy is brand-new, English, international - no Russia-region ties, no RUB.
- `description` is plain text only (rendered via `dangerouslySetInnerHTML`).
- Prices are plain numeric strings in USD (e.g. `"49.99"`).
- No new npm dependencies. Image work uses the host `magick` binary only.
- New image files are `public/images_seed/gen-00NN.jpg`; the 21 old files are removed.
- `DEFAULT_CURRENCY` is `'USD'`; the seed's `currencies` array already creates the USD row.

---

## File Structure

- Create: `scripts/remix-images.mjs` - remix generator (data-driven, one `magick` call per product). Kept in-repo for reproducibility.
- Create: `public/images_seed/gen-0001.jpg` .. `gen-0021.jpg` - the 21 new images (produced by the script).
- Modify: `seed.ts:7-164` - replace the `categories` const with the new catalog.
- Modify: `src/constants/currency.ts:1` - `DEFAULT_CURRENCY` `'RUB'` -> `'USD'`.
- Delete: the 21 existing non-`gen-` files under `public/images_seed/`.
- Create: `docs/regenerate-catalog-runbook.md` - production wipe + reseed steps.

---

> **Revision note (Task 1):** During implementation the remix pipeline was
> reworked (user-approved) from "recolor + gradient + label" to an
> **obscuring** treatment, because the original brand logos and Russian text
> stayed legible and contradicted the new labels. The shipped
> `scripts/remix-images.mjs` uses: per-category palette (violet/teal/orange/blue),
> a bright `light -> accent` background gradient, and the source photo reduced
> to an abstract colour texture (grayscale, normalize, downscale to ~16px + back
> up, heavy blur, category duotone, dissolved ~40%), with a category chip and a
> dark title footer band. Output is unchanged: 21x `gen-00NN.jpg`, 900x900. The
> code block below is the original plan text, kept for provenance; the committed
> script is the source of truth.

## Task 1: Image remix script and generation

**Files:**
- Create: `scripts/remix-images.mjs`
- Create: `public/images_seed/gen-0001.jpg` .. `gen-0021.jpg` (script output)

**Interfaces:**
- Consumes: the 21 existing images in `public/images_seed/` (exact source filenames listed in the script).
- Produces: 21 files `public/images_seed/gen-00NN.jpg`, 900x900 JPEG. Task 2's `seed.ts` `imageUrl` values reference these exact names.

- [ ] **Step 1: Verify ImageMagick and a caption font are available**

Run:
```bash
magick -version
ls "C:/Windows/Fonts/arialbd.ttf" "C:/Windows/Fonts/seguisb.ttf" 2>/dev/null
```
Expected: prints `Version: ImageMagick 7...` and at least one font path exists. If `magick` is not found, note its full path (from `which magick`) and export `MAGICK=/full/path/to/magick` before running the script.

- [ ] **Step 2: Write the remix script**

Create `scripts/remix-images.mjs`:
```js
// Regenerate 21 product images by remixing the existing public/images_seed art.
// Requires ImageMagick 7 (the `magick` binary) on PATH, or set MAGICK=<full path>.
import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const MAGICK = process.env.MAGICK || 'magick';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dir = path.join(root, 'public', 'images_seed');

// A bold font that ships with Windows; fall back if the first is missing.
const FONT = [
  'C:/Windows/Fonts/arialbd.ttf',
  'C:/Windows/Fonts/seguisb.ttf',
  'C:/Windows/Fonts/arial.ttf',
].find(existsSync);
if (!FONT) throw new Error('No usable Windows font found for captions');

const VIOLET = '#7c3aed'; // In-game currency
const TEAL = '#0d9488';   // Gift cards
const ORANGE = '#ea580c'; // Subscriptions
const BLUE = '#2563eb';   // Software

const PRODUCTS = [
  { out: 'gen-0001.jpg', src: '427d569e09022c41e7316ea3986e785b-cm1mjkp6n0000w4ywcuot1jc2.jpg', label: 'Roblox 4,500 Robux', color: VIOLET, hue: 70, flop: false },
  { out: 'gen-0002.jpg', src: '9de8c92b48c6434f52affb83773d9d9c-cm1mjzan6000bw4yw4c4fba1l.jpg', label: 'Genshin Impact 3,280 Genesis Crystals', color: VIOLET, hue: 130, flop: true },
  { out: 'gen-0003.jpg', src: '664187e4998fad12be0a9298f79d2058-cm1mjm5tf0001w4ywb9oc0d76.jpg', label: 'PlayStation Store Gift Card 50 USD', color: TEAL, hue: 60, flop: false },
  { out: 'gen-0004.jpg', src: 'e69f9a26f91bf67c247a78f32daa0f93-cm1mjs2ld0002w4ywfks86wmt.jpg', label: 'Xbox Gift Card 25 USD', color: TEAL, hue: 85, flop: true },
  { out: 'gen-0005.jpg', src: 'c1b2195c09c3346b0be0c0ad55931fe7-cm1mjt3fc0003w4yw6wbqf29f.png', label: 'Steam Wallet Gift Card 20 USD', color: TEAL, hue: 110, flop: false },
  { out: 'gen-0006.jpg', src: '01c8610600017e360b59c1bf2d594a18-cm1mju45i0004w4yw0o7uhxy2.jpg', label: 'Nintendo eShop Gift Card 35 USD', color: TEAL, hue: 130, flop: true },
  { out: 'gen-0007.jpg', src: '36a4f2749a484605f4f1fdfc241cef65-cm1mjvm150006w4yw7zpjblij.png', label: 'Google Play Gift Card 25 USD', color: TEAL, hue: 150, flop: false },
  { out: 'gen-0008.jpg', src: '664187e4998fad12be0a9298f79d2058-(1)-cm1mjw8pn0007w4ywdqpw75vp.jpg', label: 'Amazon.com Gift Card 50 USD', color: TEAL, hue: 70, flop: true },
  { out: 'gen-0009.jpg', src: '01c8610600017e360b59c1bf2d594a18-(1)-cm1mjxf3p0008w4yw3a0b11ok.jpg', label: 'Apple App Store & iTunes Gift Card 15 USD', color: TEAL, hue: 95, flop: false },
  { out: 'gen-0010.jpg', src: '01c8610600017e360b59c1bf2d594a18-(2)-cm1mjy0cd0009w4yw55ggcrfq.jpg', label: 'Netflix Gift Card 30 USD', color: TEAL, hue: 115, flop: true },
  { out: 'gen-0011.jpg', src: 'aeeb706f39ff5ac2685a1f344922bdcf-cm1mk72so000kw4ywave0bqoq.png', label: 'Spotify Gift Card 30 USD', color: TEAL, hue: 135, flop: false },
  { out: 'gen-0012.jpg', src: '1d128604b3108fe17daeea2b05da36b9-cm1mk6ddn000jw4ywd5d06j3v.jpg', label: 'EA App Gift Card 25 USD', color: TEAL, hue: 155, flop: true },
  { out: 'gen-0013.jpg', src: '0f6d33405d09ff977b75e3895ca9d53c-cm1mk3mdd000fw4yw1866cg6p.jpg', label: 'Discord Nitro 1-Year Gift Card', color: TEAL, hue: 80, flop: false },
  { out: 'gen-0014.jpg', src: '4cbfe07d5a621921083df7869d85c273-cm1mk2vsp000ew4yw44gy37ud.png', label: 'Battle.net Gift Card 50 USD', color: TEAL, hue: 100, flop: true },
  { out: 'gen-0015.jpg', src: 'f4256341536c871c9ec61caa0fc11760-cm1mk24h6000dw4yw5bgydgmz.png', label: 'ChatGPT Plus - 1 Month', color: ORANGE, hue: 70, flop: false },
  { out: 'gen-0016.jpg', src: '4c8c046ea7b4dcff712dc11895288844-cm1mk5pzo000iw4yw1dnk4xdw.png', label: 'NordVPN - 1 Year', color: ORANGE, hue: 100, flop: true },
  { out: 'gen-0017.jpg', src: 'd06e971d24156f4b1a4b93258678efb1-cm1mjyosv000aw4yw6uzdekhd.jpg', label: 'EA Play - 3 Months', color: ORANGE, hue: 130, flop: false },
  { out: 'gen-0018.jpg', src: '5c13fbf3eee5275c60a392b6c2452d23-cm1mk0z69000cw4yw57qrevdc.jpg', label: 'Audible Premium Plus - 3 Months', color: ORANGE, hue: 150, flop: true },
  { out: 'gen-0019.jpg', src: '8e34e91a4c7d4082978e16c2b9c3a990-cm1mjuue20005w4ywge72cv5i.png', label: 'Xbox Game Pass Ultimate - 1 Month', color: ORANGE, hue: 90, flop: false },
  { out: 'gen-0020.jpg', src: 'e9de25daad21c394a9bcec4f321bfaf3-cm1mk51r1000hw4yw5qf2gzzh.jpg', label: 'Norton 360 Deluxe - 1 Year, 5 Devices', color: BLUE, hue: 120, flop: false },
  { out: 'gen-0021.jpg', src: '83f3cc7fe887675bc956d979c86ccda6-cm1mk4frz000gw4yw5itrcokf.jpg', label: 'Microsoft Office Home & Business 2021', color: BLUE, hue: 140, flop: true },
];

if (PRODUCTS.length !== 21) throw new Error('Expected 21 products, got ' + PRODUCTS.length);

for (const p of PRODUCTS) {
  const srcPath = path.join(dir, p.src);
  const outPath = path.join(dir, p.out);
  if (!existsSync(srcPath)) throw new Error('Missing source image: ' + p.src);
  const args = [
    srcPath,
    '-background', '#0b1220',
    '-resize', '900x900^',
    '-gravity', 'center',
    '-extent', '900x900',
    '-modulate', `100,115,${p.hue}`,
    ...(p.flop ? ['-flop'] : []),
    '-fill', p.color, '-tint', '45',
    '-compose', 'over',
    '(', '-size', '900x180', 'gradient:none-black', ')', '-gravity', 'south', '-composite',
    '(', '-background', 'none', '-fill', 'white', '-gravity', 'center',
         '-size', '820x120', '-font', FONT, `caption:${p.label}`, ')',
    '-gravity', 'south', '-geometry', '+0+24', '-composite',
    '-flatten',
    '-quality', '88',
    outPath,
  ];
  execFileSync(MAGICK, args, { stdio: 'inherit' });
  console.log('wrote', p.out);
}
console.log(`Done: ${PRODUCTS.length} images`);
```

- [ ] **Step 3: Run the script**

Run: `node scripts/remix-images.mjs`
Expected: prints `wrote gen-0001.jpg` .. `wrote gen-0021.jpg` then `Done: 21 images`. No thrown errors.

- [ ] **Step 4: Verify the 21 outputs are valid images**

Run:
```bash
magick identify -format "%f %wx%h %m\n" public/images_seed/gen-*.jpg | sort
ls public/images_seed/gen-*.jpg | wc -l
```
Expected: 21 lines, each `gen-00NN.jpg 900x900 JPEG`; count is `21`. Open two or three (e.g. `gen-0003.jpg`, `gen-0015.jpg`) in an image viewer to confirm the recolor + caption look right.

- [ ] **Step 5: Commit**

```bash
git add scripts/remix-images.mjs public/images_seed/gen-*.jpg
git commit -m "Add image remix script and generate 21 new catalog images"
```

---

## Task 2: Rewrite catalog data (seed.ts + currency + remove old images)

**Files:**
- Modify: `seed.ts:7-164` (the `categories` const)
- Modify: `src/constants/currency.ts:1`
- Delete: the 21 old non-`gen-` files in `public/images_seed/`

**Interfaces:**
- Consumes: `gen-00NN.jpg` produced by Task 1.
- Produces: a seeded catalog where every `imageUrl` is `/images_seed/gen-00NN.jpg`, prices are USD, and `DEFAULT_CURRENCY === 'USD'`. No later task depends on new symbols.

- [ ] **Step 1: Replace the `categories` const in `seed.ts`**

In `seed.ts`, replace the whole `const categories = [ ... ];` block (currently lines 7-164) with:
```ts
  const categories = [
    {
      name: "In-game currency",
      "products": {
        "create": [
          {
            label: "Roblox 4,500 Robux",
            description: "Robux is the universal in-game currency in Roblox. Spend it on avatar items, accessories, exclusive gear and in-experience purchases across millions of user-created worlds. Delivered as a digital top-up code that works on any account.",
            price: "49.99",
            imageUrl: '/images_seed/gen-0001.jpg',
          },
          {
            label: "Genshin Impact 3,280 Genesis Crystals",
            description: "Genesis Crystals are the premium currency in Genshin Impact. Convert them into Primogems for wishes, or use them to top up the Blessing of the Welkin Moon and the Battle Pass. Works on PC, mobile and PlayStation accounts.",
            price: "49.99",
            imageUrl: '/images_seed/gen-0002.jpg',
          },
        ]
      }
    },
    {
      name: "Gift cards",
      "products": {
        "create": [
          {
            label: "PlayStation Store Gift Card 50 USD",
            description: "Add 50 USD to your PlayStation Network wallet to buy full games, add-ons, season passes and PlayStation Plus subscriptions. Redeemable on PS5 and PS4 consoles as well as the web store.",
            price: "50.00",
            imageUrl: '/images_seed/gen-0003.jpg',
          },
          {
            label: "Xbox Gift Card 25 USD",
            description: "Load 25 USD onto your Microsoft account and spend it on Xbox games, apps, movies and add-ons. Works across Xbox Series X|S, Xbox One and the Microsoft Store on Windows.",
            price: "25.00",
            imageUrl: '/images_seed/gen-0004.jpg',
          },
          {
            label: "Steam Wallet Gift Card 20 USD",
            description: "Top up your Steam Wallet with 20 USD and buy games, DLC, soundtracks and in-game items from the world's largest PC gaming store. The balance never expires.",
            price: "20.00",
            imageUrl: '/images_seed/gen-0005.jpg',
          },
          {
            label: "Nintendo eShop Gift Card 35 USD",
            description: "Redeem 35 USD in the Nintendo eShop to purchase games, DLC and downloadable content for Nintendo Switch. A quick, card-free way to pay for your next adventure.",
            price: "35.00",
            imageUrl: '/images_seed/gen-0006.jpg',
          },
          {
            label: "Google Play Gift Card 25 USD",
            description: "Use 25 USD on Google Play for apps, games, in-app items, books and movies. Redeem it on any Android device linked to your Google account.",
            price: "25.00",
            imageUrl: '/images_seed/gen-0007.jpg',
          },
          {
            label: "Amazon.com Gift Card 50 USD",
            description: "A 50 USD Amazon.com gift card that never expires and can be spent on millions of physical and digital items, including Kindle books, apps and games.",
            price: "50.00",
            imageUrl: '/images_seed/gen-0008.jpg',
          },
          {
            label: "Apple App Store & iTunes Gift Card 15 USD",
            description: "Add 15 USD to your Apple Account and spend it on apps, games, music, movies, iCloud+ storage and Apple subscriptions across iPhone, iPad and Mac.",
            price: "15.00",
            imageUrl: '/images_seed/gen-0009.jpg',
          },
          {
            label: "Netflix Gift Card 30 USD",
            description: "Apply 30 USD of Netflix credit to any plan and stream award-winning series, films and games. The credit is drawn down each month with no card required.",
            price: "30.00",
            imageUrl: '/images_seed/gen-0010.jpg',
          },
          {
            label: "Spotify Gift Card 30 USD",
            description: "Enjoy Spotify Premium with 30 USD of credit: ad-free listening, offline downloads and unlimited skips across millions of songs and podcasts.",
            price: "30.00",
            imageUrl: '/images_seed/gen-0011.jpg',
          },
          {
            label: "EA App Gift Card 25 USD",
            description: "Spend 25 USD in the EA App on full games, expansions, points packs and EA Play memberships for PC. Delivered instantly as a digital code.",
            price: "25.00",
            imageUrl: '/images_seed/gen-0012.jpg',
          },
          {
            label: "Discord Nitro 1-Year Gift Card",
            description: "One full year of Discord Nitro: HD video, larger uploads, custom emoji everywhere, animated avatars and two Server Boosts. A perfect gift for any community.",
            price: "99.99",
            imageUrl: '/images_seed/gen-0013.jpg',
          },
          {
            label: "Battle.net Gift Card 50 USD",
            description: "Add 50 USD to your Battle.net balance and buy games, expansions and in-game content across Blizzard titles such as Diablo, Overwatch and World of Warcraft.",
            price: "50.00",
            imageUrl: '/images_seed/gen-0014.jpg',
          },
        ]
      }
    },
    {
      name: "Subscriptions",
      "products": {
        "create": [
          {
            label: "ChatGPT Plus - 1 Month",
            description: "One month of ChatGPT Plus with priority access during peak times, faster responses and the latest advanced models. Billed as a single prepaid month with no auto-renewal.",
            price: "20.00",
            imageUrl: '/images_seed/gen-0015.jpg',
          },
          {
            label: "NordVPN - 1 Year",
            description: "Twelve months of NordVPN: encrypted traffic across thousands of servers worldwide, built-in threat protection and support for up to ten devices at once.",
            price: "59.88",
            imageUrl: '/images_seed/gen-0016.jpg',
          },
          {
            label: "EA Play - 3 Months",
            description: "Three months of EA Play: a library of top EA titles, member-only rewards and early trials of new releases on PC and console.",
            price: "14.99",
            imageUrl: '/images_seed/gen-0017.jpg',
          },
          {
            label: "Audible Premium Plus - 3 Months",
            description: "Three months of Audible Premium Plus, including one credit per month for any audiobook plus unlimited access to a rotating catalog of listens.",
            price: "44.85",
            imageUrl: '/images_seed/gen-0018.jpg',
          },
          {
            label: "Xbox Game Pass Ultimate - 1 Month",
            description: "One month of Xbox Game Pass Ultimate: hundreds of high-quality games on console, PC and cloud, plus online multiplayer and an EA Play membership.",
            price: "16.99",
            imageUrl: '/images_seed/gen-0019.jpg',
          },
        ]
      }
    },
    {
      name: "Software",
      "products": {
        "create": [
          {
            label: "Norton 360 Deluxe - 1 Year, 5 Devices",
            description: "A one-year Norton 360 Deluxe license for up to five devices, with real-time malware protection, a secure VPN, parental controls and 50 GB of cloud backup.",
            price: "49.99",
            imageUrl: '/images_seed/gen-0020.jpg',
          },
          {
            label: "Microsoft Office Home & Business 2021",
            description: "A lifetime license for Microsoft Office Home & Business 2021, including Word, Excel, PowerPoint and Outlook for one Windows PC or Mac. One-time purchase, no subscription.",
            price: "249.99",
            imageUrl: '/images_seed/gen-0021.jpg',
          },
        ]
      }
    },

  ];
```

- [ ] **Step 2: Switch the default currency to USD**

In `src/constants/currency.ts`, change:
```ts
export const DEFAULT_CURRENCY = 'RUB';
```
to:
```ts
export const DEFAULT_CURRENCY = 'USD';
```

- [ ] **Step 3: Typecheck**

Run: `npm run typecheck`
Expected: exits 0, no output (clean `tsc --noEmit`).

- [ ] **Step 4: Confirm seed references only the new images**

Run:
```bash
grep -n "images_seed" seed.ts | grep -v "gen-00" || echo "OK: only gen-00NN refs"
grep -c "/images_seed/gen-" seed.ts
```
Expected: first line prints `OK: only gen-00NN refs`; second prints `21`.

- [ ] **Step 5: Remove the 21 old images**

Run (removes every file in the folder that is not a `gen-*.jpg`):
```bash
cd public/images_seed && for f in *; do case "$f" in gen-*.jpg) ;; *) git rm -- "$f";; esac; done && cd ../..
ls public/images_seed
```
Expected: `git rm` removes the 21 hashed files; the final `ls` lists only `gen-0001.jpg` .. `gen-0021.jpg`.

- [ ] **Step 6: Commit**

```bash
git add seed.ts src/constants/currency.ts public/images_seed
git commit -m "Regenerate catalog: new English USD entries, drop old seed images"
```

---

## Task 3: Verification and production runbook

**Files:**
- Create: `docs/regenerate-catalog-runbook.md`

**Interfaces:**
- Consumes: the committed changes from Tasks 1-2.
- Produces: a runbook the user follows to apply the new catalog to Neon prod.

- [ ] **Step 1: Full local verification**

Run:
```bash
npm run typecheck
ls public/images_seed | sort
magick identify -format "%f %wx%h\n" public/images_seed/gen-*.jpg | wc -l
```
Expected: typecheck clean; `ls` shows exactly the 21 `gen-00NN.jpg`; identify count is `21`.

- [ ] **Step 2: Optional local preview against the dev stack**

Only if a visual check is wanted before prod. With the dev stack up (`docker compose -f docker-compose.dev.yml up -d`), clear and reseed the LOCAL Postgres, then open http://localhost:3000:
```bash
docker compose -f docker-compose.dev.yml exec postgres-digital-products-shop \
  psql -U "$DB_USER" -d "$DB_NAME" -c \
  'DELETE FROM "CartProduct"; DELETE FROM "_Category_products"; DELETE FROM "Product"; DELETE FROM "Category";'
docker compose -f docker-compose.dev.yml restart keystone-digital-products-shop
```
Expected: Keystone re-seeds on restart (dev compose sets `SEED_ON_STARTUP=true`); the storefront shows 21 new products with USD prices and the new images. (Container/service names may differ - check `docker compose -f docker-compose.dev.yml ps`.)

- [ ] **Step 3: Write the production runbook**

Create `docs/regenerate-catalog-runbook.md`:
```markdown
# Catalog reseed runbook (production: Neon + Cloud Run + Vercel)

The seed's `Product.count() > 0` guard blocks re-seeding over existing data, so
production must be cleared first, then re-seeded.

## 1. Ship the code
Merge/push this branch. Vercel redeploys and starts serving
`/images_seed/gen-00NN.jpg` statically; the storefront picks up
`DEFAULT_CURRENCY=USD`.

## 2. Clear the existing catalog in Neon
Use the DIRECT Neon connection string (not the pooled one):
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
```

- [ ] **Step 4: Commit**

```bash
git add docs/regenerate-catalog-runbook.md
git commit -m "Add production catalog reseed runbook"
```

---

## Self-Review

**Spec coverage:**
- New English/international/USD catalog, same 4/21 structure, kept productIds -> Task 2 Step 1. ✓
- USD currency switch -> Task 2 Step 2. ✓
- ImageMagick approach-A remix (recolor + category tint + caption) -> Task 1. ✓
- Thematic source->product mapping -> Task 1 `PRODUCTS` array. ✓
- Old image cleanup -> Task 2 Step 5. ✓
- Verification (typecheck, identify, optional local preview) -> Task 1 Step 4, Task 3 Steps 1-2. ✓
- Production wipe+reseed+revalidate runbook -> Task 3 Step 3. ✓

**Placeholder scan:** No TBD/TODO; every code and command step is concrete. `<site>`, `$NEON_DIRECT_URL`, `$REVALIDATE_SECRET`, `$DB_USER`, `$DB_NAME` are deliberate operator-supplied values in the runbook, not code placeholders.

**Type consistency:** `PRODUCTS[].out` (`gen-00NN.jpg`) matches every `imageUrl` in `seed.ts` (`/images_seed/gen-00NN.jpg`), all 21 (`gen-0001`..`gen-0021`). Category order and counts (2/12/5/2) match the spec. `DEFAULT_CURRENCY = 'USD'` matches the `currencies` array `name: "USD"` used by `productCurrency` lookup.

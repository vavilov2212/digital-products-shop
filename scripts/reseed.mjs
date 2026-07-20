// Catalog reset helper: safely wipes the catalog tables so the seed guard
// (`Product.count() > 0`) no longer blocks re-seeding, then prints the reseed
// step. Re-seeding itself runs through Keystone's onConnect -> seedDemoData
// (see keystone.ts / seed.ts) so seed.ts stays the single source of the
// catalog data; this script deliberately does NOT duplicate those inserts.
//
// Usage:
//   node scripts/reseed.mjs                 # DRY RUN: show current row counts
//   node scripts/reseed.mjs --yes           # actually wipe (uses DATABASE_URL / .env.local)
//   node scripts/reseed.mjs --url="postgres://..." --yes   # target an explicit DB (e.g. Neon direct URL)
//
// Deletes CartProduct, Product, Category (in FK-safe order; the implicit
// Category<->Product join table cascades). Currency, Cart and Order rows are
// left untouched, exactly like the runbook's manual SQL.
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { existsSync } from 'node:fs';
import dotenv from 'dotenv';
import prismaPkg from '@prisma/client';

const { PrismaClient } = prismaPkg;
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function parseArgs(argv) {
  const args = { yes: false, url: undefined };
  for (const a of argv) {
    if (a === '--yes' || a === '-y') args.yes = true;
    else if (a === '--help' || a === '-h') args.help = true;
    else if (a.startsWith('--url=')) args.url = a.slice('--url='.length);
    else if (!a.startsWith('-') && !args.url) args.url = a; // positional URL
  }
  return args;
}

function resolveUrl(explicit) {
  if (explicit) return explicit;
  // Mirror keystone.ts: load .env.local in dev, then prefer DATABASE_URL,
  // falling back to the discrete DB_* vars used by docker-compose.
  const envLocal = path.join(root, '.env.local');
  if (existsSync(envLocal)) dotenv.config({ path: envLocal });
  else dotenv.config();
  const { DATABASE_URL, DB_USER, DB_PASSWORD, DB_HOST, DB_PORT, DB_NAME } = process.env;
  if (DATABASE_URL) return DATABASE_URL;
  if (DB_USER && DB_HOST && DB_NAME) {
    return `postgresql://${DB_USER}:${DB_PASSWORD}@${DB_HOST}:${DB_PORT}/${DB_NAME}`;
  }
  return undefined;
}

const HELP = `Catalog reset helper

  node scripts/reseed.mjs [--url=<postgres-url>] [--yes]

  (no flags)   dry run - print current catalog row counts, delete nothing
  --yes, -y    perform the wipe
  --url=...    target DB (else DATABASE_URL, else DB_* from .env.local)

After a successful wipe, reseed by restarting Keystone (it runs seedDemoData
on connect when SEED_ON_STARTUP=true):
  local docker:  docker compose -f docker-compose.dev.yml restart keystone-server
  Cloud Run:     gcloud run services update keystone-admin --region us-central1 \\
                   --update-env-vars SEED_ON_STARTUP=true
                 # cold-start the service, verify 21 products / 4 categories, then:
                 gcloud run services update keystone-admin --region us-central1 \\
                   --remove-env-vars SEED_ON_STARTUP
`;

async function main() {
  const args = parseArgs(process.argv.slice(2));
  if (args.help) {
    console.log(HELP);
    return;
  }

  const url = resolveUrl(args.url);
  if (!url) {
    console.error('No database URL. Pass --url=..., set DATABASE_URL, or provide DB_* in .env.local.');
    process.exitCode = 1;
    return;
  }

  const prisma = new PrismaClient({ datasources: { postgresql: { url } } });
  try {
    const [products, categories, cartProducts] = await Promise.all([
      prisma.product.count(),
      prisma.category.count(),
      prisma.cartProduct.count(),
    ]);
    console.log(`Current catalog: ${products} products, ${categories} categories, ${cartProducts} cart products.`);

    if (!args.yes) {
      console.log('\nDRY RUN - nothing deleted. Re-run with --yes to wipe:');
      console.log('  DELETE CartProduct, Product, Category (Currency/Cart/Order kept).');
      console.log('\nAfter wiping, reseed with one of:');
      console.log('  docker compose -f docker-compose.dev.yml restart keystone-server   # local');
      console.log('  gcloud run services update keystone-admin --region us-central1 --update-env-vars SEED_ON_STARTUP=true   # Cloud Run');
      return;
    }

    // FK-safe order: CartProduct references Product; deleting Product/Category
    // cascades the implicit _Category_products join table (ON DELETE CASCADE).
    const [delCart, delProducts, delCategories] = await prisma.$transaction([
      prisma.cartProduct.deleteMany({}),
      prisma.product.deleteMany({}),
      prisma.category.deleteMany({}),
    ]);
    console.log(`Wiped: ${delProducts.count} products, ${delCategories.count} categories, ${delCart.count} cart products.`);
    console.log('Currency, Cart and Order rows were left untouched.');
    console.log('\nNow reseed (Keystone runs seedDemoData on connect):');
    console.log('  local docker:  docker compose -f docker-compose.dev.yml restart keystone-server');
    console.log('  Cloud Run:     set SEED_ON_STARTUP=true, cold-start, verify 21/4, then remove the flag.');
    console.log('  then refresh the storefront: POST /api/revalidate?secret=...');
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});

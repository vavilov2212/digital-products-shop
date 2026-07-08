/**
 * Smoke test for the storefront. Requires the dev stack to be running
 * (docker compose -f docker-compose.dev.yml up -d) with a seeded DB,
 * and a chromium for playwright-core:
 *   npx playwright-core install chromium-headless-shell
 *
 * Run: npm run test:smoke [-- --base-url=http://localhost:3000]
 */
import { chromium } from 'playwright-core';

const BASE_URL =
  process.argv.find((a) => a.startsWith('--base-url='))?.split('=')[1] ??
  'http://localhost:3000';

let failures = 0;

function check(name, ok, detail = '') {
  const mark = ok ? 'PASS' : 'FAIL';
  console.log(`  [${mark}] ${name}${detail ? ` — ${detail}` : ''}`);
  if (!ok) failures += 1;
}

// 1. Raw SSR HTML: products must be in the server response BEFORE hydration
// (guards against the "Товаров не найдено" flash regression).
console.log('SSR HTML of /');
const res = await fetch(`${BASE_URL}/`);
const html = await res.text();
check('responds 200', res.status === 200, `status ${res.status}`);
check('server HTML contains product cards', html.includes('product-card'));
check(
  'server HTML does not show the empty-state text for the index page',
  !/Товаров не найдено|No products found/.test(html.replace(/<script[\s\S]*?<\/script>/g, ''))
);

// 2. Browser checks
console.log('Browser');
const browser = await chromium.launch();
const page = await browser.newPage();
const pageErrors = [];
page.on('pageerror', (e) => pageErrors.push(e.message));

await page.goto(`${BASE_URL}/`, { waitUntil: 'networkidle', timeout: 120_000 });
const indexCards = await page.locator('.product-card').count();
check('index renders >=1 product card', indexCards >= 1, `${indexCards} cards`);

const navCategories = await page.locator('header a[href*="/category/"]').count();
check('header nav has >=1 category link', navCategories >= 1, `${navCategories} links`);

// Category page via the first nav link
const catHref = await page.locator('header a[href*="/category/"]').first().getAttribute('href');
await page.goto(`${BASE_URL}${catHref}`, { waitUntil: 'networkidle', timeout: 60_000 });
const catCards = await page.locator('.product-card').count();
check(`category page ${catHref} renders >=1 product card`, catCards >= 1, `${catCards} cards`);

// Product page via the first card link
await page.goto(`${BASE_URL}/`, { waitUntil: 'networkidle', timeout: 60_000 });
const productHref = await page.locator('a.product-link').first().getAttribute('href');
await page.goto(`${BASE_URL}${productHref}`, { waitUntil: 'networkidle', timeout: 60_000 });
const buyButton = await page.locator('button[type="submit"]').count();
check(`product page ${productHref} renders the buy form`, buyButton >= 1);

check('no page errors in the browser', pageErrors.length === 0, pageErrors.join('; '));

await browser.close();

if (failures > 0) {
  console.error(`\n${failures} smoke check(s) failed`);
  process.exit(1);
}
console.log('\nAll smoke checks passed');

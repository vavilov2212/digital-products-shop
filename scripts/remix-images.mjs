// Regenerate 21 product images by remixing the existing public/images_seed art.
// The source photos are blurred and duotoned into each category's palette so
// the original brand logos and text are no longer legible; the new product
// title and a category chip carry the identity. Requires ImageMagick 7 (the
// `magick` binary) on PATH, or set MAGICK=<full path>.
//
// The original source images are deleted from the repo once regenerated. To
// re-run this script, first restore them from git history (they lived under
// public/images_seed/ before they were removed):
//   git checkout 7b03d3f -- public/images_seed/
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

// One category key per product; each maps to a duotone palette (dark shadow
// tone, light highlight tone) and the chip label drawn top-left.
const CURRENCY = 'currency';
const GIFT = 'gift';
const SUBS = 'subs';
const SOFT = 'soft';

// Per category: light (top of the background gradient), mid (bottom of the
// gradient, the accent), dark (the title band + duotone shadow tone).
const PALETTE = {
  [CURRENCY]: { light: '#c4b5fd', mid: '#7c3aed', dark: '#3b0764', name: 'IN-GAME CURRENCY' },
  [GIFT]:     { light: '#5eead4', mid: '#0d9488', dark: '#053f3a', name: 'GIFT CARDS' },
  [SUBS]:     { light: '#fdba74', mid: '#ea580c', dark: '#5a1e05', name: 'SUBSCRIPTIONS' },
  [SOFT]:     { light: '#93c5fd', mid: '#2563eb', dark: '#0c1e46', name: 'SOFTWARE' },
};

const PRODUCTS = [
  { out: 'gen-0001.jpg', src: '427d569e09022c41e7316ea3986e785b-cm1mjkp6n0000w4ywcuot1jc2.jpg', label: 'Roblox 4,500 Robux', cat: CURRENCY, flop: false },
  { out: 'gen-0002.jpg', src: '9de8c92b48c6434f52affb83773d9d9c-cm1mjzan6000bw4yw4c4fba1l.jpg', label: 'Genshin Impact 3,280 Genesis Crystals', cat: CURRENCY, flop: true },
  { out: 'gen-0003.jpg', src: '664187e4998fad12be0a9298f79d2058-cm1mjm5tf0001w4ywb9oc0d76.jpg', label: 'PlayStation Store Gift Card 50 USD', cat: GIFT, flop: false },
  { out: 'gen-0004.jpg', src: 'e69f9a26f91bf67c247a78f32daa0f93-cm1mjs2ld0002w4ywfks86wmt.jpg', label: 'Xbox Gift Card 25 USD', cat: GIFT, flop: true },
  { out: 'gen-0005.jpg', src: 'c1b2195c09c3346b0be0c0ad55931fe7-cm1mjt3fc0003w4yw6wbqf29f.png', label: 'Steam Wallet Gift Card 20 USD', cat: GIFT, flop: false },
  { out: 'gen-0006.jpg', src: '01c8610600017e360b59c1bf2d594a18-cm1mju45i0004w4yw0o7uhxy2.jpg', label: 'Nintendo eShop Gift Card 35 USD', cat: GIFT, flop: true },
  { out: 'gen-0007.jpg', src: '36a4f2749a484605f4f1fdfc241cef65-cm1mjvm150006w4yw7zpjblij.png', label: 'Google Play Gift Card 25 USD', cat: GIFT, flop: false },
  { out: 'gen-0008.jpg', src: '664187e4998fad12be0a9298f79d2058-(1)-cm1mjw8pn0007w4ywdqpw75vp.jpg', label: 'Amazon.com Gift Card 50 USD', cat: GIFT, flop: true },
  { out: 'gen-0009.jpg', src: '01c8610600017e360b59c1bf2d594a18-(1)-cm1mjxf3p0008w4yw3a0b11ok.jpg', label: 'Apple App Store & iTunes Gift Card 15 USD', cat: GIFT, flop: false },
  { out: 'gen-0010.jpg', src: '01c8610600017e360b59c1bf2d594a18-(2)-cm1mjy0cd0009w4yw55ggcrfq.jpg', label: 'Netflix Gift Card 30 USD', cat: GIFT, flop: true },
  { out: 'gen-0011.jpg', src: 'aeeb706f39ff5ac2685a1f344922bdcf-cm1mk72so000kw4ywave0bqoq.png', label: 'Spotify Gift Card 30 USD', cat: GIFT, flop: false },
  { out: 'gen-0012.jpg', src: '1d128604b3108fe17daeea2b05da36b9-cm1mk6ddn000jw4ywd5d06j3v.jpg', label: 'EA App Gift Card 25 USD', cat: GIFT, flop: true },
  { out: 'gen-0013.jpg', src: '0f6d33405d09ff977b75e3895ca9d53c-cm1mk3mdd000fw4yw1866cg6p.jpg', label: 'Discord Nitro 1-Year Gift Card', cat: GIFT, flop: false },
  { out: 'gen-0014.jpg', src: '4cbfe07d5a621921083df7869d85c273-cm1mk2vsp000ew4yw44gy37ud.png', label: 'Battle.net Gift Card 50 USD', cat: GIFT, flop: true },
  { out: 'gen-0015.jpg', src: 'f4256341536c871c9ec61caa0fc11760-cm1mk24h6000dw4yw5bgydgmz.png', label: 'ChatGPT Plus - 1 Month', cat: SUBS, flop: false },
  { out: 'gen-0016.jpg', src: '4c8c046ea7b4dcff712dc11895288844-cm1mk5pzo000iw4yw1dnk4xdw.png', label: 'NordVPN - 1 Year', cat: SUBS, flop: true },
  { out: 'gen-0017.jpg', src: 'd06e971d24156f4b1a4b93258678efb1-cm1mjyosv000aw4yw6uzdekhd.jpg', label: 'EA Play - 3 Months', cat: SUBS, flop: false },
  { out: 'gen-0018.jpg', src: '5c13fbf3eee5275c60a392b6c2452d23-cm1mk0z69000cw4yw57qrevdc.jpg', label: 'Audible Premium Plus - 3 Months', cat: SUBS, flop: true },
  { out: 'gen-0019.jpg', src: '8e34e91a4c7d4082978e16c2b9c3a990-cm1mjuue20005w4ywge72cv5i.png', label: 'Xbox Game Pass Ultimate - 1 Month', cat: SUBS, flop: false },
  { out: 'gen-0020.jpg', src: 'e9de25daad21c394a9bcec4f321bfaf3-cm1mk51r1000hw4yw5qf2gzzh.jpg', label: 'Norton 360 Deluxe - 1 Year, 5 Devices', cat: SOFT, flop: false },
  { out: 'gen-0021.jpg', src: '83f3cc7fe887675bc956d979c86ccda6-cm1mk4frz000gw4yw5itrcokf.jpg', label: 'Microsoft Office Home & Business 2021', cat: SOFT, flop: true },
];

if (PRODUCTS.length !== 21) throw new Error('Expected 21 products, got ' + PRODUCTS.length);

for (const p of PRODUCTS) {
  const srcPath = path.join(dir, p.src);
  const outPath = path.join(dir, p.out);
  if (!existsSync(srcPath)) throw new Error('Missing source image: ' + p.src);
  const pal = PALETTE[p.cat];
  if (!pal) throw new Error('No palette for category: ' + p.cat);
  const args = [
    // Bright, even background gradient in the category colors (light -> accent).
    '-size', '900x900', `gradient:${pal.light}-${pal.mid}`,
    // Source photo as a subtle blurred-duotone texture, blended in soft-light so
    // the original logos/text stay unreadable but add depth. Kept light.
    '(', srcPath,
         '-resize', '1200x1200^', '-gravity', 'center', '-extent', '900x900',
         ...(p.flop ? ['-flop'] : []),
         '-colorspace', 'Gray', '-normalize',
         // Destroy all legibility: shrink to 20px then blow back up + heavy blur,
         // so even large brand logos/text become abstract colour blobs.
         '-scale', '16x16!', '-resize', '900x900!', '-blur', '0x26',
         '+level-colors', `${pal.dark},${pal.light}`,
    ')', '-compose', 'dissolve', '-define', 'compose:args=40', '-composite',
    '-brightness-contrast', '0x5',
    // Solid accent band at the very bottom for a crisp footer edge.
    '-compose', 'over',
    '(', '-size', '900x8', `xc:${pal.mid}`, ')', '-gravity', 'south', '-geometry', '+0+180', '-composite',
    // Translucent dark band behind the title.
    '(', '-size', '900x180', `xc:${pal.dark}cc`, ')', '-gravity', 'south', '-composite',
    // Category chip, top-left, in the dark tone (reads on the light background).
    '-gravity', 'northwest', '-font', FONT, '-pointsize', '30', '-fill', pal.dark,
    '-annotate', '+44+46', pal.name,
    // Product title, large and centered inside the dark footer band.
    '(', '-background', 'none', '-fill', 'white', '-gravity', 'center',
         '-size', '800x140', '-font', FONT, `caption:${p.label}`, ')',
    '-gravity', 'south', '-geometry', '+0+28', '-composite',
    '-flatten',
    '-quality', '90',
    outPath,
  ];
  execFileSync(MAGICK, args, { stdio: 'inherit' });
  console.log('wrote', p.out);
}
console.log(`Done: ${PRODUCTS.length} images`);

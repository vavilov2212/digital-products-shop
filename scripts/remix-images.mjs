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

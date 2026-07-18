import type { Context } from '.keystone/types'
import { DEFAULT_CURRENCY } from './src/constants';

export async function seedDemoData (context: Context) {
  if ((await context.db.Product.count()) > 0) return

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

  const currencies = [
    {
      name: "RUB",
      code: "RUB",
    },
    {
      name: "USD",
      code: "USD",
    }
  ]

  const _currencies = [];
  for (const currency of currencies) {

    console.log('currency', currency);

    const _existsInDb = await context.sudo().db.Currency.findOne({
      where: { code: currency.code }
    });

    console.log('_existsInDb', _existsInDb);

    if (!_existsInDb) {
      /*
       * Read about sudo() function to bypass your access control configuration
       * https://keystonejs.com/docs/context/overview#new-context-creators
       */
      const _currency = await context.sudo().db.Currency.createOne({
        data: {
          name: currency.name,
          code: currency.code
        },
      });
      _currencies.push(_currency)
    } else {
      _currencies.push(_existsInDb)
    }

  }

  console.log('categories', categories);

  const productCurrency = _currencies.find(_cur => _cur.name === DEFAULT_CURRENCY);
  let seedProductIndex = 1;
  let seedCategoryIndex = 1;

  for (const category of categories) {
    const products = {
      create: category.products.create.map((product: any) => ({
        ...product,
        // productId is required and unique in the schema, generate a deterministic id
        productId: `seed-${String(seedProductIndex++).padStart(4, '0')}`,
        ...(productCurrency?.id
          ? { currency: { connect: { id: productCurrency.id } } }
          : {}),
      })),
    };

    /*
     * Create the category and its related products via sudo()
     */
    await context.sudo().db.Category.createOne({
      data: {
        name: category.name,
        // categoryId is required and unique in the schema, generate a deterministic id
        categoryId: `seed-category-${String(seedCategoryIndex++).padStart(4, '0')}`,
        products
      }
    });
  }
}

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
            label: "Fortnite in-game currency",
            description: "V-Bucks can be spent in Battle Royale and Creative mode to buy outfits, gliders, pickaxes, emotes, wraps and the current season's Battle Pass! Gliders and contrails are not available in Save the World mode.",
            price: "1799",
            imageUrl:'/images_seed/427d569e09022c41e7316ea3986e785b-cm1mjkp6n0000w4ywcuot1jc2.jpg',
          },
          {
            label: "PUBG Mobile in-game currency",
            description: "Official PUBG Mobile UC top-up code for Android and iOS. This is a global code, it can be used to top up an account from any country.",
            price: "179",
            imageUrl:'/images_seed/9de8c92b48c6434f52affb83773d9d9c-cm1mjzan6000bw4yw4c4fba1l.jpg',
          },
        ]
      }
    },
    {
      name: "Gift cards",
      "products": {
        "create": [

          {
            label: "PlayStation Store wallet top-up card USD USA",
            description: "The PlayStation Store wallet is used to purchase full versions of games, add-ons and much more. Available to users of PlayStation 3, PlayStation 4, PlayStation 5, PlayStation Portable and PlayStation Vita consoles.",
            price: "1499",
            imageUrl:'/images_seed/664187e4998fad12be0a9298f79d2058-cm1mjm5tf0001w4ywb9oc0d76.jpg',
          },
          {
            label: "Xbox Game Pass Ultimate payment card",
            description: "The Xbox Game Pass Ultimate subscription includes Xbox Live Gold and access to hundreds of high-quality games. Play games with friends on console and PC and get an EA Play membership, all for one low monthly price.",
            price: "2099",
            imageUrl:'/images_seed/e69f9a26f91bf67c247a78f32daa0f93-cm1mjs2ld0002w4ywfks86wmt.jpg',
          },
          {
            label: "Xbox Game Pass Core payment card",
            description: "The Xbox Live Gold subscription has been replaced by Xbox Game Pass Core. Enjoy online multiplayer on console and get access to more than 25 high-quality console games on Xbox Series X|S and Xbox One.",
            price: "8999",
            imageUrl:'/images_seed/c1b2195c09c3346b0be0c0ad55931fe7-cm1mjt3fc0003w4yw6wbqf29f.png',
          },
          {
            label: "Nintendo eShop card EUR",
            description: "You can use a Nintendo eShop card as a fast, cheap and simple alternative to a bank card when buying games and other content in the Nintendo eShop or on the official Nintendo website.",
            price: "2399",
            imageUrl:'/images_seed/01c8610600017e360b59c1bf2d594a18-cm1mju45i0004w4yw0o7uhxy2.jpg',
          },
          {
            label: "Zigmund.Online",
            description: "Zigmund.Online is a service that helps you find the right psychologist, learn to take care of yourself and reach the desired result together. More than 1000 specialists with confirmed qualifications and over 3 years of experience work with the service.",
            price: "2790",
            imageUrl:'/images_seed/36a4f2749a484605f4f1fdfc241cef65-cm1mjvm150006w4yw7zpjblij.png',
          },
          {
            label: "PlayStation Store wallet top-up card Poland",
            description: "Benefits of using a Polish region account: game prices around 200-300 zloty; almost all games are available in Russian (80-90%); the best ping for online play (compared to other regions).",
            price: "1799",
            imageUrl:'/images_seed/664187e4998fad12be0a9298f79d2058-(1)-cm1mjw8pn0007w4ywdqpw75vp.jpg',
          },
          {
            label: "Nintendo eShop card Poland",
            description: "You can use a Nintendo eShop card as a fast, cheap and simple alternative to a bank card when buying games and other content in the Nintendo eShop or on the official Nintendo website.",
            price: "2599",
            imageUrl:'/images_seed/01c8610600017e360b59c1bf2d594a18-(1)-cm1mjxf3p0008w4yw3a0b11ok.jpg',
          },
          {
            label: "Nintendo eShop card USD USA",
            description: "You can use a Nintendo eShop card as a fast, cheap and simple alternative to a bank card when buying games and other content in the Nintendo eShop or on the official Nintendo website.",
            price: "1399",
            imageUrl:'/images_seed/01c8610600017e360b59c1bf2d594a18-(2)-cm1mjy0cd0009w4yw55ggcrfq.jpg',
          },
          {
            label: "iTunes gift card activation consultation",
            description: "Order a consultation on activating an iTunes gift card and get a 1000 RUB account top-up gift card as a gift. The iTunes gift card is for the Russia region and can only be activated on Russian accounts.",
            price: "1890",
            imageUrl:'/images_seed/aeeb706f39ff5ac2685a1f344922bdcf-cm1mk72so000kw4ywave0bqoq.png',
          },
          {
            label: "Welltory subscription gift certificates",
            description: "Welltory is a mobile app that helps you manage your stress and energy to keep your life in balance. In this catalog you can buy a certificate for an annual subscription to the full version of Welltory.",
            price: "3290",
            imageUrl:'/images_seed/1d128604b3108fe17daeea2b05da36b9-cm1mk6ddn000jw4ywd5d06j3v.jpg',
          },
          {
            label: "EA SPORTS FC 24",
            description: "FIFA 24 is a new era of the world's game: 19,000+ fully licensed players, 700+ teams and 30+ leagues await you in the most realistic football simulator for PC.",
            price: "9990",
            imageUrl:'/images_seed/0f6d33405d09ff977b75e3895ca9d53c-cm1mk3mdd000fw4yw1866cg6p.jpg',
          },
          {
            label: "Blizzard 50 EUR gift card activation consultation",
            description: "Order a consultation on activating a Blizzard gift card and get an account top-up gift card (only for the Europe region with EUR account currency) worth 50 euros as a gift.",
            price: "8490",
            imageUrl:'/images_seed/4cbfe07d5a621921083df7869d85c273-cm1mk2vsp000ew4yw44gy37ud.png',
          },
        ]
      }
    },
    {
      name: "Subscriptions",
      "products": {
        "create": [
          {
            label: "AI Academy - ChatGPT 4 and Midjourney",
            description: "AI Academy provides access to the most popular neural networks for residents of Russia. These are ChatGPT 3.5 and 4 (with image recognition), DALL-E and Midjourney, as well as YandexGPT and GigaChat, all in a single interface in Russian.",
            price: "1290",
            imageUrl:'/images_seed/f4256341536c871c9ec61caa0fc11760-cm1mk24h6000dw4yw5bgydgmz.png',
          },
          {
            label: "IMOU Protect",
            description: "Imou Protect is a premium add-on subscription that expands the capabilities of your Imou camera and improves the security of your home. It is a comprehensive service that includes cloud storage with additional benefits.",
            price: "449",
            imageUrl:'/images_seed/4c8c046ea7b4dcff712dc11895288844-cm1mk5pzo000iw4yw1dnk4xdw.png',
          },
          {
            label: "EA Play subscription",
            description: "Don't stop at just buying a game. Get more out of your games with EA Play. Members get more rewards, more exclusive content and unlimited access to more popular games.",
            price: "999",
            imageUrl:'/images_seed/d06e971d24156f4b1a4b93258678efb1-cm1mjyosv000aw4yw6uzdekhd.jpg',
          },
          {
            label: "TOGAS",
            description: "Togas is a Greek family brand of premium-quality home textiles.",
            price: "1000",
            imageUrl:'/images_seed/5c13fbf3eee5275c60a392b6c2452d23-cm1mk0z69000cw4yw57qrevdc.jpg',
          },
          {
            label: "Xbox Game Pass for PC",
            description: "Play more than 100 high-quality Windows 10 PC games with Xbox Game Pass for PC.",
            price: "3599",
            imageUrl:'/images_seed/8e34e91a4c7d4082978e16c2b9c3a990-cm1mjuue20005w4ywge72cv5i.png',
          },
        ]
      }
    },
    {
      name: "Software",
      "products": {
        "create": [
          {
            label: "Parental control",
            description: "The Krokha Parental Control software is a convenient solution designed specifically to control children's interaction with gadgets.",
            price: "1099",
            imageUrl:'/images_seed/e9de25daad21c394a9bcec4f321bfaf3-cm1mk51r1000hw4yw5qf2gzzh.jpg',
          },
          {
            label: "Polaris Office",
            description: "Polaris Office is a solution that lets you open and edit documents of any format.",
            price: "7990",
            imageUrl:'/images_seed/83f3cc7fe887675bc956d979c86ccda6-cm1mk4frz000gw4yw5itrcokf.jpg',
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
      query: 'name code',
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

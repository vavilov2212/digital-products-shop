import type { Context } from '.keystone/types'
const Upload = require('graphql-upload/Upload.js');
import fs from 'node:fs';
import { DEFAULT_CURRENCY } from './src/constants';

export async function seedDemoData (context: Context) {
  if ((await context.db.Product.count()) > 0) return
  const mime = await import('mime');

  const categories = [
    {
      name: "Игровая валюта",
      "products": {
        "create": [
          {
            label: "Игровая валюта Fortnite",
            description: "V-bucks можно потратить в «Королевской битве» и творческом режиме, чтобы купить экипировки, дельтапланы, кирки, эмоции, обёртки и боевой пропуск текущего сезона! Дельтапланы и воздушные следы недоступны в режиме «Сражение с Бурей».",
            price: "1799",
            image: {
              filename: '427d569e09022c41e7316ea3986e785b-cm1mjkp6n0000w4ywcuot1jc2.jpg',
            }
          },
          {
            label: "Игровая валюта PUBG Mobile",
            description: "Официальный код пополнения PUBG Mobile UC для платформ: Android и iOS. Это глобальный код, им можно пополнять аккаунт из любой страны.",
            price: "179",
            image: {
              filename: '9de8c92b48c6434f52affb83773d9d9c-cm1mjzan6000bw4yw4c4fba1l.jpg',
            }
          },
        ]
      }
    },
    {
      name: "Карты",
      "products": {
        "create": [

          {
            label: "Playstation Store пополнение бумажника Карта оплаты USD USA",
            description: "Бумажник в Play Station Store используется для приобретения полных версий игр, дополнений и многого другого. Доступен для пользователей консолей PlayStation 3, PlayStation 4, PlayStation 5, PlayStation Portable и PlayStation Vita.",
            price: "1499",
            image: {
              filename: '664187e4998fad12be0a9298f79d2058-cm1mjm5tf0001w4ywb9oc0d76.jpg',
            }
          },
          {
            label: "Карта оплаты Xbox Game Pass Ultimate",
            description: "Подписка Xbox Game Pass Ultimate включает в себя Золотой статус Xbox Live Gold и доступ к сотням высококачественных игр. Играйте в игры с друзьями на консоли и ПК и получите членство в EA Play — и все это по одной низкой ежемесячной цене.",
            price: "2099",
            image: {
              filename: 'e69f9a26f91bf67c247a78f32daa0f93-cm1mjs2ld0002w4ywfks86wmt.jpg',
            }
          },
          {
            label: "Карта оплаты Xbox Game Pass Core",
            description: "Подписка Xbox Live Gold изменена на Xbox Game Pass Core. Наслаждайтесь многопользовательскими играми по сети на консоли, а также получите доступ к более чем 25 высококачественным играм для консоли на Xbox Series X|S и Xbox One.",
            price: "8999",
            image: {
              filename: 'c1b2195c09c3346b0be0c0ad55931fe7-cm1mjt3fc0003w4yw6wbqf29f.png',
            }
          },
          {
            label: "Карта оплаты Nintendo eShop EUR",
            description: "Вы можете использовать карту Nintendo eShop в качестве быстрой, дешевой и простой альтернативы банковской карте при покупке игр и другого контента в магазине Nintendo eShop или на официальном сайте Nintendo.",
            price: "2399",
            image: {
              filename: '01c8610600017e360b59c1bf2d594a18-cm1mju45i0004w4yw0o7uhxy2.jpg',
            }
          },
          {
            label: "Zigmund.Online",
            description: "Zigmund.Online - сервис, который помогает найти подходящего психолога, научиться заботиться о себе и вместе дойти до желаемого результата. С сервисом работает более 1000 специалистов, с подтвержденной квалификацией и опытом более 3 лет.",
            price: "2790",
            image: {
              filename: '36a4f2749a484605f4f1fdfc241cef65-cm1mjvm150006w4yw7zpjblij.png',
            }
          },
          {
            label: "Playstation Store пополнение бумажника Карта оплаты Poland",
            description: "Преимущества использования учетной записи польского региона: цены на игры в районе 200-300 злотых; почти все игры доступны на русском языке (80-90%); лучший пинг при игре по интернету (по сравнению с другими регионами).",
            price: "1799",
            image: {
              filename: '664187e4998fad12be0a9298f79d2058-(1)-cm1mjw8pn0007w4ywdqpw75vp.jpg',
            }
          },
          {
            label: "Карта оплаты Nintendo eShop Poland",
            description: "Вы можете использовать карту Nintendo eShop в качестве быстрой, дешевой и простой альтернативы банковской карте при покупке игр и другого контента в магазине Nintendo eShop или на официальном сайте Nintendo.",
            price: "2599",
            image: {
              filename: '01c8610600017e360b59c1bf2d594a18-(1)-cm1mjxf3p0008w4yw3a0b11ok.jpg',
            }
          },
          {
            label: "Карта оплаты Nintendo eShop USD USA",
            description: "Вы можете использовать карту Nintendo eShop в качестве быстрой, дешевой и простой альтернативы банковской карте при покупке игр и другого контента в магазине Nintendo eShop или на официальном сайте Nintendo.",
            price: "1399",
            image: {
              filename: '01c8610600017e360b59c1bf2d594a18-(2)-cm1mjy0cd0009w4yw55ggcrfq.jpg',
            }
          },
          {
            label: "Консультация по активации подарочной карты iTunes",
            description: "Закажи консультацию по активации подарочной карты iTunes и получи подарочную карту на пополнение аккаунта на 1000 рублей в подарок. Подарочная карта iTunes для региона РФ, можно активировать только на РФ аккаунты.",
            price: "1890",
            image: {
              filename: 'aeeb706f39ff5ac2685a1f344922bdcf-cm1mk72so000kw4ywave0bqoq.png',
            }
          },
          {
            label: "Подарочные сертификаты на подписку в Welltory",
            description: "Welltory — мобильное приложение, которое помогает вам управлять своим стрессом и энергией, чтобы сохранять баланс в жизни. В этом каталоге вы можете купить сертификат на годовую подписку на полную версию Welltory.",
            price: "3290",
            image: {
              filename: '1d128604b3108fe17daeea2b05da36b9-cm1mk6ddn000jw4ywd5d06j3v.jpg',
            }
          },
          {
            label: "EA SPORTS FC 24",
            description: "FIFA 24 — это новая эра всемирной игры: 19 000+ полностью лицензированных игроков, 700+ команд и 30+ лиг ждут вас в самом реалистичном симуляторе футбола для ПК.",
            price: "9990",
            image: {
              filename: '0f6d33405d09ff977b75e3895ca9d53c-cm1mk3mdd000fw4yw1866cg6p.jpg',
            }
          },
          {
            label: "Консультация по активации подарочной карты Blizzard 50 EUR",
            description: "Закажи консультацию по активации подарочной карты Blizzard и получи подарочную карту на пополнение аккаунта (только для Региона: Европа с валютой аккаунта EUR) на 50 Евро в подарок.",
            price: "8490",
            image: {
              filename: '4cbfe07d5a621921083df7869d85c273-cm1mk2vsp000ew4yw44gy37ud.png',
            }
          },
        ]
      }
    },
    {
      name: "Подписка",
      "products": {
        "create": [
          {
            label: "AI Academy - ChatGPT 4 и Midjourney",
            description: "AI Academy предоставляет доступы к самым популярным нейросетям гражданам РФ. Это ChatGPT 3.5 и 4(с распознаванием картинок), DALL'E и Midjourney, а также YandexGPT и GigaChat, и все это в одном интерфейсе на русском языке.",
            price: "1290",
            image: {
              filename: 'f4256341536c871c9ec61caa0fc11760-cm1mk24h6000dw4yw5bgydgmz.png',
            }
          },
          {
            label: "IMOU Protect",
            description: "Imou Protect — это дополнительная подписка премиум-класса, которая расширяет возможности камеры Imou и повышает безопасность вашего дома. Это комплексный сервис, включающий облачное хранилище с дополнительными преимуществами.",
            price: "449",
            image: {
              filename: '4c8c046ea7b4dcff712dc11895288844-cm1mk5pzo000iw4yw1dnk4xdw.png',
            }
          },
          {
            label: "Подписка EA Play",
            description: "Не останавливайтесь на том, чтобы просто приобрести игру. Используйте больше игровых возможностей с помощью EA Play. Участники получают больше наград, больше эксклюзивного контента и неограниченный доступ к большему количеству популярных игр.",
            price: "999",
            image: {
              filename: 'd06e971d24156f4b1a4b93258678efb1-cm1mjyosv000aw4yw6uzdekhd.jpg',
            }
          },
          {
            label: "TOGAS",
            description: "Togas – греческий семейный бренд домашнего текстиля премиального качества.",
            price: "1000",
            image: {
              filename: '5c13fbf3eee5275c60a392b6c2452d23-cm1mk0z69000cw4yw57qrevdc.jpg',
              // upload: `${process.env.KEYSTONE_URL}/images_seed/5c13fbf3eee5275c60a392b6c2452d23-cm1mk0z69000cw4yw57qrevdc.jpg`
            }
          },
          {
            label: "Xbox Game Pass для PC",
            description: "Играйте в более чем 100 высококачественных игр для ПК под управлением Windows 10 с Xbox Game Pass для PC.",
            price: "3599",
            image: {
              filename: '8e34e91a4c7d4082978e16c2b9c3a990-cm1mjuue20005w4ywge72cv5i.png',
            }
          },
        ]
      }
    },
    {
      name: "Софт",
      "products": {
        "create": [
          {
            label: "Parental control",
            description: "Программное обеспечение «Родительский контроль Кроха» – это удобное решение, специально создано для контроля взаимодействия детей с гаджетами.",
            price: "1099",
            image: {
              filename: 'e9de25daad21c394a9bcec4f321bfaf3-cm1mk51r1000hw4yw5qf2gzzh.jpg',
            }
          },
          {
            label: "Polaris Office",
            description: "Polaris Office — решение, с помощью которого можно открывать и редактировать документы любых форматов.",
            price: "7990",
            image: {
              filename: '83f3cc7fe887675bc956d979c86ccda6-cm1mk4frz000gw4yw5itrcokf.jpg',
            }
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
  }

  for (const category of categories) {
    const products = category.products.create.reduce((acc, product) => {
      const filename = product.image.filename;
      const file = `./public/images_seed/${filename}`;
      const mimetype = mime.default.getType(file);
      const createReadStream = () => fs.createReadStream(file);
      const encoding = 'utf-8'
      const imageUpload = { createReadStream, filename, mimetype, encoding }
      const upload = new Upload();
      upload.resolve(imageUpload);
      product.image = {
        upload
      };

      const productCurrency = _currencies.find(_cur => _cur.name === DEFAULT_CURRENCY);
      if (productCurrency?.id) {
        product.currency = {
          connect: {
            id: productCurrency.id
          }
        }
      }

      acc.create.push(product)
      return acc;
    }, {create: []} as any);

    /*
     * Read about sudo() function to bypass your access control configuration
     * https://keystonejs.com/docs/context/overview#new-context-creators
     */
    await context.sudo().db.Category.createOne({
      data: {
        name: category.name,
        products
      }
    });
  }
}

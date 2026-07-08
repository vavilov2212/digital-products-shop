export default {
  common: {
    fullNamePlaceholder: "Введите ваше ФИО",
    emailPlaceholder: "Введите ваш email",
    errorFullName: "Поле ФИО обязательно",
    errorEmail: "Неверный адрес электронной почты",
    goToStore: "Вернуться в магазин",
    somethingWentWrong: 'Что-то пошло не так',
  },
  success: {
    orderCreated: 'Ваш заказ успешно создан! Мы отправили вам подтверждение на электронную почту.',
  },
  failed: {
    orderCreationFailed: "Ваш заказ не был создан. Пожалуйста, попробуйте еще раз позже."
  },
  products: {
    notFound: 'Товаров не найдено',
  },
  product: {
    noDescription: 'Описание товара не найдено',
    buyNow: 'Купить',
    notFound: 'Товар не найден',
  },
  cart: {
    pay: 'Оплатить',
    paymentMethods: 'Способы оплаты',
    orderSummary: 'Детали заказа',
    subtotal: 'Сумма',
    total: 'Итого',
    empty: 'Ваша корзина пуста. Добавьте товары, чтобы начать покупки!',
    goToStore: 'Перейти в магазин',
  },
  footer: {
    categoriesList: 'Категории',
    categoriesAll: 'Все категории',
    information: 'Информация',
    informationTextPart1: `
    Сайт предназначен для продажи цифровых товаров на территории Российской Федерации.
    Некоторые товары имеют региональные ограничения, которые указаны в описании товара.
    При оформлении заказа — будьте внимательны!
  `,
    informationTextPart2: `
    Все продаваемые цифровые товары закупаются у официальных дилеров.
  `,
    links: {
      sectionTitle: 'Юр. информация',
      returnPolicy: 'Возврат купленного товара',
      personalData: 'Обработка персональных данных',
      orderProcedure: 'Порядок оформления заказа',
      contacts: "Контактная информация"
    }
  },
  search: {
    inputPlaceholder: 'Поиск',
  }
} as const;

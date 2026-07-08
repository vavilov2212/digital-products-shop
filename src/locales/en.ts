export default {
  common: {
    fullNamePlaceholder: "Enter your full name",
    emailPlaceholder: "Enter your email",
    errorFullName: "Full Name is required",
    errorEmail: "Invalid email address",
    goToStore: 'Go to Store',
    somethingWentWrong: 'Something went wrong',
  },
  success: {
    orderCreated: 'Your order has been successfully placed! A confirmation email has been sent to you.',
  },
  failed: {
    orderCreationFailed: "Your order was not created. Please try again later."
  },
  products: {
    notFound: 'No products found',
  },
  product: {
    noDescription: 'No description available',
    buyNow: 'Buy now',
    notFound: 'Product not found',
  },
  cart: {
    pay: 'Chekout',
    paymentMethods: 'Payment methods',
    orderSummary: 'Order summary',
    subtotal: 'Subtotal',
    total: 'Total',
    empty: 'Your cart is empty. Add items to start shopping!',
    goToStore: 'Go to Store',
  },
  footer: {
    categoriesList: 'Categories',
    categoriesAll: 'See all categories',
    information: 'Information',
    informationTextPart1: `
    The site is intended for the sale of digital goods in the Russian Federation.
    Some products have regional restrictions specified in the product description.
    Be careful when placing an order!
  `,
    informationTextPart2: `
    All digital goods are purchased from official dealers.
  `,
    links: {
      sectionTitle: 'Legal Information',
      returnPolicy: 'Return of purchased goods',
      personalData: 'Processing of personal data',
      orderProcedure: 'Order procedure',
      contacts: "Contact Information"
    }
  },
  search: {
    inputPlaceholder: 'Search',
  }
} as const;

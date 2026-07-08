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
    This site is intended for the online sale of digital goods.
    Some products carry regional restrictions, noted in the product description.
    Please review these details carefully before placing an order!
  `,
    informationTextPart2: `
    All digital goods are sourced from official dealers.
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
  },
  legal: {
    orderProcedure: {
      title: 'How Ordering, Payment and Delivery Work',
      subtitle: 'at Digital Products Shop',
      orderingHeading: 'How to Place an Order',
      orderingParagraph1: 'Every Order on this Site covers services delivered electronically — the Store operates entirely online and does not handle physical fulfilment of any kind. Placing an Order usually means creating an account, though the Seller may in some cases accept orders without registration; such customers are then treated the same way as registered users.',
      orderingParagraph2: "Any information the User submits — whether while registering or while filling in an Order form — is entered at the User's own risk. The Seller does not verify or guarantee its accuracy.",
      orderingParagraph3: "Once a service is paid for, the User receives a link to track the Order's status. This link should never be shared or forwarded, since it can expose sensitive details tied to the completed service (for example, an account login and password). If the User discloses or loses this link, the Seller carries no responsibility for what follows.",
      orderingParagraph4: 'The User builds the Order directly on the Site, without any staff involvement.',
      orderingParagraph5: 'Before paying, the User chooses how many units of a digital product to order. By proceeding to payment, the User confirms having read and accepted these terms, having no outstanding objections or questions about the resulting agreement, and having whatever technical, legal, or other means are needed to make use of the digital product being purchased.',
      paymentHeading: 'How Payment and Delivery Work',
      paymentParagraph1: 'Payment is due in full, in advance, by bank transfer, within 30 (thirty) minutes of the invoice being issued. The invoice itself is generated automatically the moment the customer opens the payment link.',
      paymentParagraph2: 'An Order left unpaid past that window is cancelled automatically and its invoice becomes void; the Seller has no further obligation toward it. A payment later submitted against a voided invoice does not obligate the Seller to fulfil that Order.',
      paymentParagraph3: "Banks may apply their own transaction fees, which are the User's responsibility and separate from the Order price. Payment is treated as complete on the date the funds actually reach the Seller's account.",
      paymentParagraph4: 'As soon as payment clears, the corresponding activation key or payment-card code is delivered straight to the email address the User provided.',
    },
    returnPolicy: {
      title: 'Returning a Purchased Item',
      conditionsHeading: 'When and How an Order Can Be Cancelled',
      intro: 'Digital Products Shop accepts the return of a purchased item only under the following condition:',
      qualityItem1: 'The item turns out to be defective — for instance, an activation key that simply does not work.',
      qualityItem2: 'Outside that case, a return is not possible: once a digital item has been generated for and used by a particular Buyer, it cannot be resold or reused by anyone else. This means activating a digital key permanently rules out returning that product.',
      contactBeforeEmail: 'Buyers who receive a defective or missing digital product should get in touch at',
      contactAfterEmail: ' with their Order number. The Store commits to reviewing the request within 72 hours, after which it will take one of the following actions:',
      resolutionItem1: 'Decline the exchange or refund request.',
      resolutionItem2: 'Offer a comparable digital product in exchange.',
      resolutionItem3: 'Issue a full refund.',
      closingParagraph: 'The Buyer is notified of this outcome by replying through whichever channel they originally used to get in touch. Any bank fees or charges incurred while paying for the Order are non-refundable.',
    },
    personalData: {
      title: 'How We Handle Personal Data',
      intro: 'When a Buyer shares personal data with us, they agree to let us process, store, and use it — in line with applicable data-protection law — for purposes that include:',
      purposeItem1: 'Handling the order the User places on the site',
      purposeItem2: 'Providing support to customers',
      purposeItem3: 'Letting the User know about promotions and marketing events',
      purposeItem4: "Meeting the Seller's obligations toward the Buyer",
      dataIntro: 'Here, "personal data" means information that could identify the Buyer, such as:',
      dataItem1: 'Name',
      dataItem2: 'Phone number',
      dataItem3: 'Email address',
      storageParagraph: 'Buyer data lives exclusively on electronic systems and is handled through automated processing, except in the rare case where manual handling is needed to satisfy a legal obligation.',
      sharingIntro: 'We do not pass this data on to outside parties, with the following exceptions:',
      sharingItem1: 'Government authorities, when legally required to do so and strictly within the bounds the law sets',
      sharingItem2: 'Partners who help us deliver our products and services to customers — and even then, only the minimum data needed to complete that specific task is shared.',
      changesParagraph: 'We may update these terms from time to time, provided any changes stay consistent with applicable law; updates take effect as soon as they are posted on the Site.',
    },
    contacts: {
      title: 'Contact Information',
      companyName: 'Digital Products Shop',
      emailLabel: 'Email',
      email: 'support@digitalproductsshop.com',
    },
  },
} as const;

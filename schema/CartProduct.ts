import { list } from '@keystone-6/core';
import {integer, relationship, decimal, timestamp} from '@keystone-6/core/fields';
import {BaseListTypeInfo} from "@keystone-6/core/types";
import { isAdmin } from "../auth";

interface ICartProduct extends BaseListTypeInfo {
    fields: any;
}

const CartProduct = list<ICartProduct, any>({
  // Session-gated on the public GraphQL endpoint (see Cart). Written only through
  // the in-process sudo() context in the storefront's cart API routes.
  access: {
    operation: {
      query: isAdmin,
      create: isAdmin,
      update: isAdmin,
      delete: isAdmin,
    },
  },

  fields: {
    product: relationship({ ref: 'Product' }),
    amount: integer({ defaultValue: 1, validation: { isRequired: true } }),
    price: decimal({ validation: { isRequired: true }, scale: 2 }),
    cart: relationship({ ref: 'Cart.products', many: false }),
    createdAt: timestamp({ defaultValue: { kind: 'now' } }),
  },
});

export default  CartProduct;

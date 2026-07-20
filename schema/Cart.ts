import { list } from '@keystone-6/core';
import {relationship, timestamp, decimal} from '@keystone-6/core/fields';
import {BaseListTypeInfo} from "@keystone-6/core/types";
import { isAdmin } from "../auth";

interface ICart extends BaseListTypeInfo {
    fields: any;
}

const Cart = list<ICart, any>({
  // Session-gated on the public GraphQL endpoint. The storefront's cart API
  // routes operate through the in-process sudo() context, which bypasses access
  // control, so anonymous internet callers cannot enumerate carts.
  access: {
    operation: {
      query: isAdmin,
      create: isAdmin,
      update: isAdmin,
      delete: isAdmin,
    },
  },

  fields: {
    products: relationship({ ref: 'CartProduct.cart', many: true }),
    sum: decimal({ validation: { isRequired: true }, scale: 2, defaultValue: '0.00' }),
    updatedAt: timestamp({ defaultValue: { kind: 'now' }, db: { updatedAt: true } }),
  },
});

export default Cart;

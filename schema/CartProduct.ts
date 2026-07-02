import { list } from '@keystone-6/core';
import {integer, relationship, decimal, timestamp} from '@keystone-6/core/fields';
import {allowAll} from "@keystone-6/core/access";
import {BaseListTypeInfo} from "@keystone-6/core/types";
import { isAdmin } from "../auth";

interface ICartProduct extends BaseListTypeInfo {
    fields: any;
}

const CartProduct = list<ICartProduct, any>({
  // WARNING
  //   for this starter project, anyone can create, query, update and delete anything
  //   if you want to prevent random people on the internet from accessing your data,
  //   you can find out more at https://keystonejs.com/docs/guides/auth-and-access-control
  // access: allowAll,
  access: {
    operation: {
      query: allowAll,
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

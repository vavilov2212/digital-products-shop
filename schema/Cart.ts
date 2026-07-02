import { list } from '@keystone-6/core';
import {relationship, timestamp, decimal} from '@keystone-6/core/fields';
import { allowAll } from '@keystone-6/core/access';
import {BaseListTypeInfo} from "@keystone-6/core/types";
import { isAdmin } from "../auth";

interface ICart extends BaseListTypeInfo {
    fields: any;
}

const Cart = list<ICart, any>({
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
    products: relationship({ ref: 'CartProduct.cart', many: true }),
    sum: decimal({ validation: { isRequired: true }, scale: 2, defaultValue: '0.00' }),
    updatedAt: timestamp({ defaultValue: { kind: 'now' }, db: { updatedAt: true } }),
  },
});

export default Cart;

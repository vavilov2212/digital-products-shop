import { list } from "@keystone-6/core";
import {
  text,
  timestamp,
  relationship,
} from "@keystone-6/core/fields";
import { allowAll } from "@keystone-6/core/access";
import { BaseListTypeInfo } from "@keystone-6/core/types";
import { isAdmin } from "../auth";

interface IProduct extends BaseListTypeInfo {
  fields: any;
}

const Product = list<IProduct, any>({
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
    label: text({ validation: { isRequired: true } }),
    description: text({ validation: { isRequired: true } }),
    price: text({ validation: { isRequired: true } }),
    createdAt: timestamp({ defaultValue: { kind: "now" } }),
    imageUrl: text({ validation: { isRequired: true } }),
    category: relationship({ ref: 'Category.products', many: true }),
    currency: relationship({ ref: 'Currency', many: false }),
    productId: text({ validation: { isRequired: true }, isIndexed: 'unique' }),
  },
});

export default Product;

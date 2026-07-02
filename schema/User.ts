import { list } from "@keystone-6/core";
import {
  text,
  password,
  timestamp,
  image,
  checkbox,
} from "@keystone-6/core/fields";
import { allowAll } from "@keystone-6/core/access";
import { defaults } from "../src/constants";
import { BaseListTypeInfo } from "@keystone-6/core/types";
import { isAdmin } from "../auth";

interface IUser extends BaseListTypeInfo {
  fields: any;
}
const User = list<IUser, any>({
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

  // this is the fields for our User list
  fields: {
    // by adding isRequired, we enforce that every User should have a name
    //   if no name is provided, an error will be displayed
    name: text({ validation: { isRequired: true } }),

    email: text({
      validation: { isRequired: true },
      // by adding isIndexed: 'unique', we're saying that no user can have the same
      // email as another user - this may or may not be a good idea for your project
      isIndexed: "unique",
    }),

    password: password({ validation: { isRequired: true } }),

    createdAt: timestamp({
      // this sets the timestamp to Date.now() when the user is first created
      defaultValue: { kind: "now" },
    }),
    icon: image({ storage: defaults.storage }),
    isAdmin: checkbox(),
  },
});

export default User;

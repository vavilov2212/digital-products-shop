import { list } from '@keystone-6/core';
import { text, select, timestamp } from '@keystone-6/core/fields';
import {BaseListTypeInfo} from "@keystone-6/core/types";
import { isAdmin } from "../auth";

interface IOrder extends BaseListTypeInfo {
    fields: any;
}

const Order = list<IOrder, any>({
    // Orders contain customer emails. Fully session-gated: anonymous callers on
    // the public GraphQL endpoint must not read, forge, or delete orders. Order
    // creation happens server-side via the in-process sudo() context in
    // /api/make-order, which bypasses access control.
    access: {
        operation: {
            query: isAdmin,
            create: isAdmin,
            update: isAdmin,
            delete: isAdmin,
        },
    },
    fields: {
        productId: text({ isIndexed: true, validation: { isRequired: true } }),
        email: text({ validation: { isRequired: true } }),
        price: text({ validation: { isRequired: true } }),
        status: text({ validation: { isRequired: true } }),
        createdAt: timestamp({ defaultValue: { kind: 'now' } }),
    },
});

export default Order;

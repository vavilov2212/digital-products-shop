import { list } from '@keystone-6/core';
import { text, select, timestamp } from '@keystone-6/core/fields';
import { allowAll } from '@keystone-6/core/access';
import {BaseListTypeInfo} from "@keystone-6/core/types";

interface IOrder extends BaseListTypeInfo {
    fields: any;
}

const Order = list<IOrder, any>({
    access: allowAll,
    fields: {
        productId: text({ isIndexed: true, validation: { isRequired: true } }),
        email: text({ validation: { isRequired: true } }),
        price: text({ validation: { isRequired: true } }),
        status: text({ validation: { isRequired: true } }),
        createdAt: timestamp({ defaultValue: { kind: 'now' } }),
    },
});

export default Order;

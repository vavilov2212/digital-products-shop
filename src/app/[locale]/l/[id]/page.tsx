import {ProductUI} from "@/containers";
import {keystoneContext} from "context";
import {ErrorPlaceholder} from '@/components';
import {ProductsStoreProvider} from '@/providers';
import type { IProduct } from '@/stores/products-store';
import { getScopedI18n } from '@/locales/server';
import { toPlainObject } from '@/utils';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default async function ProductPage({params}: { params: { id: string } }) {
    const {id} = params;
    const tProduct = await getScopedI18n('product');
    const tCommon = await getScopedI18n('common');

    let product: IProduct | null;

    try {
      product = toPlainObject(await keystoneContext.query.Product.findOne({
        where: { productId: id },
        query: 'id label description price imageUrl currency { code } productId',
      }) as IProduct | null);
    } catch (error) {
      console.error('Error fetching product with id:', id, error);
      return <ErrorPlaceholder message={tCommon('somethingWentWrong')} />;
    }

    if (!product) {
      return (
        <p className="text-lg text-center text-gray-600">
          {tProduct('notFound')}
        </p>
      );
    }

    return (
        <div>
            <ProductsStoreProvider initState={{ product }}>
                <ProductUI/>
            </ProductsStoreProvider>
        </div>
    );
}

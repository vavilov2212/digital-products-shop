import {ProductUI} from "@/containers";
import {keystoneContext} from "context";
import {ProductsStoreProvider} from '@/providers';
import type { IProduct } from '@/stores/products-store';
import { getScopedI18n } from '@/locales/server';
import { toPlainObject } from '@/utils';
import { setStaticParamsLocale } from 'next-international/server';
import { locales } from '@/constants/i18n';

interface ProductPageProps {
    params: {
        locale: string;
        id: string;
    };
}

// See src/app/[locale]/page.tsx for the ISR/error-handling rationale.
export const revalidate = 86400;
export const dynamicParams = true; // products added after build render on demand

export async function generateStaticParams() {
    const products = await keystoneContext.query.Product.findMany({
        query: 'productId',
    }) as Pick<IProduct, 'productId'>[];

    return locales.flatMap((locale) =>
        products.map(({ productId }) => ({ locale, id: productId }))
    );
}

export default async function ProductPage({ params }: ProductPageProps) {
    const { locale, id } = params;
    setStaticParamsLocale(locale);
    const tProduct = await getScopedI18n('product');

    const product = toPlainObject(await keystoneContext.query.Product.findOne({
        where: { productId: id },
        query: 'id label description price imageUrl currency { code } productId',
    }) as IProduct | null);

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

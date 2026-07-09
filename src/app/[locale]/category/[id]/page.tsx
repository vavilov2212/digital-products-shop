import {keystoneContext} from "context";
import {MainUI} from "@/containers";
import {ProductsStoreProvider} from '@/providers';
import type { ICategory, IProduct } from '@/stores/products-store';
import { getScopedI18n } from '@/locales/server';
import { toPlainObject } from '@/utils';
import { setStaticParamsLocale } from 'next-international/server';
import { locales } from '@/constants/i18n';

interface CategoryPageProps {
    params: {
        locale: string;
        id: string;
    };
}

// See src/app/[locale]/page.tsx for the ISR/error-handling rationale.
export const revalidate = 86400;
export const dynamicParams = true; // categories added after build render on demand

export async function generateStaticParams() {
    const categories = await keystoneContext.query.Category.findMany({
        query: 'categoryId',
    }) as Pick<ICategory, 'categoryId'>[];

    return locales.flatMap((locale) =>
        categories.map(({ categoryId }) => ({ locale, id: categoryId }))
    );
}

export default async function CategoryPage({ params }: CategoryPageProps) {
    const { locale, id } = params;
    setStaticParamsLocale(locale);
    const tProducts = await getScopedI18n('products');

    const products = toPlainObject(await keystoneContext.query.Product.findMany({
        where: {
            category: {
                some: { categoryId: { equals: id } }
            }
        },
        orderBy: { productId: 'asc' },
        query: 'id label description price imageUrl productId',
    }) as IProduct[]);

    const category = toPlainObject(await keystoneContext.query.Category.findOne({
        where: { categoryId: id },
        query: 'id name categoryId',
    }) as ICategory | null);

    if (!category?.name) {
      return (
        <p className="text-lg text-center text-gray-600">
          {tProducts('notFound')}
        </p>
      );
    }

    return (
        <div>
            <h1 className="text-2xl font-semibold mb-4 text-black">
              {category.name}
            </h1>
            <ProductsStoreProvider initState={{ products, category }}>
                <MainUI/>
            </ProductsStoreProvider>
        </div>
    );
}

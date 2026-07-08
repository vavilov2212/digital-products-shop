import {keystoneContext} from "context";
import {MainUI} from "@/containers";
import {ErrorPlaceholder} from '@/components';
import {ProductsStoreProvider} from '@/providers';
import type { ICategory, IProduct } from '@/stores/products-store';
import { getScopedI18n } from '@/locales/server';
import { toPlainObject } from '@/utils';

interface CategoryPageProps {
    params: {
        id: string;
    };
}

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default async function CategoryPage({ params }: CategoryPageProps) {
    const { id } = params;
    const tProducts = await getScopedI18n('products');
    const tCommon = await getScopedI18n('common');

    let products: IProduct[];
    let category: ICategory | null;

    try {
        products = toPlainObject(await keystoneContext.query.Product.findMany({
            where: {
                category: {
                    some: { categoryId: { equals: id } }
                }
            },
            orderBy: { productId: 'asc' },
            query: 'id label description price imageUrl productId',
        }) as IProduct[]);

        category = toPlainObject(await keystoneContext.query.Category.findOne({
            where: { categoryId: id },
            query: 'id name categoryId',
        }) as ICategory | null);
    } catch (error) {
        console.error('Error fetching category page data:', error);
        return <ErrorPlaceholder message={tCommon('somethingWentWrong')} />;
    }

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

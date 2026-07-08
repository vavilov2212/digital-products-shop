import { SyncedClientStore } from '@/containers/SyncedClientStore/SyncedClientStore';
import {keystoneContext} from "context";
import {MainUI} from "@/containers";
import type { ICategory, IProduct, ProductState } from '@/stores/products-store';
import { getScopedI18n } from '@/locales/server';

interface CategoryPageProps {
    params: {
        id: string;
    };
}

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default async function CategoryPage({ params }: CategoryPageProps) {
    const { id } = params;
    const serverStore: Partial<ProductState> = { error: null, currentPage: 1 };
    const tProducts = await getScopedI18n('products');

    let categoryName = '';

    try {
        const products = await keystoneContext.query.Product.findMany({
            where: {
                category: {
                    some: { categoryId: { equals: id } }
                }
            },
            orderBy: { productId: 'asc' },
            query: 'id label description price imageUrl productId',
        });
        serverStore.products = products as IProduct[];
    }  catch (error) {
        console.error('Error fetching products for category:', error);
        serverStore.error = (error as Error).message;
    }

    try {
        serverStore.category = await keystoneContext.query.Category.findOne({
            where: { categoryId: id },
            query: 'name categoryId',
        }) as ICategory;
        categoryName = serverStore.category?.name || '';
    } catch (error) {
        console.error('Error fetching category name:', error);
        serverStore.error = (error as Error).message;
    }

    if (!categoryName) {
      return (
        <p className="text-lg text-center text-gray-600">
          {tProducts('notFound')}
        </p>
      );
    }

    return (
        <div>
            <h1 className="text-2xl font-semibold mb-4 text-black">
              {categoryName ? `${categoryName}` : ''}
            </h1>
            <SyncedClientStore state={serverStore}/>
            <MainUI/>
        </div>
    );
}

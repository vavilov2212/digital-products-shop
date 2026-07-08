import {ProductUI} from "@/containers";
import {keystoneContext} from "context";
import {SyncedClientStore} from "@/containers/SyncedClientStore/SyncedClientStore";
import type { IProduct, ProductState } from '@/stores/products-store';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default async function ProductPage({params}: { params: { id: string } }) {
    const {id} = params;
    const serverStore: Partial<ProductState> = { error: null };

    try {
      serverStore.product = await keystoneContext.query.Product.findOne({
        where: { productId: id },
        query: 'id label description price imageUrl currency { code } productId',
      }) as IProduct;
    } catch (error) {
      console.error('Error fetching product with id:', id, error);
      serverStore.error = (error as Error).message;
    }

    return (
        <div>
            <SyncedClientStore state={serverStore} />
            <ProductUI/>
        </div>
    );
}

import {ProductUI} from "@/containers";
import {keystoneContext} from "context";
import {SyncedClientStore} from "@/containers/SyncedClientStore/SyncedClientStore";
import { IProduct, defaultInitState } from '@/stores/products-store';

export const dynamic = 'force-dynamic';
export const revalidate = 0;
const serverStore = defaultInitState;

export default async function ProductPage({params}: { params: { id: string } }) {
    const {id} = params;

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

import {MainUI} from '@/containers';
import {SyncedClientStore} from '@/containers/SyncedClientStore/SyncedClientStore';
import type {ProductState} from '@/stores/products-store';
import {getProducts} from "@/app/actions";

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default async function Home() {
  const serverStore: Partial<ProductState> = { error: null, currentPage: 1 };

  try {
    serverStore.products = await getProducts();
  } catch (error) {
    serverStore.error = (error as Error).message;
    console.error('Error syncing and fetching products:', serverStore.error);
  }

  return (
      <>
            <>
              <SyncedClientStore state={serverStore} />
              <MainUI />
            </>
      </>
  );
}

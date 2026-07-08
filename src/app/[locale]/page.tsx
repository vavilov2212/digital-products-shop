import {MainUI} from '@/containers';
import {ErrorPlaceholder} from '@/components';
import {ProductsStoreProvider} from '@/providers';
import {getProducts} from "@/app/actions";
import {getScopedI18n} from '@/locales/server';
import {toPlainObject} from '@/utils';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default async function Home() {
  const tCommon = await getScopedI18n('common');

  try {
    const products = toPlainObject(await getProducts());

    return (
        <ProductsStoreProvider initState={{ products }}>
          <MainUI />
        </ProductsStoreProvider>
    );
  } catch (error) {
    console.error('Error fetching products:', (error as Error).message);
    return <ErrorPlaceholder message={tCommon('somethingWentWrong')} />;
  }
}

import {MainUI} from '@/containers';
import {ProductsStoreProvider} from '@/providers';
import {getProducts} from "@/app/actions";
import {toPlainObject} from '@/utils';
import {setStaticParamsLocale} from 'next-international/server';

// Static + ISR: content changes only via the Keystone admin, so pages cache
// for a day; POST /api/revalidate refreshes them on demand. Errors must throw
// (no try/catch): during background revalidation Next.js then keeps the stale
// page instead of caching an error UI; src/app/[locale]/error.tsx covers
// first-render failures.
export const revalidate = 86400;

type HomeProps = {
  params: { locale: string };
};

export default async function Home({ params: { locale } }: HomeProps) {
  // Without this, next-international resolves the locale via headers() and
  // silently forces the page back to dynamic rendering.
  setStaticParamsLocale(locale);

  const products = toPlainObject(await getProducts());

  return (
      <ProductsStoreProvider initState={{ products }}>
        <MainUI />
      </ProductsStoreProvider>
  );
}

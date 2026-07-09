import React from 'react';
import { Inter } from "next/font/google";
import '@/styles/globals.css';
import {Header, Footer, FooterCopyrightAndPayments} from '@/components';
import { keystoneContext } from 'context'
import {
  LocaleProvider,
} from '@/providers';
import type { ICategory } from '@/stores/products-store';
import { toPlainObject } from '@/utils';
import { getStaticParams } from '@/locales/server';

const inter = Inter({ subsets: ["latin"] });

export function generateStaticParams() {
  return getStaticParams();
}

export const metadata = {
  title: 'Digital Products Shop',
  description: '',
};

type RootLayoutProps = {
  children: React.ReactNode;
  params: { locale: string };
};

export default async function RootLayout({
  children,
  params: { locale },
}: RootLayoutProps) {
  // No try/catch: pages are statically cached (ISR). A failed fetch must
  // throw so Next.js keeps serving the previous good page instead of caching
  // a page with an empty header/footer for the whole revalidate window.
  const categories: ICategory[] = toPlainObject(await keystoneContext.query.Category.findMany({
    query: 'id name categoryId',
    orderBy: { categoryId: 'asc' }
  }) as ICategory[]);

  return (
      <html lang="en">
      <body className={inter.className}>
      <link rel="icon" href="/digital-products-shop-graph-logo.svg" sizes="any" media="(prefers-color-scheme: light)" />
      <link rel="icon" href="/digital-products-shop-graph-logo-dark-theme.svg" sizes="any" media="(prefers-color-scheme: dark)" />
      <LocaleProvider locale={locale}>
      <div className="">
          <div className="  sticky  top-0 z-50 ">
              <Header categories={categories}/>
          </div>
          <div
              className="bg-[#f6f9ff] min-h-screen  overflow-x-hidden px-4 md:px-[50px]  2xl:px-[12%] pt-5 pb-10  md:pb-10">
              <div>{children}</div>
          </div>
          <div
              className="bg-[#1E1E1E] min-h-[200px]   left-0 bottom-0  px-[16px] xs:px-[35px]  md:px-[50px]  2xl:px-[12%]">
              <Footer categories={categories}/>
              <FooterCopyrightAndPayments/>
          </div>
      </div>
      </LocaleProvider>
      </body>
      </html>
  );
}

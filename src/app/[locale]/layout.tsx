import React from 'react';
import type { LayoutProps } from 'next';
import { Inter } from "next/font/google";
import '@/styles/globals.css';
import {Header, Footer, FooterCopyrightAndPayments} from '@/components';
import Image from 'next/image';
import { keystoneContext } from 'context'
import {
  LocaleProvider,
} from '@/providers';
import {SyncedClientStore} from "@/containers/SyncedClientStore/SyncedClientStore";
import type { ICategory, ProductState } from '@/stores/products-store';

const inter = Inter({ subsets: ["latin"] });

export const metadata = {
  title: 'Wilma Digital',
  description: '',
};
export default async function RootLayout({
  children,
  params: { locale },
}: LayoutProps) {
  const serverStore: Partial<ProductState> = {};

  try {
    serverStore.categories = await keystoneContext.query.Category.findMany({
      query: 'id name categoryId',
       orderBy: { categoryId: 'asc' }
    }) as ICategory[];
  } catch (error) {
    console.error('Error fetching categories:', error);
    serverStore.error = (error as Error).message;
  }

  return (
      <html lang="en">
      <body className={inter.className}>
      <link rel="icon" href="/wilma_graph_logo_dark.svg" sizes="any" />
      <SyncedClientStore state={serverStore}/>
      <LocaleProvider locale={locale}>
      <div className="">
          <div className="  sticky  top-0 z-50 ">
              <Header/>
          </div>
          <div
              className="bg-[#f6f9ff] min-h-screen  overflow-x-hidden px-4 md:px-[50px]  2xl:px-[12%] pt-5 pb-10  md:pb-10">
              <div>{children}</div>
          </div>
          <div
              className="bg-[#1E1E1E] min-h-[200px]   left-0 bottom-0  px-[16px] xs:px-[35px]  md:px-[50px]  2xl:px-[12%]">
              <Footer/>
              <FooterCopyrightAndPayments/>
          </div>
      </div>
      </LocaleProvider>
      </body>
      </html>
  );
}

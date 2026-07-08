'use client';

import React, { createContext, useContext, useRef } from 'react';
import { useStore, type StoreApi } from 'zustand';
import {
  createProductsStore,
  type ProductsState,
  type ProductsStore,
} from '@/stores/products-store';

const ProductsStoreContext = createContext<StoreApi<ProductsStore> | null>(null);

type ProductsStoreProviderProps = {
  initState?: Partial<ProductsState>;
  children: React.ReactNode;
};

export const ProductsStoreProvider = ({ initState, children }: ProductsStoreProviderProps) => {
  // The store is created once per provider instance (= per request on the
  // server), already containing the page data — so SSR renders it directly.
  const storeRef = useRef<StoreApi<ProductsStore>>();
  if (!storeRef.current) {
    storeRef.current = createProductsStore(initState);
  }

  return (
    <ProductsStoreContext.Provider value={storeRef.current}>
      {children}
    </ProductsStoreContext.Provider>
  );
};

// Selector is required: subscribing to the whole store re-renders on every
// change. Selectors must return scalars or stable references.
export const useProductsStore = <T,>(selector: (state: ProductsStore) => T): T => {
  const store = useContext(ProductsStoreContext);
  if (!store) {
    throw new Error('useProductsStore must be used within ProductsStoreProvider');
  }
  return useStore(store, selector);
};

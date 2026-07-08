import { createStore } from 'zustand/vanilla';

export interface IProduct {
  id: string;
  label: string;
  description: string;
  price: string;
  imageUrl: string;
  currency: ICurrency;
  productId: string;
}
export interface ICategory {
  id: string;
  name: string;
  categoryId: string;
}

export interface ICurrency {
  code: string;
  name: string;
  id: string;
}

export type ProductsState = {
  products: IProduct[];
  product: IProduct | null;
  category: ICategory | null;
  currentPage: number;
  pageSize: number;
}

export type ProductsActions = {
  setCurrentPage: (page: number) => void;
  setPageSize: (size: number) => void;
}

export type ProductsStore = ProductsState & ProductsActions;

export const defaultInitState: ProductsState = {
  products: [],
  product: null,
  category: null,
  currentPage: 1,
  pageSize: 20,
};

export const createProductsStore = (init?: Partial<ProductsState>) =>
  createStore<ProductsStore>()((set) => ({
    ...defaultInitState,
    ...init,

    setCurrentPage: (page: number) => set(() => ({
      currentPage: page,
    })),

    setPageSize: (size: number) => set(() => ({
      pageSize: size,
    })),
  }));

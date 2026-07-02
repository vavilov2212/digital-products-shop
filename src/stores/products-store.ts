import { create } from 'zustand';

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

export type ProductState = {
  totalCount?: number;
  products?: IProduct[];
  product?: IProduct | null;
  categories?: ICategory[];
  loadingCounter: number;
  searchTerm: string;
  error: string | null;
  category: ICategory | null;
  currentPage: number;
  pageSize: number;
}

export type ProductActions = {
  setProducts: (products: IProduct[]) => void;
  setProduct: (product: IProduct) => void;
  setSearchTerm: (term: string) => void;
  setCategories: (categories: ICategory[]) => void;
  incrementLoading: () => void;
  decrementLoading: () => void;
  setTotalCount: (count: number) => void;
  setCurrentPage: (page: number) => void;
  setPageSize: (size: number) => void;
}

export type ProductStore = ProductState & ProductActions;

export const defaultInitState: ProductState = {
  loadingCounter: 0,
  products: [],
  product: null,
  searchTerm: '',
  categories: [],
  error: null,
  category: null,
  totalCount: 0,
  currentPage: 1,
  pageSize: 20,
};

export const useProductsStore = create<ProductStore>((set) => ({
  ...defaultInitState,
  setProducts: (products: IProduct[]) => set((state) => ({
    ...state,
    products
  })),
  setProduct: (product) => set((state) => ({
    ...state,
    product
  })),
  setSearchTerm: (term: string) => set(() => ({
    searchTerm: term
  })),

  setCategories: (categories) => set((state) => ({
    ...state,
    categories
  })),

  incrementLoading: () => set((state) => ({
    ...state,
    loadingCounter: state.loadingCounter + 1,
  })),

  decrementLoading: () => set((state) => ({
    ...state,
    loadingCounter: Math.max(state.loadingCounter - 1, 0),
  })),

  setTotalCount: (count: number) => set((state) => ({
    ...state,
    totalCount: count,
  })),

  setCurrentPage: (page: number) => set(() => ({
    currentPage: page,
  })),

  setPageSize: (size: number) => set(() => ({
    pageSize: size,
  })),
}));

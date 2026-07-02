import { create } from 'zustand';
import {DEFAULT_CURRENCY} from "@/constants";

export interface ICartItem {
    id: string;
    title: string;
    quantity: number;
    price: number;
    currency: string;
    image: string;
    createdAt: string;
}

export interface CartStore {
    cartItems?: ICartItem[];
    totalSum: number;
    currency: string;
    loading: boolean;
    error: string | null;
    getCart: () => Promise<void>;
    updateCartQuantity: (productId: string, quantity: number) => Promise<void>;
    removeCartItem: (productId: string) => Promise<void>;
    clearCart: () => Promise<void>;
}

export const useCartStore = create<CartStore>((set, get) => ({
    cartItems: undefined,
    totalSum: 0,
    loading: false,
    currency: '',
    error: null,

    getCart: async () => {
        set({ loading: true, error: null });
        try {
            const response = await fetch('/api/cart/get-cart');
            const result = await response.json();

            if (!response.ok || !result.success) {
                set({ loading: false, error: result.message || 'Something went wrong' });
                return;
            }

            if (result.success && result.cart) {
                const formattedItems = result.cart.products.map((item: any) => ({
                    id: item.product.id,
                    title: item.product.label,
                    quantity: item.amount,
                    price: parseFloat(item.price),
                    currency: item.product.currency?.code || DEFAULT_CURRENCY,
                    image: item.product.image?.url || '',
                }));
                const currencyCode = result.cart.products[0]?.product?.currency?.code || DEFAULT_CURRENCY;
                set({
                    cartItems: formattedItems,
                    totalSum: parseFloat(result.cart.sum),
                    currency: currencyCode,
                    loading: false,
                });
            }
        } catch (error) {
            const errorMessage = (error as Error).message;
            set({ loading: false, error: errorMessage  });
        }
    },



    updateCartQuantity: async (productId: string, quantity: number) => {
        set({ loading: true, error: null });
        try {
            const response = await fetch('/api/cart/update-product', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ productId, quantity }),
            });

            const result = await response.json();

            if (!response.ok || !result.success) {
                set({ loading: false, error: result.message || 'Something went wrong' });
                return;
            }

            if (result.success) {
                await get().getCart();
            }
        } catch (error) {
            const errorMessage = (error as Error).message;
            console.error('Error updating cart quantity:', error);
            set({ error: errorMessage});
        }
    },


    removeCartItem: async (productId: string) => {
        set({ loading: true, error: null });
        try {
            const response = await fetch('/api/cart/remove-product', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ productId }),
            });

            const result = await response.json();

            if (!response.ok || !result.success) {
                set({ loading: false, error: result.message || 'Something went wrong' });
                return;
            }

            if (result.success) {
                const removedItem = get().cartItems?.find(item => item.id === productId);
                if (removedItem) {
                    const newTotalSum = get().totalSum - (removedItem.price * removedItem.quantity);
                    set({ totalSum: newTotalSum });
                }
                await get().getCart();
            }
        } catch (error) {
            console.error('Error removing product from cart:', error);
            const errorMessage = (error as Error).message;
            set({ error: errorMessage });
        }
    },

    clearCart: async () => {
        set({ loading: true, error: null });
        try {
            const response = await fetch('/api/cart/clear', { method: 'POST' });
            const result = await response.json();

            if (!response.ok || !result.success) {
                set({ loading: false, error: result.message || 'Something went wrong' });
                return;
            }

            if (result.success) {
                set({ cartItems: [], totalSum: 0 });
            }
        } catch (error) {
            console.error('Error clearing cart:', error);
            const errorMessage = (error as Error).message || 'Something went wrong';
            set({ error: errorMessage });
        }
    },
}));

'use client';

import React, { useEffect } from 'react';
import { useCartStore } from '@/stores/cart-store';
import CartItemBox from "@/containers/Checkout/Child/CartItemBox";
import OrderSummary from "@/containers/Checkout/Child/OrderSummary";
import PaymentMethods from "@/containers/Checkout/Child/PaymentMethods";
import {useRouter} from "next/navigation";
import emptyCart from '@/assets/empty_cart.png';
import Image from 'next/image';
import { useScopedI18n } from '@/locales/client';
import {ErrorPlaceholder, Spinner} from "@/components";


const CheckoutUI: React.FC = () => {
    const { cartItems, totalSum, getCart, clearCart, loading, currency, error } = useCartStore();
    const router = useRouter();
    const tCart = useScopedI18n('cart');

    useEffect(() => {
      getCart();
    }, [getCart]);

    if (error) {
      return (
        <ErrorPlaceholder/>
      );
    }

    if (loading) {
        return <Spinner />;
    }

    const handleCheckout = async () => {
        await clearCart();
    };

    if (cartItems?.length === 0 && !loading) {
        return (
            <div
                className="mt-8 w-full md:w-[600px] min-h-[300px] py-10 px-20 bg-white shadow-c-sm flex flex-col justify-center items-center mx-auto">
                <Image
                    src={emptyCart}
                    unoptimized
                    alt="Empty Cart"
                    width={120}
                    height={120}
                    className="mb-4"
                />
                <p className="text-lg text-center text-gray-600">{tCart('empty')}</p>
                <button
                    onClick={() => router.push('/')}
                    className="mt-4 px-4 py-2 bg-primary text-white text-lg rounded-lg"
                >
                    {tCart('goToStore')}
                </button>
            </div>
        );
    }


    return (
        <div className="w-full flex justify-center">
            <div className="w-full sm:px-8 md:px-0 flex flex-col justify-center lg:max-w-[1000px]">
                <div className="w-full">
                    <CartItemBox cartItems={cartItems || []} />
                    <div className="mt-4">
                        <PaymentMethods />
                    </div>
                </div>
                <div className="w-full mt-4">
                    <OrderSummary total={totalSum} subtotal={totalSum} currency={currency} />
                    <div className="mt-5 mb-20">
                        <button
                            disabled
                            onClick={handleCheckout}
                            className="w-full h-[52px] flex justify-center items-center bg-primary text-white text-xl font-semibold rounded-lg"
                        >
                            {tCart('pay')}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CheckoutUI;

import React from 'react';
import Image from 'next/image';
import {ICartItem, useCartStore} from '@/stores/cart-store';
import img_placeholder from '@/assets/img_placeholder.png';
import {DEFAULT_CURRENCY} from "@/constants";

interface CartItemBoxProps {
    cartItems: ICartItem[];
}

const CartItemBox: React.FC<CartItemBoxProps> = ({ cartItems }) => {
    const { updateCartQuantity, removeCartItem } = useCartStore();

    const handleQuantityChange = (id: string, quantity: number) => {
        updateCartQuantity(id, quantity);
    };


    return (
        <div className="bg-[#FEFEFE] rounded-lg p-6">
            {cartItems.map((cartItem) => (
                <div
                    className="w-full border border-primary rounded-lg px-[24px] py-[16px] flex flex-col md:flex-row items-center mb-4"
                    key={cartItem.id}>
                    <div className="flex-none relative w-full h-0 pb-[100%] md:pb-0 md:w-[80px] md:h-[80px] mb-2 md:mb-0">
                        <Image
                            src={cartItem.image || img_placeholder}
                            alt={cartItem.title}
                            fill={true}
                            style={{objectFit: "cover"}}
                            className="rounded-md"
                            unoptimized
                        />
                    </div>
                    <div className="flex-grow pl-4 pr-4">
                        <p className="text-base text-black font-semibold">{cartItem.title}</p>
                        <p className="mt-[8px] text-default_gray text-s font-medium flex flex-wrap items-center">
                            {cartItem.price.toFixed(2)} {cartItem.currency || DEFAULT_CURRENCY}
                        </p>
                    </div>
                    <div className="flex-none flex items-center gap-3">
                        <div
                            className="min-w-[90px] h-[32px] border border-primary rounded-[2px] flex justify-between items-center">
                            <button
                                onClick={() => handleQuantityChange(cartItem.id, -1)} // Уменьшить количество
                                className={`w-[32px] h-[32px] bg-primary text-white rounded-l-sm flex justify-center items-center text-xl ${cartItem.quantity === 1 ? 'opacity-50 cursor-not-allowed' : ''}`} // Дизейблим кнопку при 1
                                disabled={cartItem.quantity === 1}
                            >
                                -
                            </button>
                            <span className="text-sm font-medium text-[#4A4A4A] mx-3">{cartItem.quantity}</span>
                            <button
                                onClick={() => handleQuantityChange(cartItem.id, 1)} // Увеличить количество
                                className="w-[32px] h-[32px] bg-primary text-white rounded-r-sm flex justify-center items-center text-xl"
                            >
                                +
                            </button>
                        </div>
                        <button
                            className="w-[32px] h-[32px] bg-primary text-white rounded flex justify-center items-center"
                            onClick={() => removeCartItem(cartItem.id)}
                        >
                            <svg
                                xmlns="http://www.w3.org/2000/svg"
                                className="h-6 w-6"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="white"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth="2"
                                    d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                                />
                            </svg>
                        </button>
                    </div>
                </div>
            ))}
        </div>
    );
};

export default CartItemBox;

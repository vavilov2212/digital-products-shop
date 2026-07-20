import React from 'react';
import Link from "next/link";

const CartButton = () => {
    return (
        <Link href="/checkout" passHref={true}>
            <div className="cursor-pointer w-[34px] h-[44px] px-[2px] flex justify-center items-center">
                <svg
                    width="24"
                    height="24"
                    viewBox="0 0 24 24"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                >
                    <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        stroke='#6e686e'
                        d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"
                    />
                </svg>
            </div>
        </Link>
    );
};

export default CartButton;

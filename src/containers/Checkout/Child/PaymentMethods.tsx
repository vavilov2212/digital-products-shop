import { useScopedI18n } from '@/locales/client';
import React, { useState } from 'react';

const PaymentMethods: React.FC = () => {
    const [paymentMethod, setPaymentMethod] = useState<number | null>(null);
    const tCart = useScopedI18n('cart');

    const paymentMethods = [
        { id: 1, name: 'Credit Card' },
        { id: 2, name: 'PayPal' },
    ];

    const selectPaymentMethod = (id: number) => {
        setPaymentMethod(id);
    };

    return (
        <div className="w-full bg-[#FEFEFE] rounded-lg p-6">
          <p className="text-primary text-xl font-medium">{tCart('paymentMethods')}</p>
            <div className="mt-5 flex items-center flex-wrap">
                {paymentMethods.map((method) => (
                    <button
                        key={method.id}
                        onClick={() => selectPaymentMethod(method.id)}
                        className={
                            paymentMethod !== method.id
                                ? 'min-w-[100px] h-5 px-6 py-4 border border-black bg-black text-white flex items-center justify-between rounded-lg mr-3 mb-3 transition duration-700 hover:bg-gray-800 hover:border-gray-800'
                                : 'min-w-[100px] h-5 px-6 py-4 border flex items-center justify-between mr-3 mb-3 border-transparent bg-primary text-white rounded-md cursor-pointer ring-2 ring-primary ring-offset-2'
                        }
                    >
                        <span className="text-base font-semibold mr-3">{method.name}</span>
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            className="h-5 w-5 ml-3"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth="2"
                                d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                            />
                        </svg>
                    </button>
                ))}
            </div>
        </div>
    );
};

export default PaymentMethods;

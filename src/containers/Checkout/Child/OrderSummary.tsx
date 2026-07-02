import { useScopedI18n } from '@/locales/client';
import React from 'react';

interface OrderSummaryProps {
    total: number;
    subtotal: number;
    currency: string;
}

const OrderSummary: React.FC<OrderSummaryProps> = ({ total, subtotal, currency }) => {
  const tCart = useScopedI18n('cart');

  return (
        <div>
            <div className="w-full bg-[#FEFEFE] rounded-lg p-6">
          <p className="text-primary text-xl font-medium">{tCart('orderSummary')}</p>
                <div className="mt-8">
                    <p className="text-base font-semibold text-default_gray flex justify-between items-center mb-2">
                        <span>{tCart('subtotal')}</span>
                        <span className="text-base font-semibold text-gray-600">{total.toFixed(2)} {currency}</span>
                    </p>
                    <p className="text-xl font-semibold text-black flex justify-between items-center">
                        <span>{tCart('total')}</span>
                        <span className="text-xl font-semibold text-black">{subtotal.toFixed(2)} {currency}</span>
                    </p>
                </div>
            </div>

        </div>
    );
};

export default OrderSummary;

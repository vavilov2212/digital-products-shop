'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import {useCartStore, useProductsStore} from "@/stores";
import img_placeholder from "@/assets/img_placeholder.png";
import {DEFAULT_CURRENCY} from "@/constants";
import { useScopedI18n } from '@/locales/client';
import {useRouter} from "next/navigation";
import {ErrorPlaceholder, Input, Spinner} from '@/components';
import {z} from "zod";
import axios from "axios";
import {createSafeMarkup} from "@/utils";

export default function ProductDetails() {
    const { product, loadingCounter, error } = useProductsStore();
    const router = useRouter();
    const tProduct = useScopedI18n('product');
    const [fullName, setFullName] = useState("");
    const [email, setEmail] = useState("");
    const [validationError, setValidationError] = useState({ fullName: "", email: "" });
    const [loading, setLoading] = useState(false);
    const tCommon = useScopedI18n('common');

    if (!product) {
        return <p className="text-lg text-center text-gray-600">{tProduct('notFound')}</p>;
    }

    if (error) {
        return (
            <ErrorPlaceholder/>
        );
    }

    if (loading) {
      return <Spinner />;
    }

    const validationSchema = z.object({
        fullName: z.string().min(1, tCommon('errorFullName')),
        email: z.string().email(tCommon('errorEmail')),
    });

    const validateForm = () => {
        try {
            validationSchema.parse({ fullName, email });
            setValidationError({ fullName: "", email: "" });
            return true;
        } catch (err) {
            if (err instanceof z.ZodError) {
                const errors: { fullName: string, email: string } = { fullName: "", email: "" };
                err.errors.forEach((curr) => {
                    if (curr.path[0] === 'fullName' || curr.path[0] === 'email') {
                        errors[curr.path[0] as 'fullName' | 'email'] = curr.message;
                    }
                });
                setValidationError(errors);
            }
            return false;
        }
    };


    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const isValid = validateForm();
        if (!isValid) return;
        if (product && product.id) {
            try {
                setLoading(true);
                const response = await axios.post('/api/make-order', {
                    product_id: product.productId,
                    face: Number(product.price),
                    email_to: email,
                });
                router.push('/success');
            } catch (error) {
                router.push('/failed');
            } finally {
                setLoading(false);
            }
        }
    };

    const handleInputChange = (field: 'fullName' | 'email', value: string) => {
        if (field === 'fullName') {
            setFullName(value);
        } else {
            setEmail(value);
        }

        setValidationError((prev) => ({
            ...prev,
            [field]: "",
        }));
    };


    return (
        <form onSubmit={handleSubmit} className="flex flex-col justify-center items-center c-md:flex-row c-md:justify-between c-md:items-start c-md:gap-5 c-md:mx-auto md:pt-[20px] md:pb-[20px] c-md:max-w-[824px] lg:max-w-[1024px] xl:max-w-[1224px]">
            <div className="w-full c-md:w-[48%] flex flex-col gap-5 ">
                <div className="relative w-full h-[400px] bg-white rounded-md">
                    <Image
                        src={product?.imageUrl || img_placeholder}
                        alt={product?.label || 'Product image'}
                        unoptimized
                        fill={true}
                        style={{objectFit: product?.imageUrl ? "contain" : "cover"}}
                        className="rounded-md"
                    />
                </div>
                <div className="w-full bg-[#FFFFFF] rounded-md p-[24px] shadow-c-sm mb-3">
                    <div
                        className="text-gray-700"
                        dangerouslySetInnerHTML={createSafeMarkup(product?.description || tProduct('noDescription'))}
                    />
                </div>
            </div>

            <div className="w-full c-md:w-[48%] flex flex-col gap-5">
                <div className="bg-white rounded p-[25px] relative shadow-c-sm flex flex-col gap-3">
                <h4 className="h4 text-primary font-medium ">{product?.label || 'Product Title'}</h4>
                    <p className="flex items-center flex-wrap">
                        <span className="text-default_gray text-base">{product?.currency?.code || DEFAULT_CURRENCY}</span>
                        <span className="text-black text-xl ml-[8px]">{product?.price}</span>
                    </p>
                    <Input
                        type="text"
                        value={fullName}
                        placeholder={tCommon('fullNamePlaceholder')}
                        error={validationError.fullName}
                        onChange={(e) => handleInputChange('fullName', e.target.value)}
                    />
                    <Input
                        type="email"
                        value={email}
                        placeholder={tCommon('emailPlaceholder')}
                        error={validationError.email}
                        onChange={(e) => handleInputChange('email', e.target.value)}
                    />
                </div>
                    <button
                        type="submit"
                        className="w-full h-[44px] md:h-[52px] flex justify-center items-center border border-primary rounded-lg bg-primary text-white"
                    >
                        <span className="text-base sm:text-xl font-semibold">
                            {tProduct('buyNow')}
                        </span>
                    </button>
            </div>
        </form>
    );
}

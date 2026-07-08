'use client';

import React, {useEffect, useMemo} from 'react';
import Image from 'next/image';
import Link from 'next/link';
import type {IProduct} from '@/stores/products-store';
import {useProductsStore} from '@/providers';
import {useSearchStore} from '@/stores';
import {useScopedI18n} from '@/locales/client';
import img_placeholder from "@/assets/img_placeholder.png";
import {DEFAULT_CURRENCY} from "@/constants";

const PAGE_SIZE_OPTIONS = [
    { value: 20, label: "20" },
    { value: 30, label: "30" },
    { value: 50, label: "50" }
];

export default function Products() {
    const products = useProductsStore((state) => state.products);
    const currentPage = useProductsStore((state) => state.currentPage);
    const pageSize = useProductsStore((state) => state.pageSize);
    const setCurrentPage = useProductsStore((state) => state.setCurrentPage);
    const setPageSize = useProductsStore((state) => state.setPageSize);
    const searchTerm = useSearchStore((state) => state.searchTerm);
    const tProducts = useScopedI18n('products');

    useEffect(() => {
        setCurrentPage(1);
    }, [searchTerm, setCurrentPage]);

    const generateListingURL = (product: IProduct) => `/l/${product.productId}`;

    const filteredProducts = useMemo(() => {
        return products
            ? products.filter(product =>
                product.label?.toLowerCase().includes(searchTerm.toLowerCase())
            )
            : [];
    }, [products, searchTerm]);


    const startIndex = (currentPage - 1) * pageSize;
    const paginatedProducts = filteredProducts.slice(startIndex, startIndex + pageSize);
    const totalPages = Math.ceil(filteredProducts.length / pageSize);

    const handleNextPage = () => {
        if (currentPage < totalPages) {
            setCurrentPage(currentPage + 1);
        }
    };


    const handlePrevPage = () => {
        if (currentPage > 1) {
            setCurrentPage(currentPage - 1);
        }
    };

    const handlePageClick = (page: number) => {
        setCurrentPage(page);
    };

    const handlePageSizeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const newSize = Number(e.target.value);
        setPageSize(newSize);
        setCurrentPage(1);
    };

    const pageNumbers = [];
    const totalPageNumbersToShow = 5;

    if (totalPages <= totalPageNumbersToShow) {
        for (let i = 1; i <= totalPages; i++) {
            pageNumbers.push(i);
        }
    } else {
        pageNumbers.push(1);

        if (currentPage > 3) {
            pageNumbers.push('...');
        }

        const startPage = Math.max(2, currentPage - 1);
        const endPage = Math.min(totalPages - 1, currentPage + 1);

        for (let i = startPage; i <= endPage; i++) {
            pageNumbers.push(i);
        }

        if (currentPage < totalPages - 2) {
            pageNumbers.push('...');
        }

        pageNumbers.push(totalPages);
    }

    if (!filteredProducts.length) {
        return <p className="text-lg text-center text-gray-600">{tProducts('notFound')}</p>;
    }

    return (
        <>
            <ul className="grid grid-cols-1 sm:grid-cols-listing_card_2 md:grid-cols-listing_card_3 lg:grid-cols-listing_card_4 xl:grid-cols-listing_card_5 gap-5 justify-center product-list">
                {paginatedProducts.map((product) => (
                    <li key={product.id} className="block w-full min-h-[210px] bg-[#FEFEFE] rounded-lg overflow-hidden cursor-pointer shadow-c-sm">
                        <Link href={generateListingURL(product)} className="product-link">
                                <div className="product-card">
                                    <div className="aspect-w-1 aspect-h-1 relative bg-white border-b border-gray-200">
                                        <Image unoptimized src={product.imageUrl || img_placeholder} alt={product.label} fill={true}
                                               style={{ objectFit: "contain" }} />
                                    </div>
                                    <div className="p-4">
                                        <h3 className="product-title font-semibold">{product.label}</h3>
                                        <p className="text-[14px] ms:text-[16px] leading-4 font-medium text-gray-500 mt-1">
                                            <span>{product.price} {product.currency?.code || DEFAULT_CURRENCY}</span>
                                        </p>
                                    </div>
                                </div>
                        </Link>
                    </li>
                ))}
            </ul>
            <div className="flex justify-center mt-8 items-center space-x-2">
                <button
                    onClick={handlePrevPage}
                    disabled={currentPage === 1}
                    className={`px-3 py-2 rounded-full transition-colors ${
                        currentPage === 1 ? 'bg-gray-200 text-gray-400 cursor-not-allowed' : 'bg-gray-300 text-gray-600 hover:bg-gray-400'
                    }`}
                >
                    &larr;
                </button>

                {pageNumbers.map((page, index) => (
                    typeof page === 'number' ? (
                        <button
                            key={index}
                            onClick={() => handlePageClick(page)}
                            className={`w-10 h-10 flex items-center justify-center rounded-lg transition-colors ${
                                currentPage === page ? 'bg-black text-white' : 'bg-gray-300 text-gray-600 hover:bg-gray-400'
                            }`}
                        >
                            {page}
                        </button>
                    ) : (
                        <span key={index}
                              className="w-10 h-10 flex items-center justify-center rounded-lg bg-gray-300">...</span>
                    )
                ))}

                <button
                    onClick={handleNextPage}
                    disabled={currentPage === totalPages}
                    className={`px-3 py-2 rounded-full transition-colors ${
                        currentPage === totalPages ? 'bg-gray-200 text-gray-400 cursor-not-allowed' : 'bg-gray-300 text-gray-600 hover:bg-gray-400'
                    }`}
                >
                    &rarr;
                </button>
                <div className="ml-6 relative inline-block cursor-pointer">
                    <select
                        value={pageSize}
                        onChange={handlePageSizeChange}
                        className="cursor-pointer appearance-none border pr-8 rounded-lg bg-white shadow focus:outline-none focus:ring-2 focus:ring-black focus:border-black"
                    >
                        {PAGE_SIZE_OPTIONS.map((option) => (
                            <option key={option.value} value={option.value}>
                                {option.label}
                            </option>
                        ))}
                    </select>
                </div>
            </div>
        </>
    );
}
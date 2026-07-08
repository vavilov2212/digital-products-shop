'use client';

import React from 'react';
import Link from 'next/link';
import SearchBox from '../SearchBox/SearchBox';
import { useSearchStore } from '@/stores';
import {Logo} from "@/components";
import type { ICategory } from '@/stores/products-store';

interface DrawerProps {
    categories?: ICategory[];
    onClose: () => void;
}

const Drawer: React.FC<DrawerProps> = ({ categories = [], onClose }) => {
    const setSearchTerm = useSearchStore((state) => state.setSearchTerm);

    return (
        <div className="fixed inset-0 z-50 bg-white w-[80vw] sm:w-[300px] shadow-lg transition-transform duration-500 transform translate-x-0">
            <div className="flex justify-between items-center p-4 border-b border-gray-200">
                <Logo location={"drawer"}/>
                <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
                    <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="h-6 w-6"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                    >
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="2"
                            d="M6 18L18 6M6 6l12 12"
                        />
                    </svg>
                </button>
            </div>
            <div className="p-4">
                <div className="pb-4">
                    <SearchBox onSearch={(value: string) => setSearchTerm(value)} />
                </div>
                <div>
                    {categories.length > 0 && (
                        categories.map((category) => (
                            <Link key={category.id} href={`/category/${category.categoryId}`} passHref>
                                <div className="w-full h-12 flex items-center cursor-pointer hover:bg-gray-100 mb-1 px-4" onClick={onClose} >
                                    <p className="text-sm font-semibold text-gray-700">{category.name}</p>
                                </div>
                            </Link>
                        ))
                    )}
                </div>
            </div>
        </div>
    );
};

export default Drawer;

'use client';

import React, { useState } from 'react';
import { useSearchStore } from '@/stores';
import Drawer from './Drawer';
import OutsideClickHandler from 'react-outside-click-handler';
import { Logo, StoreButton, SearchBox } from "@/components";
import { usePathname } from "next/navigation";
import type { ICategory } from '@/stores/products-store';

interface HeaderProps {
    categories?: ICategory[];
}

const Header = ({ categories = [] }: HeaderProps) => {
    const [isDrawerOpen, setIsDrawerOpen] = useState(false);
    const setSearchTerm = useSearchStore((state) => state.setSearchTerm);

    const pathname = usePathname();
    const categoryId = pathname.split('/').pop();

    const toggleDrawer = () => {
        setIsDrawerOpen(!isDrawerOpen);
    };

    return (
        <header>
            <div className="hidden md:block bg-white shadow-c-sm">
                <div className="flex justify-between items-center py-2 px-[25px] 2xl:px-[10%]">
                    <div className="flex items-center">
                        <Logo location="header"/>
                    </div>
                    <div className="flex items-center gap-2">
                        <StoreButton/>
                        {/*<CartButton />*/}
                    </div>
                </div>

                <div className="flex justify-between items-center px-[25px] 2xl:px-[10%] pb-4 pt-2">
                    <div className="flex gap-4 flex-wrap">
                        {categories.length > 0 && (
                            categories.map((category) => (
                                <a
                                    key={category.categoryId}
                                    href={`/category/${category.categoryId}`}
                                    className={`text-sm transition-colors ${
                                        categoryId === category.categoryId
                                            ? 'text-black font-bold'
                                            : 'text-gray-500 hover:text-black hover:font-semibold'
                                    }`}
                                >
                                    {category.name}
                                </a>
                            ))
                        )}
                    </div>
                    <SearchBox onSearch={value => setSearchTerm(value)}/>
                </div>
            </div>
            <div className="md:hidden bg-white shadow-c-sm">
                <div className="flex justify-between items-center px-[16px] xs:px-[35px] py-2">
                    <button onClick={toggleDrawer}>
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            className="h-6 w-6"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="black"
                        >
                        <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth="2"
                                d="M4 6h16M4 12h16M4 18h16"
                            />
                        </svg>
                    </button>
                    <div className="flex flex-row gap-2">
                        <StoreButton />
                        {/*<CartButton />*/}
                    </div>
                </div>
                {isDrawerOpen && (
                    <OutsideClickHandler onOutsideClick={toggleDrawer}>
                        <Drawer categories={categories} onClose={toggleDrawer} />
                    </OutsideClickHandler>
                )}
            </div>
        </header>
    );
};

export default Header;

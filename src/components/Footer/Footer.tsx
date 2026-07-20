'use client';

import React, { useState } from 'react';
import { useScopedI18n } from '@/locales/client';
import { Logo } from "@/components";
import FooterLink from "@/components/Footer/child/FooterLink";
import type { ICategory } from '@/stores/products-store';

interface FooterProps {
    categories?: ICategory[];
}

const Footer = ({ categories = [] }: FooterProps) => {
    const [isSeeAllCategories, setIsSeeAllCategories] = useState(false);
    const tFooter = useScopedI18n('footer');

    const renderCategories = () => (
        <>
            <p className="text-base md:text-lg text-white font-semibold pb-4">{tFooter('categoriesList')}</p>
            {categories.slice(0, 3).map((category) => (
                <div key={category.id}>
                    <FooterLink href={`/category/${category.categoryId}`} text={category.name} />
                </div>
            ))}
            {categories.length > 3 && (
                <>
                    <div className="mb-4">
                        <button
                            className="text-xs text-gray-200 font-semibold py-[7px] flex justify-between items-center cursor-pointer"
                            onClick={() => setIsSeeAllCategories(!isSeeAllCategories)}
                        >
                            <span className="mr-3 text-left text-gray-200">{tFooter('categoriesAll')}</span>
                            <span className={`transform transition-transform duration-300 ${isSeeAllCategories ? 'rotate-180' : ''}`}>
                                <svg
                                    width="12"
                                    height="8"
                                    viewBox="0 0 12 8"
                                    fill="white"
                                    xmlns="http://www.w3.org/2000/svg"
                                >
                                    <path d="M10.9997 1.17019C10.8123 0.983936 10.5589 0.879395 10.2947 0.879395C10.0305 0.879395 9.77707 0.983936 9.5897 1.17019L5.9997 4.71019L2.4597 1.17019C2.27234 0.983936 2.01889 0.879395 1.7547 0.879395C1.49052 0.879395 1.23707 0.983936 1.0497 1.17019C0.955976 1.26315 0.881582 1.37375 0.830813 1.49561C0.780044 1.61747 0.753906 1.74818 0.753906 1.88019C0.753906 2.0122 0.780044 2.1429 0.830813 2.26476C0.881582 2.38662 0.955976 2.49722 1.0497 2.59019L5.2897 6.83019C5.38267 6.92392 5.49327 6.99831 5.61513 7.04908C5.73699 7.09985 5.86769 7.12599 5.9997 7.12599C6.13172 7.12599 6.26242 7.09985 6.38428 7.04908C6.50614 6.99831 6.61674 6.92392 6.7097 6.83019L10.9997 2.59019C11.0934 2.49722 11.1678 2.38662 11.2186 2.26476C11.2694 2.1429 11.2955 2.0122 11.2955 1.88019C11.2955 1.74818 11.2694 1.61747 11.2186 1.49561C11.1678 1.37375 11.0934 1.26315 10.9997 1.17019Z" />
                                </svg>
                            </span>
                        </button>
                    </div>
                    {isSeeAllCategories && (
                        <div>
                            {categories.slice(3).map((category) => (
                                <div key={category.id}>
                                    <FooterLink href={`/category/${category.categoryId}`} text={category.name} />
                                </div>
                            ))}
                        </div>
                    )}
                </>
            )}
        </>
    );

    return (
        <div className="w-full h-full py-4 px-6 grid grid-cols-1 sm:grid-cols-1 lg:grid-cols-5 gap-5 border-b border-[rgba(150, 150, 150, 0.5)]">
            <div className="md:col-span-1">
                <Logo location="footer" />
            </div>

            <div className="md:col-span-2 flex flex-col sm:flex-col lg:flex-row gap-4 lg:gap-16">
                {categories.length > 0 && (
                    <div className="md:col-span-1">
                        {renderCategories()}
                    </div>
                )}
                <div className="md:col-span-1">
                    <p className="text-base md:text-lg font-semibold pb-4 text-white">{tFooter('links.sectionTitle')}</p>
                    <FooterLink href="/order-procedure" text={tFooter('links.orderProcedure')} />
                    <FooterLink href="/return-policy" text={tFooter('links.returnPolicy')} />
                    <FooterLink href="/personal-data" text={tFooter('links.personalData')} />
                    <FooterLink href="/contacts" text={tFooter('links.contacts')} />
                </div>
            </div>

            <div className="md:col-span-2">
                <p className="text-base md:text-lg font-semibold pb-4 text-white">{tFooter('information')}</p>
                <p className="text-[#4F4F4F] text-sm">{tFooter('informationTextPart1')}</p>
                <p className="text-[#4F4F4F] text-sm mt-4">{tFooter('informationTextPart2')}</p>
            </div>
        </div>
    );
};

export default Footer;

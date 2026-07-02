import React from 'react';
import Link from 'next/link';

interface FooterLinkProps {
    href: string;
    text: string;
}

const FooterLink: React.FC<FooterLinkProps> = ({ href, text }) => {
    return (
        <Link
            href={href}
            className="block pb-4 text-[#838383] cursor-pointer transition duration-300 hover:text-gray-200 text-left break-words"
        >
            {text}
        </Link>
    );
};

export default FooterLink;

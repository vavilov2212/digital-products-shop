'use client';

import React from 'react';
import Image from 'next/image';
import Link from "next/link";

interface LogoProps {
    location: 'header' | 'footer' | 'drawer';
}

const Logo: React.FC<LogoProps> = ({location}) => {
    const logoConfig = {
        header: {
            src: '/wilma_logo_dark.svg',
            width: 160,
            height: 40,
            alt: 'Header logo',
        },
        drawer: {
            src: '/wilma_graph_logo_dark.svg',
            width: 24,
            height: 24,
            alt: 'Drawer logo',
        },
        footer: {
            src: '/wilma_logo_light.svg',
            width: 160,
            height: 40,
            alt: 'Footer logo',
        },
    };

    const {src, width, height, alt} = logoConfig[location];

    return (
        <a href="/">
            <Image
                priority
                src={src}
                alt={alt}
                width={width}
                height={height}
                className="object-contain"
            />
        </a>
    );
};

export default Logo;

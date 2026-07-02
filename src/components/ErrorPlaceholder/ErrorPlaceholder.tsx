import React from 'react';
import Image from 'next/image';
import warningSign from '@/assets/warning_sign.png';

interface ErrorPlaceholderProps {
    message?: string;
}

const ErrorPlaceholder: React.FC<ErrorPlaceholderProps> = ({ message = "Something went wrong" }) => {
    return (
        <div className="mt-8 w-full md:w-[600px] min-h-[300px] py-10 px-20 bg-white shadow-c-sm flex flex-col justify-center items-center mx-auto">
            <Image
                src={warningSign}
                alt="Warning Sign"
                unoptimized
                width={120}
                height={120}
                className="mb-4"
            />
            <p className="text-lg text-center text-black">{message}</p>
        </div>
    );
};

export default ErrorPlaceholder;

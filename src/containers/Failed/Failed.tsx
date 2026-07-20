'use client'

import Image from 'next/image';
import failedIcon from '@/assets/failed.png';
import { useRouter } from 'next/navigation';
import { useScopedI18n } from '@/locales/client';

const FailedUI = () => {
    const router = useRouter();
    const tFailed = useScopedI18n('failed');
    const tCommon = useScopedI18n('common');
    return (
        <div className="mt-8 w-full md:w-[600px] min-h-[300px] py-10 px-20 bg-white shadow-c-sm flex flex-col justify-center items-center mx-auto">
            <Image
                src={failedIcon}
                unoptimized
                alt="Order Failed"
                width={120}
                height={120}
                className="mb-4"
            />
            <p className="text-lg text-center text-gray-600">{tFailed('orderCreationFailed')}</p>
            <button
                onClick={() => router.push('/')}
                className="mt-4 px-4 py-2 bg-primary text-white text-lg rounded-lg"
            >
                {tCommon('goToStore')}
            </button>
        </div>
    );
};

export default FailedUI;

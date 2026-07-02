import Image from 'next/image';
import ErrorPlaceholder from "../ErrorPlaceholder/ErrorPlaceholder";

const FooterCopyrightAndPayments = () => (
    <div className="flex flex-col md:flex-row justify-between items-start md:items-center p-4 text-sm text-default_gray mr-4">
        <p>{`© ${new Date().getFullYear()} Wilma Digital. All rights reserved`}</p>
        <div className="flex space-x-4 mt-4 md:mt-0">
            <Image
                unoptimized
                src="/mir.svg"
                alt="Mir"
                width={60}
                height={20}
            />
            <Image
                unoptimized
                src="/visa.svg"
                alt="Visa"
                width={60}
                height={20}
            />
            <Image
                unoptimized
                src="/mastercard.svg"
                alt="Mastercard"
                width={100}
                height={20}
            />
        </div>
    </div>
);

export default FooterCopyrightAndPayments;

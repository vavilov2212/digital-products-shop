import {SuccessUI} from "@/containers";
import {setStaticParamsLocale} from 'next-international/server';

export const revalidate = 86400;

export default async function SuccessPage({ params: { locale } }: { params: { locale: string } }) {
    setStaticParamsLocale(locale);
    return (
        <SuccessUI/>
    );
}

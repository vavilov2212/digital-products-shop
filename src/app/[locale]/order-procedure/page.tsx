import {OrderProcedureUI} from "@/containers";
import {setStaticParamsLocale} from 'next-international/server';

export const revalidate = 86400;

export default async function OrderProcedure({ params: { locale } }: { params: { locale: string } }) {
    setStaticParamsLocale(locale);
    return (
        <OrderProcedureUI/>
    );
}

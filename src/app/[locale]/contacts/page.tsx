import {ContactsUI} from "@/containers";
import {setStaticParamsLocale} from 'next-international/server';

export const revalidate = 86400;

export default async function Contacts({ params: { locale } }: { params: { locale: string } }) {
    setStaticParamsLocale(locale);
    return <ContactsUI/>
}

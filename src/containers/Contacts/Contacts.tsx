import React from 'react';
import {LegalDocumentsContentLayout} from "@/components";

const Contacts = () => {
    return (
        <LegalDocumentsContentLayout title="Контактная информация">
            <h2 className="mb-6 text-center text-xl">
                Компания свободной экономической зоны «ВИЛМА-ФЗКО»
            </h2>
            <p className="mb-4">
                International name: WILMA - FZCO
            </p>
            <p className="mb-4">
                ИНН: 9909664710
            </p>
            <p className="mb-4">
                Дата постановки на учет: 15.01.2024 ИФНС №3 по г. Москве
            </p>
            <p className="mb-4">
                КПП: 770387001
            </p>
            <p className="mb-4">
                Адрес местонахождения: AL DIYAR, OFFICE 3-84 Al Wasl Dubai, United Arab Emirates
            </p>
            <p className="mb-4">
                Email: <a href="mailto:wilma@exscudo.com" className="text-blue-500">wilma@exscudo.com</a>
            </p>
        </LegalDocumentsContentLayout>
    );
};

export default Contacts;

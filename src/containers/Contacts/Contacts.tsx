import React from 'react';
import {LegalDocumentsContentLayout} from "@/components";
import {getScopedI18n} from '@/locales/server';

const Contacts = async () => {
    const t = await getScopedI18n('legal.contacts');

    return (
        <LegalDocumentsContentLayout title={t('title')}>
            <h2 className="mb-6 text-center text-xl">
                {t('companyName')}
            </h2>
            <p className="mb-4">
                {t('emailLabel')}: <a href={`mailto:${t('email')}`} className="text-blue-500">{t('email')}</a>
            </p>
        </LegalDocumentsContentLayout>
    );
};

export default Contacts;

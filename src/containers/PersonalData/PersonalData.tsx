import React from 'react';
import {LegalDocumentsContentLayout} from "@/components";
import {getScopedI18n} from '@/locales/server';

const PersonalData = async () => {
    const t = await getScopedI18n('legal.personalData');

    return (
        <LegalDocumentsContentLayout title={t('title')}>
            <p className="mb-6">{t('intro')}</p>
            <ul className="list-disc list-inside mb-6">
                <li>{t('purposeItem1')}</li>
                <li>{t('purposeItem2')}</li>
                <li>{t('purposeItem3')}</li>
                <li>{t('purposeItem4')}</li>
            </ul>
            <p className="mb-4">{t('dataIntro')}</p>
            <ul className="list-disc list-inside mb-6">
                <li>{t('dataItem1')}</li>
                <li>{t('dataItem2')}</li>
                <li>{t('dataItem3')}</li>
            </ul>
            <p className="mb-4">{t('storageParagraph')}</p>
            <p className="mb-4">{t('sharingIntro')}</p>
            <ul className="list-disc list-inside mb-4">
                <li>{t('sharingItem1')}</li>
                <li>{t('sharingItem2')}</li>
            </ul>
            <p className="mb-4">{t('changesParagraph')}</p>
        </LegalDocumentsContentLayout>
    );
};

export default PersonalData;

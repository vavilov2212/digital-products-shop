import React from 'react';
import {LegalDocumentsContentLayout} from "@/components";
import {getScopedI18n} from '@/locales/server';

const ReturnPolicy = async () => {
    const t = await getScopedI18n('legal.returnPolicy');

    return (
        <LegalDocumentsContentLayout title={t('title')}>
            <h2 className="text-m mb-6 text-center">{t('conditionsHeading')}</h2>
            <p className="mb-4">{t('intro')}</p>
            <ul className="list-disc list-inside mb-4">
                <li>{t('qualityItem1')}</li>
                <li>{t('qualityItem2')}</li>
            </ul>
            <p className="mb-4">
                {t('contactBeforeEmail')} <a href="mailto:support@digitalproductsshop.com" className="text-blue-500">support@digitalproductsshop.com</a>{t('contactAfterEmail')}
            </p>
            <ul className="list-decimal list-inside mb-4">
                <li>{t('resolutionItem1')}</li>
                <li>{t('resolutionItem2')}</li>
                <li>{t('resolutionItem3')}</li>
            </ul>
            <p className="mb-4">{t('closingParagraph')}</p>
        </LegalDocumentsContentLayout>
    );
};

export default ReturnPolicy;

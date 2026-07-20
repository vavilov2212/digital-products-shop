import React from 'react';
import {LegalDocumentsContentLayout} from "@/components";
import {getScopedI18n} from '@/locales/server';

const OrderProcedure = async () => {
    const t = await getScopedI18n('legal.orderProcedure');

    return (
        <LegalDocumentsContentLayout title={t('title')}>
            <p className="mb-4 text-center">{t('subtitle')}</p>
            <h2 className="text-xl font-semibold mt-6 mb-4 text-center">{t('orderingHeading')}</h2>
            <p className="mb-4">{t('orderingParagraph1')}</p>
            <p className="mb-4">{t('orderingParagraph2')}</p>
            <p className="mb-4">{t('orderingParagraph3')}</p>
            <p className="mb-4">{t('orderingParagraph4')}</p>
            <p className="mb-4">{t('orderingParagraph5')}</p>
            <h2 className="text-xl font-semibold mt-6 mb-4 text-center">{t('paymentHeading')}</h2>
            <p className="mb-4">{t('paymentParagraph1')}</p>
            <p className="mb-4">{t('paymentParagraph2')}</p>
            <p className="mb-4">{t('paymentParagraph3')}</p>
            <p className="mb-4">{t('paymentParagraph4')}</p>
        </LegalDocumentsContentLayout>
    );
};

export default OrderProcedure;

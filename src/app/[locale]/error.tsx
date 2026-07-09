'use client';

import { ErrorPlaceholder } from '@/components';
import { useScopedI18n } from '@/locales/client';

// Error boundary for all [locale] pages. Replaces the per-page
// try/catch → <ErrorPlaceholder> pattern removed with the ISR conversion:
// pages now throw so failed revalidations keep the stale cached page,
// and only genuinely uncached error renders land here.
export default function ErrorBoundary() {
  const tCommon = useScopedI18n('common');

  return <ErrorPlaceholder message={tCommon('somethingWentWrong')} />;
}

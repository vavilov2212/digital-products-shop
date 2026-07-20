import { createI18nClient } from 'next-international/client';

export const {
  useI18n,
  useScopedI18n,
  I18nProviderClient,
  useChangeLocale,
  defineLocale,
  useCurrentLocale,
} = createI18nClient({
  en: async () => {
    return import('./en');
  },
  ru: async () => {
    return import('./ru');
  },
});

export type ScopedTranslations<Scope extends Parameters<typeof useScopedI18n>[0]> = ReturnType<
  typeof useScopedI18n<Scope>
>;

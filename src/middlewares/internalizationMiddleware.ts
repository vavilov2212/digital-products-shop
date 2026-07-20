import { createI18nMiddleware } from 'next-international/middleware';
import { i18n } from '@/constants';
import { NextRequest } from 'next/server';

export type Locale = (typeof i18nConfig)['locales'][number];

export const i18nConfig: Parameters<typeof createI18nMiddleware>[0] = {
  locales: i18n.locales,
  defaultLocale: i18n.defaultLocale,
  urlMappingStrategy: 'rewrite',
  resolveLocaleFromRequest: () => i18n.defaultLocale,
} as const;

const I18nMiddleware = createI18nMiddleware(i18nConfig);

// this middleware must be last of chain middlewares
export function internalizationMiddleware() {
  return async (request: NextRequest) => {
    const response = I18nMiddleware(request);

    /*
     * Since I18nMiddleware ignores any cookies that was set above in the chain,
     * we need to set them here
     * https://github.com/QuiiBz/next-international/issues/341#issuecomment-2358697292
     */
    request.cookies.getAll().forEach(({name, value}) => {
      response.cookies.set(name, value);
    })

    return response;
  };
}

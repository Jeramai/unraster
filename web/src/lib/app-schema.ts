import { CONTENT } from '@/lib/i18n/content';
import { HTML_LANG, type Language } from '@/lib/i18n/locales';
import { pagePath } from '@/lib/i18n/paths';
import { UI } from '@/lib/i18n/ui';
import type { UiKey } from '@/lib/i18n/ui/en';
import { PLANS } from '@/lib/pro';
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL, SOURCE_URL } from '@/lib/site';

const BILLING: Partial<Record<UiKey, string>> = { perYear: 'P1Y', perMonth: 'P1M' };

export function appSchema(language: Language) {
  const ui = UI[language];
  return {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: SITE_NAME,
    url: `${SITE_URL}${pagePath(language, 'home')}`,
    description: language === 'en' ? SITE_DESCRIPTION : CONTENT[language].description,
    inLanguage: HTML_LANG[language],
    applicationCategory: 'DesignApplication',
    operatingSystem: 'Any',
    browserRequirements: 'Requires JavaScript and WebAssembly',
    isAccessibleForFree: true,
    sameAs: [SOURCE_URL, 'https://www.saashub.com/unraster'],
    offers: [
      { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
      ...PLANS.map((plan) => {
        const price = plan.price.replace(/^\$/, '');
        const billingDuration = plan.per ? BILLING[plan.per] : undefined;
        const period = billingDuration
          ? { priceSpecification: { '@type': 'UnitPriceSpecification', price, priceCurrency: 'USD', billingDuration } }
          : {};
        return { '@type': 'Offer', name: `Pro ${ui[plan.name]}`, price, priceCurrency: 'USD', ...period };
      }),
    ],
  };
}

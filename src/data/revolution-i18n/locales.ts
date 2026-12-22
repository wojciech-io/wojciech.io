/**
 * Languages of the /revolution/ preview. The order is the order of the language list in the page.
 * `review` says who has read the table: `voice` is written to the tone-of-voice spec and checked by the
 * author, `machine-draft` still needs a native speaker. A draft table is only linked from inside /revolution/.
 */
export type PreviewLocaleKey = 'en' | 'pl' | 'de' | 'es' | 'it' | 'dk' | 'no' | 'jp' | 'ar';

export interface PreviewLocale {
  key: PreviewLocaleKey;
  /** Two-letter code shown in the language list. */
  code: string;
  /** Name in its own language. */
  name: string;
  htmlLang: string;
  hreflang: string;
  dir: 'ltr' | 'rtl';
  review: 'source' | 'voice' | 'machine-draft';
  /** True where numbers are normally written as digits and dates are ordered differently ("six" -> 6, "6 December" -> 12月6日), so a translation may hold digits the English spells out. */
  extraDigits?: boolean;
}

export const PREVIEW_LOCALES: readonly PreviewLocale[] = [
  { key: 'en', code: 'EN', name: 'English', htmlLang: 'en', hreflang: 'en', dir: 'ltr', review: 'source' },
  { key: 'pl', code: 'PL', name: 'Polski', htmlLang: 'pl', hreflang: 'pl', dir: 'ltr', review: 'voice' },
  { key: 'de', code: 'DE', name: 'Deutsch', htmlLang: 'de-DE', hreflang: 'de-DE', dir: 'ltr', review: 'machine-draft' },
  { key: 'es', code: 'ES', name: 'Español', htmlLang: 'es-ES', hreflang: 'es-ES', dir: 'ltr', review: 'machine-draft' },
  { key: 'it', code: 'IT', name: 'Italiano', htmlLang: 'it-IT', hreflang: 'it-IT', dir: 'ltr', review: 'machine-draft' },
  { key: 'dk', code: 'DK', name: 'Dansk', htmlLang: 'da-DK', hreflang: 'da-DK', dir: 'ltr', review: 'machine-draft' },
  { key: 'no', code: 'NO', name: 'Norsk', htmlLang: 'nb-NO', hreflang: 'nb-NO', dir: 'ltr', review: 'machine-draft' },
  { key: 'jp', code: 'JP', name: '日本語', htmlLang: 'ja-JP', hreflang: 'ja-JP', dir: 'ltr', review: 'machine-draft', extraDigits: true },
  { key: 'ar', code: 'AR', name: 'العربية', htmlLang: 'ar', hreflang: 'ar', dir: 'rtl', review: 'machine-draft', extraDigits: true },
];

export const TRANSLATED_LOCALES = PREVIEW_LOCALES.filter((l) => l.key !== 'en');

/**
 * Preview pages that go through the translation build: every page of the preview.
 */
export const TRANSLATED_PAGES: readonly string[] = [
  '404.html',
  'index.html',
  'about.html',
  'app.html',
  'cases.html',
  'contact.html',
  'cookies.html',
  'gtm.html',
  'growth.html',
  'marketing.html',
  'insight.html',
  'insights.html',
  'library.html',
  'newsletter.html',
  'privacy.html',
  'solutions.html',
  'stack.html',
  'solutions/ad-budget-leaks.html',
  'solutions/crm-is-a-mess.html',
  'solutions/funnel-drops.html',
  'solutions/internal-tool.html',
  'solutions/leads-go-cold.html',
  'solutions/nobody-trusts-the-number.html',
  'apps/vetta.html',
  'apps/unisono.html',
  'apps/eligo.html',
  'apps/tack.html',
  'insights/ai-review-before-crm-write.html',
  'insights/dashboard-with-late-data.html',
  'insights/evaluate-ai-search-visibility.html',
  'insights/find-ecommerce-friction.html',
  'insights/keep-ownership-through-handoffs.html',
  'insights/measure-mature-cohorts.html',
  'insights/overlap-safe-email-audiences.html',
  'work/city-of-lodz.html',
  'work/codilime.html',
  'work/ecommerce-funnel-diagnosis.html',
  'work/form-to-crm-handoff.html',
  'work/getresponse.html',
  'work/gi-group.html',
  'work/industry-landing-pages.html',
  'work/lcdnikp.html',
  'work/lifecycle-intervention-design.html',
  'work/lilla-house.html',
  'work/marquard-media.html',
  'work/mbank.html',
  'work/moliera2.html',
  'work/multichannel-data-engine.html',
  'work/saas-website-rebuild.html',
  'work/sentione.html',
  'work/tekhuset.html',
  'work/tool-cost-ledger.html',
  'work/website-migration.html',
  'work/webwave.html',
];

/**
 * A script of the preview that misbehaves in one language is patched in a per-language copy, written to
 * `assets/i18n/<name>.<lang>.js` at build time, with the page pointed at the copy. The shared file is never
 * edited. A test fails when `find` is no longer in the file.
 */
export interface ScriptPatch {
  file: string;
  find: string;
  replace: string;
}

export const SCRIPT_PATCHES: Partial<Record<PreviewLocaleKey, ScriptPatch[]>> = {};

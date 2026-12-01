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
}

export const PREVIEW_LOCALES: readonly PreviewLocale[] = [
  { key: 'en', code: 'EN', name: 'English', htmlLang: 'en', hreflang: 'en', dir: 'ltr', review: 'source' },
  { key: 'pl', code: 'PL', name: 'Polski', htmlLang: 'pl', hreflang: 'pl', dir: 'ltr', review: 'voice' },
  { key: 'de', code: 'DE', name: 'Deutsch', htmlLang: 'de-DE', hreflang: 'de-DE', dir: 'ltr', review: 'machine-draft' },
  { key: 'es', code: 'ES', name: 'Español', htmlLang: 'es-ES', hreflang: 'es-ES', dir: 'ltr', review: 'machine-draft' },
  { key: 'it', code: 'IT', name: 'Italiano', htmlLang: 'it-IT', hreflang: 'it-IT', dir: 'ltr', review: 'machine-draft' },
  { key: 'dk', code: 'DK', name: 'Dansk', htmlLang: 'da-DK', hreflang: 'da-DK', dir: 'ltr', review: 'machine-draft' },
  { key: 'no', code: 'NO', name: 'Norsk', htmlLang: 'nb-NO', hreflang: 'nb-NO', dir: 'ltr', review: 'machine-draft' },
  { key: 'jp', code: 'JP', name: '日本語', htmlLang: 'ja-JP', hreflang: 'ja-JP', dir: 'ltr', review: 'machine-draft' },
  { key: 'ar', code: 'AR', name: 'العربية', htmlLang: 'ar', hreflang: 'ar', dir: 'rtl', review: 'machine-draft' },
];

export const TRANSLATED_LOCALES = PREVIEW_LOCALES.filter((l) => l.key !== 'en');

/** Preview pages that go through the translation build. Others stay English. */
export const TRANSLATED_PAGES: readonly string[] = ['index.html'];

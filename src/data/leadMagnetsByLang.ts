// The languages the download pages exist in besides English, and the words of the page around them.
import { LEAD_MAGNETS_PL } from './leadMagnets-pl';
import type { LeadMagnet } from './leadMagnets';

export const MAGNETS_BY_LANG: Record<Exclude<MagnetLang, 'en'>, LeadMagnet[]> = { pl: LEAD_MAGNETS_PL };

export type MagnetLang = 'en' | 'pl';

export interface MagnetUi {
  htmlLang: string;
  ogLocale: string;
  /** Locale of the dates. */
  dates: string;
  home: string;
  resources: string;
  /** In front of the date. */
  free: string;
  gets: string;
  getFiles: string;
  files: string;
  gateText: string;
  email: string;
  placeholder: string;
  honeypot: string;
  /** Before the name, before the terms, between the two links, after them. */
  consent: [string, string, string, string];
  terms: string;
  termsHref: string;
  privacy: string;
  privacyHref: string;
  open: string;
  downloads: string;
  confirm: string;
  more: string;
  allProblems: string;
  /** Names of the kinds of related pages; a kind that is missing keeps its English name. */
  kinds: Record<string, string>;
  badEmail: string;
  noConsent: string;
  sending: string;
  failed: string;
}

export const MAGNET_UI: Record<MagnetLang, MagnetUi> = {
  en: {
    htmlLang: 'en',
    ogLocale: 'en_US',
    dates: 'en-GB',
    home: 'Home',
    resources: 'Resources',
    free: 'Free. Updated',
    gets: 'What you get',
    getFiles: 'Get the files',
    files: 'Files',
    gateText: 'Join AI Espresso, my weekday newsletter, and the downloads open on this page.',
    email: 'Email address',
    placeholder: 'you@company.com',
    honeypot: 'Leave this field empty',
    consent: ['I agree to receive the AI Espresso newsletter by email from', 'and accept the', 'and', 'Unsubscribe anytime.'],
    terms: 'Terms',
    termsHref: '/terms/',
    privacy: 'Privacy policy',
    privacyHref: '/privacy/',
    open: 'Open the downloads',
    downloads: 'Downloads',
    confirm: 'One more step: confirm your email from the message I just sent, so the newsletter reaches you.',
    more: 'More on this problem',
    allProblems: 'The six revenue problems I fix',
    kinds: {},
    badEmail: 'Please enter a valid email address.',
    noConsent: 'Please tick the consent box. It is required to send you the newsletter.',
    sending: 'Sending...',
    failed: 'Something went wrong. Try again.',
  },
  pl: {
    htmlLang: 'pl',
    ogLocale: 'pl_PL',
    dates: 'pl-PL',
    home: 'Strona główna',
    resources: 'Materiały',
    free: 'Za darmo. Ostatnia zmiana:',
    gets: 'Co dostajesz',
    getFiles: 'Pobierz pliki',
    files: 'Pliki',
    gateText: 'Zapisz się na AI Espresso, mój newsletter wysyłany w dni robocze, a pliki pojawią się na tej stronie.',
    email: 'Adres e-mail',
    placeholder: 'ty@firma.pl',
    honeypot: 'Zostaw to pole puste',
    consent: ['Zgadzam się, żeby', 'wysyłał mi mailem newsletter AI Espresso. Akceptuję', 'i', 'Wypisujesz się, kiedy chcesz.'],
    terms: 'regulamin',
    termsHref: '/pl/regulamin/',
    privacy: 'politykę prywatności',
    privacyHref: '/pl/privacy/',
    open: 'Otwórz pliki',
    downloads: 'Pliki do pobrania',
    confirm: 'Jeszcze jeden krok: potwierdź adres w wiadomości, którą właśnie wysłałem, żeby newsletter do ciebie docierał.',
    more: 'Więcej o tym problemie',
    allProblems: 'Sześć problemów, które naprawiam',
    kinds: { Case: 'Projekt', Problem: 'Problem', Article: 'Artykuł', Service: 'Usługa', 'All problems': 'Wszystkie problemy' },
    badEmail: 'Wpisz poprawny adres e-mail.',
    noConsent: 'Zaznacz zgodę. Bez niej nie mogę wysłać ci newslettera.',
    sending: 'Wysyłam...',
    failed: 'Coś poszło nie tak. Spróbuj jeszcze raz.',
  },
};

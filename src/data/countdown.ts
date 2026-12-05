/* One source of truth for the countdown bar. The Astro bar (AnnouncementBar.astro, every page that
   uses Layout.astro, including the localised homes) renders from this file. The static home bar in
   public/revolution/index.html cannot import it, so it carries the same values as data-* attributes
   and src/__tests__/countdown.test.ts fails if they drift. After the date every bar hides itself,
   so nothing needs a follow-up deploy. */

/** 10 December 2026, 12:00 in Berlin (CET, UTC+1) = 11:00 UTC. */
export const COUNTDOWN_TARGET = '2026-12-10T12:00:00+01:00';

/** Name of what happens on that date, English, as the static home bar carries it. Every language has
    its own in COUNTDOWN_COPY[locale].event. When the English name changes, change data-event and the
    .cdb__ev text in public/revolution/index.html too (the test says so). */
export const COUNTDOWN_EVENT = 'Revolution';

/** localStorage flag for a dismissed bar. A new date or event gets a new key, so people who
    dismissed an earlier bar see the new one. The bar that only gave the date was
    'wio-countdown-2026-12-06', the one for 6 December 2026 'wio-countdown-2026-12-06-revolution'. */
export const COUNTDOWN_STORAGE_KEY = 'wio-countdown-2026-12-10-revolution';

type Copy = {
  /** Name of the landmark, read by screen readers. */
  label: string;
  /** Name of what happens on that date. A teaser: the name and the time, nothing about the content. */
  event: string;
  /** Date and time, as long as it needs to be on a wide screen. */
  date: string;
  /** The same on a phone. */
  dateShort: string;
  /** Sentence a screen reader gets before the time left. */
  sr: string;
  /** Unit marks next to the digits: days, hours, minutes, seconds. */
  d: string;
  h: string;
  m: string;
  s: string;
  /** Name of the dismiss button. */
  close: string;
};

export const COUNTDOWN_COPY: Record<string, Copy> = {
  en: { label: 'Countdown', event: 'Revolution', date: '10 December, 12:00 CET', dateShort: '10 Dec, 12:00 CET', sr: 'Time left until 10 December, 12:00 CET', d: 'd', h: 'h', m: 'm', s: 's', close: 'Dismiss' },
  pl: { label: 'Odliczanie', event: 'Rewolucja', date: '10 grudnia, 12:00 CET', dateShort: '10 gru, 12:00 CET', sr: 'Czas do 10 grudnia, 12:00 CET', d: 'd', h: 'godz', m: 'min', s: 's', close: 'Zamknij' },
  it: { label: 'Conto alla rovescia', event: 'Rivoluzione', date: '10 dicembre, 12:00 CET', dateShort: '10 dic, 12:00 CET', sr: 'Tempo rimasto fino al 10 dicembre, 12:00 CET', d: 'g', h: 'h', m: 'm', s: 's', close: 'Chiudi' },
  de: { label: 'Countdown', event: 'Revolution', date: '10. Dezember, 12:00 MEZ', dateShort: '10. Dez., 12:00 MEZ', sr: 'Zeit bis zum 10. Dezember, 12:00 MEZ', d: 'T', h: 'Std', m: 'Min', s: 'Sek', close: 'Schließen' },
  dk: { label: 'Nedtælling', event: 'Revolution', date: '10. december, 12:00 CET', dateShort: '10. dec., 12:00 CET', sr: 'Tid til 10. december, 12:00 CET', d: 'd', h: 't', m: 'm', s: 's', close: 'Luk' },
  no: { label: 'Nedtelling', event: 'Revolusjon', date: '10. desember, 12:00 CET', dateShort: '10. des., 12:00 CET', sr: 'Tid til 10. desember, 12:00 CET', d: 'd', h: 't', m: 'm', s: 's', close: 'Lukk' },
  jp: { label: 'カウントダウン', event: '革命', date: '12月10日 12:00 CET', dateShort: '12月10日 12:00 CET', sr: '12月10日 12:00 CETまでの残り時間', d: '日', h: '時間', m: '分', s: '秒', close: '閉じる' },
  es: { label: 'Cuenta atrás', event: 'Revolución', date: '10 de diciembre, 12:00 CET', dateShort: '10 dic, 12:00 CET', sr: 'Tiempo hasta el 10 de diciembre, 12:00 CET', d: 'd', h: 'h', m: 'min', s: 's', close: 'Cerrar' },
  ar: { label: 'العد التنازلي', event: 'ثورة', date: '10 ديسمبر، 12:00 CET', dateShort: '10 ديسمبر، 12:00 CET', sr: 'الوقت المتبقي حتى 10 ديسمبر، 12:00 CET', d: 'ي', h: 'س', m: 'د', s: 'ث', close: 'إغلاق' },
};

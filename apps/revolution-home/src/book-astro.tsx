/* The booking window of the React pages (book-dialog.tsx), opened from an Astro page. CalEmbed.astro imports this file on the
   first click on a [data-cal-link], so React, the window and its styles cost nothing before that.

   An Astro page has no string table in it. CalEmbed.astro fetches the small one of this window (src/lib/bookStrings.ts) and
   hands it over; i18n.ts then translates what React draws, as on the React pages. */
import { flushSync } from 'react-dom';
import { createRoot, type Root } from 'react-dom/client';
import { BookWindow, chipsFrom } from './book-dialog';
import { translatePage } from './i18n';
// as text: Astro links every stylesheet a script can reach from the page itself, before any click
import bookCss from './book.css?inline';
import astroCss from './book-astro.css?inline';

let open: { host: HTMLElement; root: Root; stop: () => void } | null = null;
let key = 0;

/** @param t English string -> translation; left out on an English page. */
export function openBooking(link: HTMLAnchorElement, lang: string, t?: Record<string, string>): void {
  if (!open) {
    const host = document.createElement('div');
    // Lenis (Layout.astro) takes the wheel for the page; in here it has to scroll the window
    host.setAttribute('data-lenis-prevent', '');
    const style = document.createElement('style');
    style.textContent = bookCss + astroCss;
    const box = document.createElement('div');
    host.append(style, box);
    document.body.append(host);
    open = { host, root: createRoot(box), stop: translatePage(box, { lang, langs: [], t }) };
  }
  const { root } = open;
  key += 1;
  flushSync(() => root.render(<BookWindow opened={{ key, ...chipsFrom(link) }} lang={lang} />));
}

/** A client-side navigation replaces the page, so the window goes with it. */
export function dropBooking(): void {
  open?.stop();
  open?.root.unmount();
  open?.host.remove();
  open = null;
}

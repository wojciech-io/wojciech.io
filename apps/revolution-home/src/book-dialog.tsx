/* Book a call as a dialog over the Home (TRESC-HOME 5.6). Every "Book a call" link keeps its href to Cal.com, so the
   link still works with no script, in a new tab, or with a modifier key. A plain click on such a link, or on any
   link to #book, opens the booking window here instead. The click still reaches the analytics delegation on the
   page (data-mp-cta), because the event is only prevented, never stopped.

   The Astro pages open the same window (BookWindow) through book-astro.tsx.

   Chips come from the link: data-book-problem, data-book-role, data-book-path (or a data-mp-location of
   paths_audit, paths_build, paths_fractional), then from ?problem= and ?role= in the address (book.tsx). */
import { useEffect, useRef, useState } from 'react';
import { BookCall } from './book';
import { bookClick, DIALOG_FLAG, TAKEN } from './book-link';

export { isBookLink } from './book-link';

export type Opened = { key: number; problem: string | null; role: string | null; path: string | null; question: string | null };

export function chipsFrom(a: HTMLAnchorElement | null): Omit<Opened, 'key'> {
  const d = a?.dataset ?? {};
  const fromLocation = d.mpLocation?.startsWith('paths_') ? d.mpLocation.slice(6) : null;
  return { problem: d.bookProblem ?? null, role: d.bookRole ?? null, path: d.bookPath ?? fromLocation, question: d.bookQuestion ?? null };
}

export function BookDialog() {
  const [opened, setOpened] = useState<Opened | null>(null);

  useEffect(() => {
    const open = (a: HTMLAnchorElement | null) => setOpened((o) => ({ key: (o?.key ?? 0) + 1, ...chipsFrom(a) }));
    const onClick = (e: MouseEvent) => {
      const a = bookClick(e);
      if (!a) return;
      (e as MouseEvent & { [TAKEN]?: HTMLAnchorElement })[TAKEN] = a;
      e.preventDefault();
      open(a);
    };
    const w = window as unknown as Record<string, unknown>;
    w[DIALOG_FLAG] = true;
    // Capture, like outbound.ts: the decision is taken before any handler on the page can stop the click.
    document.addEventListener('click', onClick, true);
    if (location.hash === '#book') open(null);
    return () => {
      delete w[DIALOG_FLAG];
      document.removeEventListener('click', onClick, true);
    };
  }, []);

  // Nothing is rendered before the first open, so the prerendered page and its translations do not change.
  return opened && <BookWindow opened={opened} />;
}

/** The window itself. A new `opened.key` opens it again with a fresh form. `lang` is for a page without the React config. */
export function BookWindow({ opened, lang }: { opened: Opened; lang?: string }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (d && !d.open) d.showModal();
  }, [opened]);

  const close = () => ref.current?.close();

  return (
    <dialog
      ref={ref}
      className="bk-dialog"
      aria-label="Book a call"
      onClose={() => {
        if (location.hash === '#book') history.replaceState(null, '', location.pathname + location.search);
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <BookCall key={opened.key} problem={opened.problem} role={opened.role} path={opened.path} question={opened.question} lang={lang} />
      <button type="button" className="bk-close" onClick={close} aria-label="Close">
        <svg viewBox="0 0 256 256" fill="currentColor" aria-hidden="true"><path d="M205.66,194.34a8,8,0,0,1-11.32,11.32L128,139.31,61.66,205.66a8,8,0,0,1-11.32-11.32L116.69,128,50.34,61.66A8,8,0,0,1,61.66,50.34L128,116.69l66.34-66.35a8,8,0,0,1,11.32,11.32L139.31,128Z" /></svg>
      </button>
    </dialog>
  );
}

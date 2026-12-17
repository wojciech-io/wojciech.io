// The site search, opened from the bar or with Cmd+K on every page. Pagefind's own interface in a native dialog, which keeps
// the focus inside and closes on Escape by itself. Its files (/search/, written by the postbuild) load with the first opening.
interface Words { search: string; close: string; loading: string; error: string }
const WORDS: Record<string, Words> = {
  en: { search: 'Search', close: 'Close search', loading: 'Loading search…', error: 'Search index unavailable. Try refreshing the page.' },
  pl: { search: 'Szukaj', close: 'Zamknij wyszukiwarkę', loading: 'Ładowanie wyszukiwarki…', error: 'Indeks wyszukiwania niedostępny. Odśwież stronę.' },
  de: { search: 'Suche', close: 'Suche schließen', loading: 'Suche wird geladen…', error: 'Suchindex nicht verfügbar. Bitte laden Sie die Seite neu.' },
  da: { search: 'Søg', close: 'Luk søgning', loading: 'Indlæser søgning…', error: 'Søgeindeks utilgængeligt. Prøv at opdatere siden.' },
  nb: { search: 'Søk', close: 'Lukk søk', loading: 'Laster søk…', error: 'Søkeindeks utilgjengelig. Prøv å oppdatere siden.' },
  ja: { search: '検索', close: '検索を閉じる', loading: '検索を読み込み中…', error: '検索インデックスを利用できません。ページを更新してください。' },
  it: { search: 'Cerca', close: 'Chiudi ricerca', loading: 'Caricamento ricerca…', error: 'Indice di ricerca non disponibile. Aggiorna la pagina.' },
  es: { search: 'Buscar', close: 'Cerrar búsqueda', loading: 'Cargando búsqueda…', error: 'Índice de búsqueda no disponible. Actualiza la página.' },
  ar: { search: 'بحث', close: 'إغلاق البحث', loading: 'جارٍ تحميل البحث…', error: 'فهرس البحث غير متاح. حدّث الصفحة وحاول مجددًا.' },
};
/** Pagefind has no Arabic interface of its own. */
const ARABIC = {
  placeholder: 'ابحث في الموقع',
  clear_search: 'مسح',
  load_more: 'تحميل المزيد من النتائج',
  search_label: 'ابحث في هذا الموقع',
  filters_label: 'المرشّحات',
  zero_results: 'لا نتائج لـ [SEARCH_TERM]',
  many_results: '[COUNT] نتيجة لـ [SEARCH_TERM]',
  one_result: 'نتيجة واحدة لـ [SEARCH_TERM]',
  alt_search: 'لا نتائج لـ [SEARCH_TERM]. تُعرض النتائج لـ [DIFFERENT_TERM] بدلًا من ذلك',
  search_suggestion: 'لا نتائج لـ [SEARCH_TERM]. جرّب أحد البحوث التالية:',
  searching: 'جارٍ البحث في [SEARCH_TERM]…',
};

type Pagefind = new (o: Record<string, unknown>) => unknown;
const language = () => (document.documentElement.lang || 'en').toLowerCase().split('-')[0];
const words = () => WORDS[language()] ?? WORDS.en;
const CROSS = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"></path></svg>';

let dialog: HTMLDialogElement | null = null;
let ready = false;

function build(): HTMLDialogElement {
  const w = words(), d = document.createElement('dialog');
  d.className = 'srch';
  d.setAttribute('aria-label', w.search);
  d.innerHTML = `<div class="srch__box"><button class="srch__x nav__ic" type="button" aria-label="${w.close}">${CROSS}</button><p class="srch__note" role="status"></p><div class="srch__ui"></div></div>`;
  d.querySelector('button')!.addEventListener('click', () => d.close());
  // a click beside the box, and a followed result
  d.addEventListener('click', (e) => { if (e.target === d || (e.target as HTMLElement).closest('a')) d.close(); });
  d.addEventListener('keydown', arrows);
  return d;
}

/** Down goes from the field into the results and through them, Up comes back. */
function arrows(e: KeyboardEvent): void {
  if (!dialog || (e.key !== 'ArrowDown' && e.key !== 'ArrowUp')) return;
  const results = [...dialog.querySelectorAll<HTMLElement>('a.pagefind-ui__result-link')];
  if (!results.length) return;
  e.preventDefault();
  const i = results.indexOf(document.activeElement as HTMLElement) + (e.key === 'ArrowDown' ? 1 : -1);
  if (i < 0) dialog.querySelector('input')?.focus();
  else results[Math.min(i, results.length - 1)].focus();
}

const load = (src: string) => new Promise<void>((done, fail) => {
  const s = document.createElement('script');
  s.src = src;
  s.onload = () => done();
  s.onerror = () => fail(new Error(src));
  document.head.append(s);
});

async function fill(d: HTMLDialogElement): Promise<void> {
  const note = d.querySelector('p')!;
  note.textContent = words().loading;
  try {
    const w = window as unknown as { PagefindUI?: Pagefind };
    if (!document.querySelector('link[href="/search/pagefind-ui.css"]')) {
      const css = document.createElement('link');
      css.rel = 'stylesheet';
      css.href = '/search/pagefind-ui.css';
      document.head.append(css);
    }
    if (!w.PagefindUI) await load('/search/pagefind-ui.js');
    new w.PagefindUI!({ element: d.querySelector('.srch__ui'), bundlePath: '/search/', showSubResults: true, showImages: false, resetStyles: false, ...(language() === 'ar' ? { translations: ARABIC } : {}) });
    note.textContent = '';
    ready = true;
  } catch {
    note.textContent = words().error;
  }
}

export async function openSearch(): Promise<void> {
  // the body is replaced when an Astro page follows another, and the dialog goes with it
  if (!dialog?.isConnected) { dialog = build(); ready = false; document.body.append(dialog); }
  if (dialog.open) return;
  dialog.showModal();
  if (!ready) await fill(dialog);
  dialog.querySelector('input')?.focus();
}

/** Cmd+K and Ctrl+K open and close the search. Returns the function that takes them away. */
export function searchKeys(): () => void {
  const keys = (e: KeyboardEvent) => {
    if (!(e.metaKey || e.ctrlKey) || e.key.toLowerCase() !== 'k') return;
    e.preventDefault();
    if (dialog?.open) dialog.close(); else void openSearch();
  };
  document.addEventListener('keydown', keys);
  return () => document.removeEventListener('keydown', keys);
}

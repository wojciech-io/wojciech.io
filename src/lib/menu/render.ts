// The header and the phone menu as markup, for both halves of the site. Styled by src/styles/menu.css, moved by wire.ts.
// The page without a script still has every link of the menu in its source and the bar itself works as links and buttons.
import { PHOSPHOR, type PhosphorName } from '../../data/phosphor';
import { ABOUT, COVERS, MENU, NEWS, type Cover, type MenuGroup, type MenuItem } from './data';

export interface MenuLanguage {
  /** PL */
  code: string;
  name: string;
  lang: string;
  /** Null while the language has no page. */
  href: string | null;
  current: boolean;
  /** More attributes of the link, written out. */
  attrs?: string;
}

export interface MenuOptions {
  t: (en: string) => string;
  /** A main-domain address as this page links it. */
  href: (path: string) => string;
  languages: readonly MenuLanguage[];
  /** Where Book a call goes, and the attributes that open the scheduler in place. */
  book: { href: string; attrs: string };
}

const esc = (s: string): string => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const icon = (n: PhosphorName, s: number, cls = ''): string =>
  `<svg viewBox="0 0 256 256" width="${s}" height="${s}" fill="currentColor" aria-hidden="true"${cls && ` class="${cls}"`}><path d="${PHOSPHOR[n]}"></path></svg>`;

/** The labels of the click tracking, read by delegation from data-mp-* (see apps/revolution-home/src/track.ts). */
const track = (path: string, at: string): string => {
  const label = /^\/work\/[\w-]+\/$/.test(path) ? 'Case' : path === '/newsletter/' ? 'newsletter' : path === '/wrapped/' ? 'AI Wrapped' : '';
  return label && ` data-mp-cta="${label}" data-mp-location="${at}"`;
};

/** One picture of a group; wire.ts gives it its file when the menu is about to open. */
const cover = (c: Cover, on = false): string => `<img alt="" width="1120" height="882" decoding="async" data-cover="${c}"${on ? ' class="is-on"' : ''} style="object-position: ${COVERS[c]};">`;

const coversOf = (g: MenuGroup): Cover[] => [...new Set([g.cover, ...[...g.main.items, ...g.side.items].flatMap((i) => i.cover ?? [])])];

/** Articles have whole sentences for names. */
const long = (g: MenuGroup): boolean => g.side.items.some((i) => i.t.length > 20);

function link(i: MenuItem, o: MenuOptions, at: string): string {
  return `<li><a href="${esc(o.href(i.href))}"${i.cover ? ` data-show="${i.cover}"` : ''}${track(i.href, at)}><b>${esc(o.t(i.t))}${i.tag ? ` <i class="nav__tag">${esc(o.t(i.tag))}</i>` : ''}</b>${i.d ? `<small>${esc(o.t(i.d))}</small>` : ''}</a></li>`;
}
const allLink = (i: MenuItem, o: MenuOptions): string => `<a class="nav__all" href="${esc(o.href(i.href))}"><span>${esc(o.t(i.t))}</span></a>`;
const bookLink = (o: MenuOptions, at: string): string => `<a class="nav__cta" href="${esc(o.book.href)}" ${o.book.attrs} data-mp-cta="Book a call" data-mp-location="${at}">${esc(o.t('Book a call'))}</a>`;

/** What is hot, in the bar: a lime tag and one line, shortened as the room shrinks. It sits in a cell that takes the room the other
    items leave, and menu.css shows it only when that room is enough, so no language can push the bar past the screen. */
const newsPill = (o: MenuOptions): string => (NEWS
  ? `<div class="nav__news-box"><a class="nav__news" href="${esc(o.href(NEWS.href))}" data-mp-cta="${esc(NEWS.name)}" data-mp-location="header_news"><b>${esc(o.t(NEWS.tag))}</b>`
    + `<span class="nav__news-l">${esc(o.t(NEWS.t))}</span><span class="nav__news-s">${esc(o.t(NEWS.short))}</span><span class="nav__news-x">${esc(o.t(NEWS.xs))}</span></a></div>`
  : '');

/** The first screen of the phone menu holds two things the groups do not. Search, because it leaves the bar of a narrow phone (menu.css)
    to give the room to the news pill and the booking button, and the news itself, so it is one tap away in every language and at every
    width, also where the bar had no room for the pill. The row takes the words of the menu item that has the same address, so it needs
    no translation of its own. */
const searchRow = (o: MenuOptions): string => `<button class="msh__search" type="button" data-search aria-keyshortcuts="Meta+K Control+K">${icon('magnifying-glass', 18)}<span>${esc(o.t('Search'))}</span></button>`;
function newsRow(o: MenuOptions): string {
  const news = NEWS;
  if (!news) return '';
  const item = MENU.flatMap((g) => [...g.main.items, ...g.side.items]).find((i) => i.href === news.href);
  return `<a class="msh__news" href="${esc(o.href(news.href))}" data-mp-cta="${esc(news.name)}" data-mp-location="mobile_news"><b>${esc(o.t(news.name))} <i class="nav__tag">${esc(o.t(news.tag))}</i></b>`
    + `${item?.d ? `<small>${esc(o.t(item.d))}</small>` : ''}</a>`;
}

/** `.lang__b`, `.lang__p` and its list are also read by src/lib/revolutionLocalePages.ts, which links the languages at build. */
function languageList(o: MenuOptions): string {
  const items = o.languages.map((l) => {
    const inner = `<b>${l.code}</b><span>${esc(l.name)}</span>`;
    if (!l.href) return `<li><span class="soon" lang="${l.lang}" aria-disabled="true">${inner}<em>Soon</em></span></li>`;
    return `<li><a href="${esc(l.href)}" hreflang="${l.lang}" lang="${l.lang}"${l.attrs ? ` ${l.attrs}` : ''}${l.current ? ' aria-current="true"' : ''}>${inner}<em>${l.current ? icon('check', 14) : ''}</em></a></li>`;
  });
  return `<div class="lang"><button class="lang__b nav__ic" type="button" aria-expanded="false" aria-controls="lang-p" aria-label="${esc(o.t('Language'))}">${icon('globe', 18)}</button><div class="lang__p" id="lang-p"><ul>${items.join('')}</ul></div></div>`;
}

export function renderHeader(o: MenuOptions): string {
  const buttons = MENU.map((g) => `<button type="button" data-menu="${g.k}" aria-expanded="false" aria-controls="menu-${g.k}"><span>${esc(o.t(g.label))}</span>${icon('caret-down', 11)}</button>`).join('');
  const panels = MENU.map((g) => `<div class="mpn__sec" id="menu-${g.k}" data-cover-of="${g.cover}" role="region" aria-label="${esc(o.t(g.label))}">`
    + `<div class="mpn__main"><p class="mpn__h">${esc(o.t(g.main.h))}</p><ul>${g.main.items.map((i) => link(i, o, 'header')).join('')}</ul>${allLink(g.main.all, o)}</div>`
    + `<div class="mpn__side${long(g) ? ' mpn__side--long' : ''}"><p class="mpn__h">${esc(o.t(g.side.h))}</p><ul>${g.side.items.map((i) => link(i, o, 'header')).join('')}</ul></div>`
    + `<div class="mpn__art" aria-hidden="true">${coversOf(g).map((c, n) => cover(c, n === 0)).join('')}</div></div>`).join('');
  return `<header class="nav" id="site-nav" data-pagefind-ignore="all"><div class="nav__bar">`
    + `<a class="nav__logo" href="${esc(o.href('/'))}" translate="no" aria-label="${esc(o.t('Wojciech Luszczynski, home'))}"><img alt="" width="32" height="32" src="/revolution/h/brand/favicon.svg"></a>`
    + `<nav class="nav__groups" aria-label="${esc(o.t('Main'))}">${buttons}<a href="${esc(o.href(ABOUT.href))}">${esc(o.t(ABOUT.t))}</a></nav>`
    + newsPill(o)
    + `<button class="nav__search nav__ic" type="button" aria-label="${esc(o.t('Search'))}" aria-keyshortcuts="Meta+K Control+K">${icon('magnifying-glass', 18)}</button>`
    + languageList(o)
    // both names are in the page so that both are translated; the one for the other theme is hidden (menu.css)
    + `<button class="nav__theme nav__ic" type="button">${icon('moon', 18)}${icon('sun', 18)}<span class="nav__to-dark">${esc(o.t('Switch to dark mode'))}</span><span class="nav__to-light">${esc(o.t('Switch to light mode'))}</span></button>`
    + bookLink(o, 'header')
    + `<button class="nav__menu nav__ic" type="button" aria-expanded="false" aria-controls="menu" aria-label="${esc(o.t('Menu'))}"><i></i><i></i></button>`
    + `</div><div class="mpn" id="menu-panels">${panels}</div></header><i class="nav__scrim" aria-hidden="true"></i>`;
}

/** The phone menu. It enters the page when it opens and leaves it when it closes. */
export function renderSheet(o: MenuOptions): string {
  const top = (title: string) => `<div class="msh__top"><button class="msh__back nav__ic" type="button" data-back aria-label="${esc(o.t('Back'))}">${icon('arrow-left', 20, 'flip')}</button><h2>${esc(o.t(title))}</h2></div>`;
  return `<div class="msh" id="menu" role="dialog" aria-modal="true" aria-label="${esc(o.t('Menu'))}" data-pagefind-ignore="all" data-lenis-prevent>`
    + `<div class="msh__body"><div class="msh__one">${searchRow(o)}<nav aria-label="${esc(o.t('Main'))}"><ul>${MENU.map((g) => `<li><button type="button" data-open="${g.k}"><span>${esc(o.t(g.label))}</span>${icon('caret-right', 16, 'flip')}</button></li>`).join('')}<li><a href="${esc(o.href(ABOUT.href))}"><span>${esc(o.t(ABOUT.t))}</span></a></li></ul></nav>${newsRow(o)}`
    + `<div class="msh__util"><button type="button" data-open="language" aria-label="${esc(o.t('Language'))}">${icon('globe', 18)}<span data-language></span></button><button class="nav__ic" type="button" data-theme-proxy>${icon('moon', 18)}${icon('sun', 18)}<span class="nav__to-dark">${esc(o.t('Switch to dark mode'))}</span><span class="nav__to-light">${esc(o.t('Switch to light mode'))}</span></button></div></div>`
    + MENU.map((g) => `<div class="msh__two" data-level="${g.k}" hidden>${top(g.label)}<div class="msh__art" aria-hidden="true">${cover(g.cover)}</div>`
      + `<ul class="msh__list">${g.main.items.map((i) => link({ ...i, d: undefined }, o, 'mobile_nav')).join('')}</ul>${allLink(g.main.all, o)}`
      + `<p class="mpn__h">${esc(o.t(g.side.h))}</p><ul class="msh__side${long(g) ? ' msh__side--long' : ''}">${g.side.items.map((i) => link(i, o, 'mobile_nav')).join('')}</ul></div>`).join('')
    + `<div class="msh__two" data-level="language" hidden>${top('Language')}<ul class="msh__langs" data-languages></ul></div></div>`
    + `<div class="msh__foot">${bookLink(o, 'mobile_nav')}</div></div>`;
}

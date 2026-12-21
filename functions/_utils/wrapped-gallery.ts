// The public gallery's content, rendered on the server and put into the static /wrapped/gallery/ page by
// functions/wrapped/gallery/index.ts. Every entry arrives as a list of its topics and shares, so the page is complete
// before any script runs; the script then draws each picture from the JSON block.

import { escapeHtml as e, formatDay } from './lead-core';
import type { PublicEntry, PublicStats } from './wrapped-db';
import { GALLERY } from '../../src/lib/wrapped/gallery';

export interface GalleryParts {
  /** The inner HTML of the list of pictures. */
  list: string;
  /** The source line: how many pictures and between which days they were sent. */
  source: string;
  /** The JSON the script draws from, safe inside a script element. */
  data: string;
  shown: boolean;
}

const item = ({ id, entry }: PublicEntry) => {
  const top = entry.themes.reduce((a, t) => (t.share > a.share ? t : a), entry.themes[0]);
  const topics = entry.themes.map((t) => `<li>${e(t.name)} ${t.share}%</li>`).join('');
  return `<li class="wg-item" data-id="${e(id)}" data-format="${entry.format === 'story' ? 'story' : 'feed'}">`
    + `<figure class="wg-pic"><ul class="wg-topics">${topics}</ul></figure>`
    + `<p class="wg-top">${e(top.name)} ${top.share}%</p>`
    + `<p class="wg-meta">${e(entry.tools.map((t) => t.name).join(', '))} · ${e(id)} · <button type="button" class="wr-link wg-report" data-report="${e(id)}" aria-label="Report picture ${e(id)}">Report</button></p>`
    + '</li>';
};

export function galleryParts(entries: PublicEntry[], stats: PublicStats, open: boolean): GalleryParts {
  if (!open) return { list: '<li class="wg-empty">The gallery is closed for now.</li>', source: 'Closed for now.', data: '[]', shown: false };
  if (stats.count < GALLERY.opensAt) {
    return {
      list: `<li class="wg-empty">The gallery opens once ${GALLERY.opensAt} pictures have been checked. Yours could be one of them: <a href="/wrapped/#make">make your picture</a>.</li>`,
      source: 'No pictures yet.',
      data: '[]',
      shown: false,
    };
  }
  const first = stats.first ? formatDay(stats.first) : '', last = stats.last ? formatDay(stats.last) : '';
  const many = stats.count === 1 ? '1 picture' : `${stats.count} pictures`;
  return {
    list: entries.map(item).join(''),
    source: first === last ? `${many}, sent on ${first}.` : `${many}, sent between ${first} and ${last}.`,
    data: JSON.stringify(entries).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029'),
    shown: true,
  };
}

import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { People } from '../src/people.tsx';
import { ReadSection } from '../src/reads.tsx';
import { mp } from '../src/track.ts';

// Refresh only these sections of the English shell, before its UI strings are translated.
// The shell can be older than the latest published article.
export function homeSections(source, lang, posts) {
  return source
    .replace(/<section [^>]*id="people"[^>]*>[\s\S]*?<\/section>/,
      () => renderToStaticMarkup(createElement(People, { lang })))
    .replace(/<section [^>]*aria-labelledby="reads-h"[^>]*>[\s\S]*?<\/section>/,
      () => renderToStaticMarkup(createElement(ReadSection, { lang, posts, href: 'insights.html', ...mp('insights.html', 'reads') })));
}

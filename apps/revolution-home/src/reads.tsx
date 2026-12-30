import React from 'react';
import { Cover } from './covers';
import type { homeReads } from '../scripts/home-reads';
import { PREVIEW_LOCALES } from '../../../src/data/revolution-i18n/locales';

type Reads = ReturnType<typeof homeReads>;

export function ReadSection({ posts, lang, ...link }: { posts: Reads; lang: string; href: string }) {
  const locale = PREVIEW_LOCALES.find((l) => l.key === lang)?.htmlLang ?? 'en';
  const date = new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
  return (
    <section className="reads wrap has-all" aria-labelledby="reads-h">
      <div className="sec__top">
        <h2 className="h2" id="reads-h">Read <mark>more</mark></h2>
      </div>
      <div className="reads__grid">
        {posts.map(({ slug, category, date: day, copy }, i) => {
          const { title, minutes } = copy[lang] ?? copy.en;
          const fallback = !copy[lang] ? { lang: 'en', dir: 'ltr' } : {};
          return (
            <a key={slug} className={i ? 'read read--side' : 'read read--lead'} href={`https://wojciech.io/insights/${slug}/`}>
              <Cover id={slug} sizes={i ? '(max-width: 899px) 132px, (max-width: 1333px) 32vw, 450px' : '(max-width: 899px) 95vw, (max-width: 1333px) 32vw, 450px'} />
              <div className="read__txt">
                <small>
                  {category && <><bdi>{category}</bdi> · </>}
                  <time data-own dateTime={day}>{date.format(new Date(day))}</time> · <bdi>{`${minutes} min read`}</bdi>
                </small>
                <h3 data-own {...fallback}>{title}</h3>
              </div>
            </a>
          );
        })}
      </div>
      <a className="sec-all" {...link}>All articles</a>
    </section>
  );
}

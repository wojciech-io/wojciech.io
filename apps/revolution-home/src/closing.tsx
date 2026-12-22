/* The closing ask of a page: words, buttons, and the calendar leaving through the edge of the panel.
   Looks: src/styles/closing.css, shared with CTABand.astro. */
import type { ReactNode } from 'react';

const CALENDARS = [['en', 'calendar'], ['ar', 'calendar-ar'], ['ja', 'calendar-jp']] as const;

export function Closing({ h, children }: { h: string; children: ReactNode }) {
  return (
    <div className="q-book closing">
      <div className="closing__t">
        <h2>{h}</h2><p>Thirty minutes on your pipeline. You get a written next step the same day.</p>
        <span className="q-book__acts">{children}</span>
      </div>
      <div className="closing__pic" aria-hidden="true">
        {CALENDARS.map(([lang, file]) => <img key={lang} data-for={lang} src={`/revolution/h/closing/${file}.webp`} alt="" width="1200" height="864" loading="lazy" decoding="async" />)}
      </div>
    </div>
  );
}

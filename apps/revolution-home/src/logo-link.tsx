/* A company logo that links to its owner's own site, as the privacy page says. The UTM parameters are added on
   click by outbound.ts; `data-utm-content` gives it a fixed slug, the same in every language. A logo inside
   another control (a tab on About, a whole card on Cases) stays a picture: a link can't sit inside a link. */
import type { ReactNode } from 'react';
import type { Logo } from './data/about';

export const logoSlug = (l: Logo) => `logo-${l.src.split('/').pop()!.replace(/\.[a-z0-9]+(\?.*)?$/i, '')}`;

/** hidden: the second copy of the moving strip, out of the tab order and the accessibility tree */
export const LogoLink = ({ l, hidden, children }: { l: Logo; hidden?: boolean; children: ReactNode }) => l.site
  ? <a href={l.site} target="_blank" rel="noopener" data-utm-content={logoSlug(l)} tabIndex={hidden ? -1 : undefined} aria-hidden={hidden || undefined}>{children}</a>
  : <>{children}</>;

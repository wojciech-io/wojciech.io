/* The words of step 4 (the gallery) that the script says, in the language of the page. They travel to the browser as
   plain data with the rest of the page's words (WrappedPage.astro). The refusal reasons are the same sentences as
   REASONS in gallery.ts, which the server sends in English; a test keeps the two from drifting apart. */
import { EN, type T } from '../models-i18n';
import type { Format, Variant } from './index';

export interface GalleryWords {
  /** The labels of the list "What is sent". */ topics: string; assistants: string; longest: string; picture: string;
  /** "Map, Post, Light": how the picture was drawn. */ variants: Record<Variant, string>; formats: Record<Format, string>; tones: { light: string; dark: string };
  /** Why a send failed. `later` is for any failure that has no reason of its own. */
  errors: Record<'consent' | 'duplicate' | 'closed' | 'ended' | 'full' | 'rate-limited' | 'later', string>;
  /** Why a picture is refused: the same keys as REASONS. */ reasons: Record<'shape' | 'text' | 'pattern' | 'private' | 'rude', string>;
  /** A refusal that names the topic: {topic} and {reason}. */ refusal: string;
  sent: string; copied: string; copyBlocked: string; deleted: string; deleteFailed: string;
}

export const galleryWords = (t: T = EN): GalleryWords => ({
  topics: t('Topics'), assistants: t('Assistants'), longest: t('Longest chat'), picture: t('Picture'),
  variants: { map: t('Map'), layers: t('Layers'), tools: t('Tools') },
  formats: { feed: t('Post'), story: t('Story') },
  tones: { light: t('Light'), dark: t('Dark') },
  errors: {
    consent: t('Tick the box first.'),
    duplicate: t('This picture is already with me. One copy is enough.'),
    closed: t('The gallery is not taking pictures right now.'),
    ended: t('The gallery has closed. Your picture is still yours to save and share.'),
    full: t('Too many pictures wait for a look. Try again in a day or two.'),
    'rate-limited': t('That is the most pictures one connection can send in a day. Try again tomorrow.'),
    later: t('Sending did not work just now. Try again in a few minutes.'),
  },
  reasons: {
    shape: t('This picture cannot go to the gallery. Make it again from your answer.'),
    text: t('Use plain letters and numbers in the topic names.'),
    pattern: t('Leave out emails, links, @names and long numbers.'),
    private: t('This topic looks private: health, money, family or private life. Rename or remove it in your answer and paste it again.'),
    rude: t('This topic cannot go up as it is. Rename it in your answer and paste it again.'),
  },
  refusal: t('“{topic}”: {reason}'),
  sent: t('Sent. Your delete code is on screen. Copy it now.'),
  copied: t('Delete code copied.'),
  copyBlocked: t('Copying was blocked. The code is selected: copy it by hand.'),
  deleted: t('Deleted. Your picture is gone from the gallery.'),
  deleteFailed: t('Deleting did not work just now. Try again in a minute.'),
});

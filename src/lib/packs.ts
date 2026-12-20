// The folders people can take from the site for their email address. One list, read by the page, the endpoint that
// sends the link (functions/api/pack.ts), the download page (functions/download/[token].ts) and the tests, so a pack
// name the page offers is always one the endpoint accepts.
//
// The files themselves are never in this repository: they sit in a private R2 bucket (binding PACKS), under `key`.
// A folder in the repo would be public and would skip the form.
import { _ } from './models-i18n';

export interface Pack {
  /** The name in the address (/packs/<id>/) and in the request. */
  id: string;
  /** What the folder lets you do, in English. Translated where it is shown. */
  title: string;
  /** The object in the PACKS bucket. */
  key: string;
  /** The name the file is saved under. */
  filename: string;
}

export const PACKS: Pack[] = [
  { id: 'gtm-agent', title: _('Find companies worth writing to'), key: 'gtm-agent.zip', filename: 'gtm-agent.zip' },
];

export const packById = (id: unknown): Pack | undefined => (typeof id === 'string' ? PACKS.find((p) => p.id === id) : undefined);

/** How long the link in the mail works. */
export const LINK_DAYS = 7;
/** When the one question goes out, for those who said yes to it. */
export const FOLLOW_UP_DAYS = 14;
/** How long a request stays in the database. The same as the leads (functions/_utils/lead-core.ts). */
export const PACK_RETENTION_MONTHS = 12;
/** Which notice was shown next to the button and the follow-up question. Change it when their words change. */
export const PACK_NOTICE_VERSION = '2026-12-20';

/** Where the words of the pack pages are written, for the test of the tables and the DeepL script (no tables here, so a
    plain Node script can import it). */
export const PACK_SOURCES = ['src/lib/packs.ts', 'src/components/packs', 'src/data/packs', 'functions/_utils/pack-mail.ts', 'functions/_utils/pack-page.ts'];

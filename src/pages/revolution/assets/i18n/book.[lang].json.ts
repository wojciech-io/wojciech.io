// The strings of the booking window in one language, for the Astro pages (src/components/ui/CalEmbed.astro).
import type { APIRoute, GetStaticPaths } from 'astro';
import book from '../../../../../apps/revolution-home/src/book.tsx?raw';
import dialog from '../../../../../apps/revolution-home/src/book-dialog.tsx?raw';
import { TRANSLATED_LOCALES } from '../../../../data/revolution-i18n/locales';
import { bookTable } from '../../../../lib/bookStrings';

const tables = import.meta.glob<Record<string, string>>('../../../../data/revolution-i18n/[a-z][a-z].json', { eager: true, import: 'default' });

export const getStaticPaths = (() => TRANSLATED_LOCALES.map((l) => ({ params: { lang: l.key } }))) satisfies GetStaticPaths;

export const GET: APIRoute = ({ params }) => {
  const table = tables[`../../../../data/revolution-i18n/${params.lang}.json`];
  if (!table) throw new Error(`book strings: no table for ${params.lang}`);
  return new Response(JSON.stringify(bookTable(book + dialog, table, params.lang!)), { headers: { 'content-type': 'application/json' } });
};

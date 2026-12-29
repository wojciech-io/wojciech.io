import { describe, expect, it } from 'vitest';
import { FILE_PICS } from '../../apps/revolution-home/src/data/file-pics';
import { LEAD_MAGNETS } from '../data/leadMagnets';
import { filePicture } from '../lib/filePictures';

/** The Library shows a part of each workflow file. The words and numbers are typed in data/file-pics.ts, so they are held to the file. */
const FILES: Record<string, string> = {
  'form-to-crm-handoff-audit': 'test-submission-sheet.csv',
  'review-gate-for-ai-crm-writes': 'review-gate-rules.md',
  'ai-search-visibility-test-set': 'monthly-summary-template.csv',
  'write-proposal-schema': 'write-proposal.schema.json',
};

describe('the pictures of files in the Library', () => {
  it('cover the four workflow files', () => expect(Object.keys(FILE_PICS).sort()).toEqual(Object.keys(FILES).sort()));

  it.each(Object.entries(FILES))('%s says what the file says', (slug, name) => {
    const magnet = LEAD_MAGNETS.find((m) => m.files.some((f) => f.href.endsWith(name)))!;
    const real = filePicture(magnet, magnet.files.find((f) => f.href.endsWith(name))!);
    const pic = FILE_PICS[slug];
    if (pic.kind === 'points') expect(real).toEqual({ kind: 'points', points: pic.points.map(([n, t]) => ({ n, t })) });
    else if (pic.kind === 'bars') expect(real).toMatchObject({ head: pic.head, rows: pic.rows.map(([t, n, of]) => ({ t, v: `${n} / ${of}`, share: n / of })) });
    else expect(real).toMatchObject(pic);
  });
});

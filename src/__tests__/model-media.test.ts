import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { MAKERS, MEDIA_MAKER, MODELS, ROWS } from '../data/models';
import { CLIP_NOTE, KINDS, MEDIA, chosenMedia, countOf, faqOf, insteadOf, kindBy, kindOfSlug, leadOf, mediaBySlug, mediaSheet, ofKind, pageOf, spotsOf, startOf, usesOf } from '../lib/media';
import { ranking } from '../lib/models';

const MEDIA_JOBS = KINDS.flatMap((k) => k.jobs);

describe('the models that make images, clips and voices', () => {
  it('are every row on their lists, once, each with a maker the site knows', () => {
    const names = new Set(MEDIA_JOBS.flatMap((id) => (ROWS[id] ?? []).map((r) => r[0])));
    expect(new Set(MEDIA.map((m) => m.name))).toEqual(names);
    for (const m of MEDIA) {
      expect(MEDIA_MAKER[m.name], m.name).toBeTruthy();
      expect(MAKERS[m.maker], m.name).toBeTruthy();
    }
  });

  it('keep the names the lists give them, with a page address no language model has', () => {
    const slugs = MEDIA.map((m) => m.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const m of MEDIA) {
      expect(MODELS.some((x) => x.slug === m.slug || x.name === m.name), m.name).toBe(false);
      expect(mediaBySlug(m.slug)).toBe(m);
      expect(pageOf(m.name)).toBe(m.slug);
      expect(kindOfSlug(m.slug)).toBe(m.kind);
    }
    expect(kindOfSlug(MODELS[0].slug)).toBe('language');
  });
  it('hides no model that is on a list behind an old redirect', () => {
    const gone = [...readFileSync('public/_redirects', 'utf8').matchAll(/^(?:\/[a-z]{2})?\/models\/([a-z0-9-]+)\/?\s/gm)].map((m) => m[1]);
    expect(gone).toContain('sonic-3-6');
    expect([...MODELS, ...MEDIA].map((m) => m.slug).filter((s) => gone.includes(s))).toEqual([]);
  });

  it('are counted by type', () => {
    expect(countOf('language')).toBe(MODELS.length);
    for (const k of ['image', 'video', 'voice'] as const) expect(countOf(k)).toBe(ofKind(k).length);
    expect(countOf('image') + countOf('video') + countOf('voice')).toBe(MEDIA.length);
  });

  it('take their place and price only from the list of their job', () => {
    for (const m of MEDIA) {
      for (const s of spotsOf(m)) {
        const board = ranking(s.job.id);
        expect(board[s.rank - 1].name).toBe(m.name);
        expect(s.of).toBe(board.length);
        expect(s.cost).toBe(board[s.rank - 1].cost);
      }
    }
  });
});

describe('a media model page', () => {
  const banana = MEDIA.find((m) => m.name === 'Nano Banana 3')!;
  const seedance = MEDIA.find((m) => m.name === 'Seedance 2.5')!;
  const eleven = MEDIA.find((m) => m.name === 'Eleven v4')!;

  it('names the maker', () => {
    expect(kindBy(banana.kind, banana.maker)).toBe('Image model by Google');
    expect(kindBy(seedance.kind, seedance.maker)).toBe('Video model by ByteDance');
    expect(kindBy(eleven.kind, eleven.maker)).toBe('Voice model by ElevenLabs');
    expect(faqOf(eleven)[0].a.startsWith('ElevenLabs.')).toBe(true);
  });

  it('says what it is and prices it in the unit of its kind', () => {
    expect(leadOf(banana)).toMatch(/^Nano Banana 3 is an image model from Google/);
    expect(usesOf(banana)[0].text).toMatch(/an image\.$/);
    expect(usesOf(eleven)[0].text).toMatch(/per million characters\.$/);
    expect(faqOf(seedance).find((f) => f.q.includes('cost'))!.a).toContain(CLIP_NOTE);
  });

  it('only suggests another model of the same type, and a cheaper one only when it is clearly cheaper', () => {
    for (const m of MEDIA) {
      const main = spotsOf(m)[0];
      for (const x of insteadOf(m)) {
        expect(x.model.kind).toBe(m.kind);
        expect(x.model.name).not.toBe(m.name);
        if (x.title.startsWith('To spend less')) expect(main.cost / spotsOf(x.model)[0].cost).toBeGreaterThanOrEqual(1.5);
      }
    }
  });
});

describe('comparing media models', () => {
  it('never sets models of two types against each other', () => {
    const [img, vid] = [ofKind('image')[0], ofKind('video')[0]];
    expect(chosenMedia([img.slug, vid.slug])).toEqual([]);
    expect(chosenMedia(`${img.slug},${vid.slug},${ofKind('image')[1].slug}`).map((m) => m.kind)).toEqual(['image', 'image']);
    expect(chosenMedia([MODELS[0].slug, img.slug])).toEqual([]);
  });

  it('keeps two or three different models', () => {
    const v = ofKind('voice');
    expect(chosenMedia([v[0].slug])).toEqual([]);
    expect(chosenMedia([v[0].slug, v[0].slug])).toEqual([]);
    expect(chosenMedia(v.slice(0, 5).map((m) => m.slug))).toHaveLength(3);
  });

  it('picks one winner from the numbers and marks the best cell of each row', () => {
    for (const k of ['image', 'video', 'voice'] as const) {
      const s = mediaSheet(startOf(k));
      expect(s.models.every((m) => m.kind === k)).toBe(true);
      expect(s.take).toBeGreaterThanOrEqual(0);
      for (const r of s.rows) expect(r.cells).toHaveLength(s.models.length);
      expect(s.rows[0].id).toBe('price');
    }
  });
});

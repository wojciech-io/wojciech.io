import { describe, expect, it } from 'vitest';
import { CONNECT } from '../data/models-connect';
import { answersOf } from '../lib/connect';
import { recommendModel } from '../lib/models-mcp';
import { MODEL_LANGS, type Lang } from '../lib/models-i18n';
import { tFor } from '../lib/models-i18n-tables';

// A tile on /models/connect/ promises an answer. This asks the server the question of the tile and expects that answer.
describe('the server answers what the tiles show', () => {
  it.each(['en', ...MODEL_LANGS] as Lang[])('%s', (lang) => {
    const { a, b, c } = answersOf(tFor(lang)); const w = CONNECT[lang]; const said = (p: { name: string; pts: number; cost: number }) => ({ name: p.name, points: p.pts, price: p.cost });
    expect(recommendModel({ task: w.photos, language: lang }).jobs[0]?.answer).toMatchObject(said(a));
    const page = recommendModel({ task: w.landing, language: lang }).jobs[0];
    expect(page?.answer).toMatchObject(said(b)); expect(page?.cheaper).toMatchObject(said(c));
  });
});

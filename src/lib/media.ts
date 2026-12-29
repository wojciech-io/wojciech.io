// The models that make images, clips and voices. They have no line in _models.txt and no overall score: everything
// said about them comes from the lists of their jobs (images.txt, ads.txt, video.txt, voice.txt) and the prices there,
// so a new row on a list is a new page here, and a new score moves every sentence.
import { JOBS, MAKERS, MEDIA_MAKER, MODELS, type Job } from '../data/models';
import { LEVEL, makerName, money, picks, pts, ranking, winsOf100, type Pick } from './models';
import { EN, _, type T } from './models-i18n';

export type Kind = 'language' | 'image' | 'video' | 'voice';
export type MediaKind = Exclude<Kind, 'language'>;
/** The four kinds of model, in the order the pages show them. `jobs`: the lists a kind is ranked on, the main one first. `icon`: the job icon that stands for it. */
export const KINDS: { id: Kind; name: string; models: string; icon: string; jobs: string[] }[] = [
  { id: 'language', name: _('Language'), models: _('Language models'), icon: 'articles', jobs: [] },
  { id: 'image', name: _('Image'), models: _('Image models'), icon: 'images', jobs: ['images', 'ads'] },
  { id: 'video', name: _('Video'), models: _('Video models'), icon: 'video', jobs: ['video'] },
  { id: 'voice', name: _('Voice'), models: _('Voice models'), icon: 'voice', jobs: ['voice'] },
];
/** What a model of each kind does, in one line under its heading. */
export const KIND_LINE: Record<Kind, string> = {
  language: _('They read and write: copy, reports, code. Ranked on eleven jobs.'),
  image: _('They make a picture from words. Ranked by a blind vote on images and on ads.'),
  video: _('They make a short clip from words. Ranked by a blind vote on clips.'),
  voice: _('They read your text aloud. Ranked by a blind vote on voices.'),
};
const KIND = new Map(KINDS.map((k) => [k.id, k]));
export const kindOf = (id: Kind) => KIND.get(id)!;
export const jobOf = (id: string) => JOBS.find((j) => j.id === id)!;
/** The main job of a kind: the list that orders it and gives its price. */
export const mainJob = (kind: MediaKind) => jobOf(kindOf(kind).jobs[0]);

export interface MediaModel { name: string; slug: string; maker: string; kind: MediaKind }
/** gpt-image-2-6-sunburst from GPT Image 2.6 Sunburst, the way the language models have theirs. */
export const slugOf = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/** Every model on the lists of images, ads, video and voice, once, the best first on the main list of its kind. */
export const MEDIA: MediaModel[] = KINDS.filter((k) => k.id !== 'language').flatMap((k) => {
  const seen = new Set<string>();
  return k.jobs.flatMap((id) => ranking(id).map((e) => e.name)).filter((name) => !seen.has(name) && !!seen.add(name))
    .map((name) => ({ name, slug: slugOf(name), maker: MEDIA_MAKER[name] ?? 'other', kind: k.id as MediaKind }));
});
export const mediaOf = (name: string) => MEDIA.find((m) => m.name === name);
export const mediaBySlug = (slug: string) => MEDIA.find((m) => m.slug === slug);
export const ofKind = (kind: MediaKind) => MEDIA.filter((m) => m.kind === kind);
/** The page of any model, language or not. Undefined for a name that has none. */
export const pageOf = (name: string): string | undefined => (MODELS.find((m) => m.name === name) ?? mediaOf(name))?.slug;
/** The kind of any model by its slug. */
export const kindOfSlug = (slug: string): Kind | undefined => (MODELS.some((m) => m.slug === slug) ? 'language' : mediaBySlug(slug)?.kind);
/** How many models of each kind the site has. */
export const countOf = (kind: Kind) => (kind === 'language' ? MODELS.length : ofKind(kind).length);

/** "Image model by Google", for the line over the name. */
const BY: Record<Kind, string> = { language: _('Language model by {maker}'), image: _('Image model by {maker}'), video: _('Video model by {maker}'), voice: _('Voice model by {maker}') };
export const kindBy = (kind: Kind, maker: string, t: T = EN) => t(BY[kind], { maker: makerName(maker) });

/** Where a model stands on one list: its place, its points of 100, its score in the vote, its price and its part in the picks. */
export interface Spot { job: Job; rank: number; of: number; pts: number; score: number; cost: number; setting?: string; pick?: Pick }
export function spotsOf(m: MediaModel, t: T = EN): Spot[] {
  return kindOf(m.kind).jobs.flatMap((id) => {
    const job = jobOf(id); const board = ranking(id); const e = board.find((x) => x.name === m.name); if (!e) return [];
    return [{ job, rank: e.rank, of: board.length, pts: pts(job, e), score: e.score, cost: e.cost, setting: e.setting, pick: picks(job, undefined, t).find((p) => p.name === m.name) }];
  });
}

/** The price of a model in the unit of its kind, as the list gives it. */
export const priceLabel: Record<MediaKind, string> = { image: _('Price of one image'), video: _('Price of one clip'), voice: _('A million characters') };
/** The video lists price a whole clip and do not say how long it runs, so there is no price per second to show. */
export const CLIP_NOTE = _('The list prices one clip and does not say how long it runs, so there is no price per second here.');

const from = (maker: string, t: T) => { const app = MAKERS[maker]?.app; return app ? t('{maker}, the maker of {app}', { maker: makerName(maker), app }) : makerName(maker); };
const WHAT: Record<MediaKind, string> = {
  image: _('{name} is an image model from {from}. You describe a picture in words and it makes it.'),
  video: _('{name} is a video model from {from}. You describe a scene in words and it makes a short clip.'),
  voice: _('{name} is a voice model from {from}. It reads your text aloud.'),
};
/** The first lines of the page: what the model is and where it stands on the main list of its kind. */
export function leadOf(m: MediaModel, t: T = EN): string {
  const main = spotsOf(m, t)[0]; const what = t(WHAT[m.kind], { name: m.name, from: from(m.maker, t) });
  if (!main) return what;
  return `${what} ${main.rank === 1 ? t('People rank it first of {of} for {job} in a blind vote.', { of: main.of, job: t.low(t(main.job.name)) }) : t('People rank it number {rank} of {of} for {job} in a blind vote.', { rank: main.rank, of: main.of, job: t.low(t(main.job.name)) })}`;
}

/** What it is for: one line for each list it is on, with its part in the picks where it has one. */
export function usesOf(m: MediaModel, t: T = EN): { job: Job; text: string }[] {
  return spotsOf(m, t).map((s) => {
    const priced = t('{amount} {unit}', { amount: money(s.cost, t.lang), unit: t(s.job.unit) });
    const text = s.pick ? t('{role}: {n} of 100 at {price}.', { role: s.pick.label, n: s.pts, price: priced })
      : s.rank === 1 ? t('Number 1 of {of}, at {price}.', { of: s.of, price: priced }) : t('Number {rank} of {of}: {n} of 100 against the best one, at {price}.', { rank: s.rank, of: s.of, n: s.pts, price: priced });
    return { job: s.job, text };
  });
}

/** When to take another model: the best result when this one is not it, and a cheaper one that holds up. Every reason is a number from the list. */
export interface Instead { model: MediaModel; title: string; text: string; label: string; mine: string; value: string }
export function insteadOf(m: MediaModel, t: T = EN): Instead[] {
  const main = spotsOf(m, t)[0]; if (!main) return [];
  const job = main.job; const all = picks(job, undefined, t); const best = all.find((p) => p.role === 'best'); const out: Instead[] = [];
  const priced = (p: Pick) => t('{amount} {unit}', { amount: p.amount, unit: t(job.unit) });
  /* the best result, when it is more than a gap too small to call ahead of this one */
  if (best && best.name !== m.name && best.pts - main.pts > LEVEL) {
    out.push({ model: mediaOf(best.name)!, title: t('For the best result, take {name}', { name: best.name }),
      text: t('It wins {wins} votes in 100 against {name}, at {price}.', { wins: winsOf100(best.score, main.score), name: m.name, price: priced(best) }),
      label: t('Points of 100'), mine: String(main.pts), value: String(best.pts) });
  }
  /* the cheapest pick that still holds up and costs a third less or more: a few cents either way is no reason to switch */
  const cheaper = [...all].reverse().find((p) => p.name !== m.name && p.name !== best?.name && main.cost / p.cost >= 1.5);
  if (cheaper) {
    const x = main.cost / cheaper.cost;
    out.push({ model: mediaOf(cheaper.name)!, title: t('To spend less, take {name}', { name: cheaper.name }),
      text: t('{x}× cheaper, with {n} of 100 where this one has {mine}.', { x: x >= 10 ? String(Math.round(x)) : t.num(x, 1), n: cheaper.pts, mine: main.pts }),
      label: t(priceLabel[m.kind]), mine: money(main.cost, t.lang), value: money(cheaper.cost, t.lang) });
  }
  return out.filter((x) => x.model);
}

const BEST_Q: Record<MediaKind, string> = { image: _('Is {name} the best image model?'), video: _('Is {name} the best video model?'), voice: _('Is {name} the best voice model?') };
/** Questions people ask, answered from the same numbers. */
export function faqOf(m: MediaModel, t: T = EN): { q: string; a: string }[] {
  const main = spotsOf(m, t)[0]; const kin = MEDIA.filter((x) => x.maker === m.maker && x.slug !== m.slug).map((x) => x.name);
  const out = [{ q: t('Who makes {name}?', { name: m.name }), a: kin.length ? t('{maker}. It also makes {models}.', { maker: makerName(m.maker), models: t.list(kin) }) : t('{maker}.', { maker: makerName(m.maker) }) }];
  if (!main) return out;
  const unit = t(main.job.unit); const best = ranking(main.job.id)[0];
  out.push({ q: t('What does {name} cost?', { name: m.name }), a: `${t('{amount} {unit} through the API.', { amount: money(main.cost, t.lang), unit })}${m.kind === 'video' ? ` ${t(CLIP_NOTE)}` : ''}` });
  out.push({ q: t(BEST_Q[m.kind], { name: m.name }),
    a: main.rank === 1 ? t('Yes. On this list it is first of {of} for {job}.', { of: main.of, job: t.low(t(main.job.name)) }) : t('No. On this list {best} is first of {of} for {job}, and {name} is number {rank}.', { best: best.name, of: main.of, job: t.low(t(main.job.name)), name: m.name, rank: main.rank }) });
  return out;
}

/* ---- Two or three models of one kind next to each other ---- */

export const MOST = 3;
/** The models in an address: known, of the same kind as the first one, different, three at most. Fewer than two is no comparison. */
export function chosenMedia(slugs: unknown): MediaModel[] {
  const list = typeof slugs === 'string' ? slugs.split(',') : Array.isArray(slugs) ? slugs : [];
  const found = list.slice(0, 10).flatMap((s) => (typeof s === 'string' && mediaBySlug(s.trim())) || []);
  const kind = found[0]?.kind; const out = [...new Set(found.filter((m) => m.kind === kind))].slice(0, MOST);
  return out.length > 1 ? out : [];
}
/** The first three of a kind, the comparison a kind opens with. */
export const startOf = (kind: MediaKind) => ofKind(kind).slice(0, MOST);
export const mediaCompareUrl = (models: MediaModel[], t: T = EN) => t.path(`/models/compare/?m=${models.map((m) => m.slug).join(',')}`);

/** One row of the table: a cell for each model. `win`: the best of these where they differ. */
export interface MCell { big: string; small: string; win: boolean }
export interface MRow { id: string; label: string; note: string; icon?: string; cells: MCell[] }
export interface MSheet { kind: MediaKind; models: MediaModel[]; take: number; head: string; why: string[]; rows: MRow[]; path: string }

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
function row(id: string, label: string, note: string, n: (number | undefined)[], show: (v: number, i: number) => [string, string], best: 'high' | 'low', t: T, icon?: string): MRow {
  const known = n.filter((x): x is number => x !== undefined); const top = best === 'low' ? Math.min(...known) : Math.max(...known); const differ = new Set(known).size > 1;
  return { id, label, note, icon, cells: n.map((v, i) => (v === undefined ? { big: '', small: t('Not on this list'), win: false } : { big: show(v, i)[0], small: show(v, i)[1], win: differ && v === top })) };
}

/** The answer, the reasons and the table: the main list decides, a gap too small to call goes to the cheaper one. */
export function mediaSheet(models: MediaModel[], t: T = EN): MSheet {
  const kind = models[0].kind; const spots = models.map((m) => spotsOf(m, t)); const main = mainJob(kind); const at = spots.map((s) => s.find((x) => x.job.id === main.id));
  const rows: MRow[] = [
    row('price', t(priceLabel[kind]), kind === 'video' ? t('Of the clip, length not given') : kind === 'voice' ? t('Read aloud through the API') : t('Through the API'), at.map((s) => s?.cost), (v) => [money(v, t.lang), t(main.unit)], 'low', t),
    ...kindOf(kind).jobs.map((id) => { const job = jobOf(id); return row(`job-${id}`, t(job.name), t('Points of 100'), spots.map((s) => s.find((x) => x.job.id === id)?.pts), (v, i) => { const s = spots[i].find((x) => x.job.id === id)!; return [String(v), t('number {rank} of {of}', { rank: s.rank, of: s.of })]; }, 'high', t, id); }),
    row('score', t('Score in the vote'), t('{source}, more is better', { source: main.source }), at.map((s) => s?.score), (v) => [String(v), ''], 'high', t),
  ];
  /* the one with the most points on the main list; within the gap that does not count, the cheaper one */
  const ranked = models.map((m, i) => ({ m, i, s: at[i] })).filter((x) => x.s).sort((a, b) => b.s!.pts - a.s!.pts || a.s!.cost - b.s!.cost);
  const top = ranked[0]; const close = ranked.filter((x) => top && top.s!.pts - x.s!.pts <= LEVEL); const take = close.length ? close.sort((a, b) => a.s!.cost - b.s!.cost)[0] : top;
  const why: string[] = []; let head = t('No winner here');
  if (take) {
    const level = close.length > 1;
    head = t('{name} wins', { name: take.m.name });
    why.push(level ? t('Level on {job} with {others}, and it costs less.', { job: t.low(t(main.name)), others: t.list(close.filter((x) => x !== take).map((x) => x.m.name)) }) : t('Best for {job}: {n} of 100.', { job: t.low(t(main.name)), n: take.s!.pts }));
    for (const x of ranked.filter((y) => y !== take)) {
      const wins = winsOf100(take.s!.score, x.s!.score); const c = take.s!.cost / x.s!.cost;
      if (wins !== 50) why.push(t('In a vote, people pick {a} over {b} {n} times in 100.', { a: take.m.name, b: x.m.name, n: wins }));
      if (c >= 1.5) why.push(t('{name} costs {x}× less.', { name: x.m.name, x: t.num(c, c >= 10 ? 0 : 1) }));
    }
  }
  return { kind, models, take: take ? take.i : -1, head, why, rows, path: mediaCompareUrl(models, t) };
}

/** The sheet as markup, for the server and again in the browser after every change. `icon` draws a job icon. */
export function mediaHtml(s: MSheet, icon: (id: string) => string, t: T = EN): { head: string; why: string; cards: string; table: string } {
  const mark = (maker: string, on: boolean) => `<i class="ky${on ? ' on' : ''}" aria-hidden="true"><svg viewBox="0 0 24 24"><use href="#mk-${maker}"></use></svg></i>`;
  const job = mainJob(s.kind);
  return {
    head: esc(s.head),
    why: s.why.map((x) => `<li>${esc(x)}</li>`).join(''),
    cards: s.models.map((m, i) => { const sp = spotsOf(m, t).find((x) => x.job.id === job.id);
      return `<article class="mx-c${i === s.take ? ' is-take' : ''}">${mark(m.maker, i === s.take)}<div><h3><a href="${t.path(`/models/${m.slug}/`)}">${esc(m.name)}</a></h3><p>${esc(makerName(m.maker))}</p></div>`
        + `<dl><div><dt>${esc(t(job.name))}</dt><dd>${sp ? `${sp.pts}<small> ${esc(t('of 100'))}</small>` : esc(t('Not on this list'))}</dd></div><div><dt>${esc(t('Price'))}</dt><dd>${sp ? `${esc(money(sp.cost, t.lang))}<small> ${esc(t(job.unit))}</small>` : esc(t('No data'))}</dd></div></dl></article>`; }).join(''),
    table: `<table class="mx-t"><thead><tr><td></td>${s.models.map((m, i) => `<th scope="col">${mark(m.maker, i === s.take)}<span>${esc(m.name)}</span></th>`).join('')}</tr></thead><tbody>${s.rows.map((r) => `<tr data-line="${r.id}"><th scope="row">${r.icon ? icon(r.icon) : ''}<span>${esc(r.label)}<small>${esc(r.note)}</small></span></th>${r.cells.map((c) => `<td${c.win ? ' class="is-w"' : c.big ? '' : ' class="is-no"'}><b>${c.big ? esc(c.big) : esc(t('No data'))}</b>${c.small ? `<small>${esc(c.small)}</small>` : ''}${c.win ? `<span class="sr-only">${esc(t(', the best here'))}</span>` : ''}</td>`).join('')}</tr>`).join('')}</tbody></table>`,
  };
}

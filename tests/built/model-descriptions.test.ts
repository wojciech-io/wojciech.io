import { describe, expect, it } from 'vitest';
import { MODEL_LANGS } from '../../src/lib/models-i18n';
import { html, meta, requireDist } from './helpers';

/** Search results cut a description after about 160 characters. Read on the built page, with its numbers and dates filled in. */
requireDist();
const LIMIT = 160;
const PAGES = ['/models/', '/models/jobs/', '/models/compare/', '/models/all/', '/models/method/', '/models/connect/'];
const text = (s: string) =>
  s.replace(/&#(\d+);/g, (_, n: string) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n: string) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');

describe('descriptions of the model pages', () => {
  it.each(['en', ...MODEL_LANGS])(`%s fits in ${LIMIT} characters`, (lang) => {
    const wrong: string[] = [];
    for (const page of PAGES) {
      const path = lang === 'en' ? page : `/${lang}${page}`;
      const description = text(meta(html(path), 'description') ?? '');
      const size = [...description].length;
      if (!size) wrong.push(`${path}: no description`);
      if (size > LIMIT) wrong.push(`${path}: ${size} characters: ${description}`);
      if (/\{\w+\}/.test(description)) wrong.push(`${path}: a placeholder is not filled: ${description}`);
    }
    expect(wrong).toEqual([]);
  });
});

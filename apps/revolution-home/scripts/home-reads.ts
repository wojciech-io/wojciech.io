import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { load } from 'js-yaml';
import { TRANSLATED_LOCALES } from '../../../src/data/revolution-i18n/locales';
import { readMinutes } from '../../../src/lib/insights';
import { coverFile } from '../src/data/cover-file';

interface Frontmatter {
  title: string;
  description: string;
  category?: string;
  publishedAt: Date | string;
  draft?: boolean;
}

function article(file: string) {
  const mdx = readFileSync(file, 'utf8');
  const header = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/.exec(mdx);
  if (!header) throw new Error(`Missing frontmatter in ${file}`);
  const data = load(header[1]) as Frontmatter;
  return { ...data, publishedAt: new Date(data.publishedAt), body: mdx.slice(header[0].length) };
}

function copyOf(post: ReturnType<typeof article>, lang: string, locale: string) {
  const sentences = new Intl.Segmenter(locale, { granularity: 'sentence' });
  const [first] = sentences.segment(post.description);
  return { title: post.title, summary: first?.segment.trim() ?? post.description, minutes: readMinutes(post.body, lang) };
}

export function homeReads(root: string, now = new Date()) {
  const content = join(root, 'src/content/insights');
  const covers = join(root, 'public/revolution/h/covers');
  const published = (post: ReturnType<typeof article>) => !post.draft && post.publishedAt <= now;
  return readdirSync(content).filter((file) => file.endsWith('.mdx')).sort()
    .map((file) => ({ slug: file.slice(0, -4), post: article(join(content, file)) }))
    .filter(({ slug, post }) => published(post) && ['', '-s', '-d', '-d-s'].every((suffix) =>
      existsSync(join(covers, coverFile(slug) + suffix + '.webp'))))
    // Stable sort keeps equal dates in slug order, independent of the filesystem.
    .sort((a, b) => b.post.publishedAt.getTime() - a.post.publishedAt.getTime())
    .slice(0, 3)
    .map(({ slug, post }) => {
      const copy: Record<string, ReturnType<typeof copyOf>> = { en: copyOf(post, 'en', 'en') };
      for (const { key: lang, htmlLang } of TRANSLATED_LOCALES) {
        const path = join(content, lang, slug + '.mdx');
        if (!existsSync(path)) continue;
        const local = article(path);
        if (published(local)) copy[lang] = copyOf(local, lang, htmlLang);
      }
      return {
        slug, category: post.category, date: post.publishedAt.toISOString().slice(0, 10),
        copy,
      };
    });
}

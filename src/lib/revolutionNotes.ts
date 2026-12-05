/**
 * The working notes of the /revolution/ preview. Each file in src/revolution/notes holds only what is
 * its own: a JSON header, the sections between the page header and the footer, and the footer headline.
 * The head, the chrome and the scripts come from src/revolution/*.astro.
 */
export interface RevolutionNote {
  slug: string;
  title: string;
  description: string;
  /** Name of a React demo built by apps/revolution-demos, when the note embeds one. */
  demo?: string;
  main: string;
  footline: string;
}

const SHAPE = /^<!--note (\{.*\})-->\n([\s\S]*)<!--footline-->\n([\s\S]*)$/;

export function parseNote(slug: string, source: string): RevolutionNote {
  const found = SHAPE.exec(source);
  if (!found) throw new Error(`revolution note ${slug}: expected a <!--note {...}--> header and a <!--footline--> marker`);
  const [, meta, main, footline] = found;
  return { slug, ...(JSON.parse(meta!) as Pick<RevolutionNote, 'title' | 'description' | 'demo'>), main: main!, footline: footline!.trim() };
}

export function revolutionNotes(): RevolutionNote[] {
  const files = import.meta.glob<string>('../revolution/notes/*.html', { query: '?raw', import: 'default', eager: true });
  return Object.entries(files).map(([path, source]) => parseNote(path.split('/').pop()!.replace('.html', ''), source));
}

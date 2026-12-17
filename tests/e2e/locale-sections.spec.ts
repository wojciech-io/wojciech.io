import { test, expect } from '@playwright/test';

/**
 * The Home in every language shows its section headings in that language, not in English, and says its language.
 * The translations live in src/data/revolution-i18n/ and are swapped in by the build and again by React, so this
 * reads the page after React has started.
 */

const SECTIONS = {
  '/': { lang: 'en', cases: 'Cases', apps: 'Apps I built', work: 'How we can work', references: 'References', people: 'People I worked with', more: 'Read more' },
  '/de/': { lang: 'de-DE', cases: 'Fallstudien', apps: 'Apps, die ich gebaut habe', work: 'So können wir zusammenarbeiten', references: 'Referenzen', people: 'Mit wem ich gearbeitet habe', more: 'Mehr lesen' },
  '/pl/': { lang: 'pl', cases: 'Case studies', apps: 'Aplikacje, które zbudowałem', work: 'Jak możemy współpracować', references: 'Referencje', people: 'Ludzie, z którymi pracowałem', more: 'Czytaj więcej' },
  '/jp/': { lang: 'ja-JP', cases: '事例', apps: 'つくったアプリ', work: 'ご一緒する方法', references: '推薦コメント', people: '一緒に働いた人たち', more: '続きを読む' },
  '/it/': { lang: 'it-IT', cases: 'Case study', apps: 'App che ho costruito', work: 'Come possiamo lavorare insieme', references: 'Referenze', people: 'Persone con cui ho lavorato', more: 'Leggi altro' },
} as const;

for (const [path, { lang, ...words }] of Object.entries(SECTIONS)) {
  test(`${path} has its section headings in its own language`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(path);
    await page.waitForFunction(() => !(window as unknown as { __wioEarly?: unknown }).__wioEarly); // React has taken over
    await expect(page.locator('html')).toHaveAttribute('lang', lang);
    await expect(page.locator('#root h1').filter({ visible: true })).toHaveCount(1);
    const seen = () => page.locator('#root main').locator('h2, .eyebrow').evaluateAll((els) => els.map((e) => (e as HTMLElement).innerText.replace(/\s+/g, ' ').trim().toLowerCase()));
    // Japanese wraps without spaces, so a line break may or may not come out as one
    const norm = (t: string) => (path === '/jp/' ? t.replace(/\s/g, '') : t).toLowerCase();
    for (const word of Object.values(words)) await expect.poll(async () => (await seen()).map(norm), `"${word}" on ${path}`).toContain(norm(word));
  });
}

test('the English Home has one headline and its Book a call link', async ({ page }) => {
  await page.goto('/?hero=a');
  const h1 = page.locator('h1');
  await expect(h1).toHaveCount(1);
  await expect(h1).toContainText('Your CRM knows who');
  await expect(page.getByRole('link', { name: /Book a call/ }).first()).toBeAttached();
});

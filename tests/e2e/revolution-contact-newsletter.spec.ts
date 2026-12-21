import { test, expect, type Page } from '@playwright/test';

// The question a visitor typed into a prompt arrives on the contact page as ?q=, and AI Espresso asks for a consent
// before it takes an address. Nothing here reaches a real inbox: the form posts only on wojciech.io, and /api/subscribe is refused.
const QUESTION = 'Leads go cold & <b>nobody</b> "calls" 100%?';
const field = (page: Page) => page.locator('.c-card textarea');

test.describe('Contact page: ?q=', () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.route(/^https?:\/\/(?!127\.0\.0\.1|localhost)/, (r) => r.abort());
  });

  test('puts the question into the message field as plain text and into the brief', async ({ page }) => {
    await page.goto(`/contact/?q=${encodeURIComponent(QUESTION)}`);
    await expect(field(page)).toHaveValue(QUESTION);
    await expect(page.locator('.c-pre')).toContainText(QUESTION);
    await expect(page.locator('.c-pre b')).toHaveCount(0);
  });

  test('takes the question out of the address and keeps it over a reload, with other parameters left alone', async ({ page }) => {
    await page.goto(`/contact/?size=1&q=${encodeURIComponent(QUESTION)}`);
    await expect(field(page)).toHaveValue(QUESTION);
    await expect.poll(() => new URL(page.url()).search).toBe('?size=1');
    await page.reload();
    await expect(field(page)).toHaveValue(QUESTION);
  });

  test('cuts a question that is too long and ignores an empty one', async ({ page }) => {
    await page.goto(`/contact/?q=${'a'.repeat(1500)}`);
    await expect(field(page)).toHaveValue('a'.repeat(1000));
    await page.goto('/contact/?q=%20%20');
    await expect(page.locator('.c-card__acts button')).toBeVisible();
    await expect(field(page)).toHaveValue('');
  });

  test('works on a translated page', async ({ page }) => {
    await page.goto(`/pl/contact/?q=${encodeURIComponent('Leady stygną po demo')}`);
    await expect(field(page)).toHaveValue('Leady stygną po demo');
  });
});

test.describe('AI Espresso: the sign-up form', () => {
  async function openForm(page: Page, device: 'desktop' | 'phone', path = '/newsletter/') {
    await page.setViewportSize(device === 'phone' ? { width: 390, height: 844 } : { width: 1440, height: 900 });
    const posts: string[] = [];
    await page.route(/^https?:\/\/(?!127\.0\.0\.1|localhost)/, (r) => r.abort());
    await page.route('**/api/subscribe', (r) => { posts.push(r.request().url()); return r.abort(); });
    await page.goto(path);
    const form = page.locator('main form.q-nlf').first();
    // The script draws the page again over the ready HTML, so on a slow start the first form can go away mid-scroll.
    await expect(async () => { await form.scrollIntoViewIfNeeded({ timeout: 2_000 }); }).toPass({ timeout: 15_000 });
    return { form, posts };
  }

  for (const device of ['desktop', 'phone'] as const) {
    test(`needs an email address and the consent, then asks to confirm by email (${device})`, async ({ page }) => {
      const { form, posts } = await openForm(page, device);
      const button = form.getByRole('button', { name: 'Subscribe free' });
      await button.click();
      await expect(form.getByRole('status')).toHaveText('Please enter a valid email address.');
      await form.getByRole('textbox', { name: 'Email address' }).fill('reader@example.com');
      await button.click();
      await expect(form.getByRole('status')).toContainText('tick the consent box');
      await form.getByRole('checkbox').check();
      await button.click();
      await expect(page.getByText('One click left. Check your inbox.').first()).toBeVisible();
      expect(posts).toEqual([]); // the endpoint is called on wojciech.io only
    });
  }

  for (const lang of ['pl', 'de', 'ar']) test(`speaks the language of the page (${lang})`, async ({ page }) => {
    const { form } = await openForm(page, 'desktop', `/${lang}/newsletter/`);
    const button = form.locator('button');
    await expect(button).not.toContainText('Subscribe');
    await form.locator('input[type="email"]').fill('reader@example.com');
    await button.click();
    await expect(form.getByRole('status')).not.toBeEmpty();
    await expect(form.getByRole('status')).not.toContainText('consent');
    await form.locator('input[type="checkbox"]').check();
    await button.click();
    await expect(page.locator('.q-nlok b').first()).toBeVisible();
    await expect(page.locator('.q-nlok').first()).not.toContainText(/One click left|We sent|Nothing after/);
  });
});

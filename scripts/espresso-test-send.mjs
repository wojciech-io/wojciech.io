#!/usr/bin/env node
/* Sends AI Espresso test issues to the owner's own inbox, and nowhere else.

   node scripts/espresso-test-send.mjs <built issue>...   (each built by scripts/espresso-email.mjs: <name>.html/.txt/.json)

   Run by .github/workflows/espresso-test-send.yml, which holds RESEND_API_KEY; the key never reaches a terminal. The
   recipient is fixed below and is not an argument: this script cannot mail a reader. The reader's two placeholders become
   a mailto unsubscribe and the newsletter page, and the subject says it is a test. */
import { readFile } from 'node:fs/promises';

const TO = 'hello@wojciech.io';
const FROM = 'Wojciech from AI Espresso <hello@wojciech.io>';
const UNSUBSCRIBE = 'mailto:hello@wojciech.io?subject=Unsubscribe';

const key = process.env.RESEND_API_KEY;
if (!key) { console.error('RESEND_API_KEY is not set: nothing sent.'); process.exit(1); }
const bases = process.argv.slice(2);
if (!bases.length) { console.error('usage: node scripts/espresso-test-send.mjs <built issue>...'); process.exit(2); }

const fill = (s) => s.replaceAll('{{UNSUBSCRIBE_URL}}', UNSUBSCRIBE).replaceAll('{{PREFERENCES_URL}}', 'https://wojciech.io/newsletter/');
let failed = 0;
for (const base of bases) {
  const [html, text, meta] = await Promise.all([readFile(`${base}.html`, 'utf8'), readFile(`${base}.txt`, 'utf8'), readFile(`${base}.json`, 'utf8').then(JSON.parse)]);
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: FROM, to: [TO], reply_to: TO,
      subject: `[Test] ${meta.subject}`,
      html: fill(html), text: fill(text),
      headers: { 'List-Unsubscribe': `<${UNSUBSCRIBE}>` },
    }),
  });
  const body = await res.text();
  console.log(`${base}: Resend HTTP ${res.status} ${res.ok ? body : body.slice(0, 300)}`);
  if (!res.ok) failed++;
}
process.exit(failed ? 1 : 0);

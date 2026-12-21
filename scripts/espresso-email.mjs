// Builds AI Espresso mails from the templates in apps/subscribe/src/email, without sending anything.
//
//   node scripts/espresso-email.mjs issue path/to/2026-12-04.en.json   one issue: the HTML, the text part, the subject
//   node scripts/espresso-email.mjs samples                            the confirmation, the welcome note, the sample issues
//
//   --out <folder>   where the files go (default output/email, which git ignores)
//   --local          point the pictures and the font at public/ on this disk, to look at a mail before it is deployed;
//                    a file built this way is for the eyes only and must never be sent
//
// An issue file is checked first (parseIssue): a missing field, a dash, a link that is not https or a missing source
// stops the build with the name of the field. The HTML keeps {{UNSUBSCRIBE_URL}} and {{PREFERENCES_URL}}; the sender
// swaps them per reader and puts the first one into the List-Unsubscribe header.
import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import { confirmationEmail } from '../apps/subscribe/src/email/confirmation.ts';
import { issueEmail, parseIssue } from '../apps/subscribe/src/email/issue.ts';
import { welcomeEmail } from '../apps/subscribe/src/email/welcome.ts';

const at = (p) => new URL(p, import.meta.url).pathname;
const args = process.argv.slice(2);
const flag = (name) => { const i = args.indexOf(name); return i < 0 ? undefined : args.splice(i, 2)[1]; };
const out = flag('--out') ?? at('../output/email');
const local = args.includes('--local') && args.splice(args.indexOf('--local'), 1).length > 0;
const [command, file] = args;

const onDisk = (html) => html.replaceAll('https://wojciech.io/images/email/', pathToFileURL(at('../public/images/email/')).href);

async function write(name, mail) {
  await mkdir(out, { recursive: true });
  await writeFile(`${out}/${name}.html`, local ? onDisk(mail.html) : mail.html);
  await writeFile(`${out}/${name}.txt`, mail.text);
  await writeFile(`${out}/${name}.json`, `${JSON.stringify({ subject: mail.subject, preheader: mail.preheader }, null, 2)}\n`);
  console.log(`${name}: "${mail.subject}" (${Math.round(Buffer.byteLength(mail.html) / 1024)} KB of HTML)`);
}

const issueFrom = async (path) => {
  const issue = parseIssue(JSON.parse(await readFile(path, 'utf8')));
  return [`${issue.date}.${issue.lang}`, issueEmail(issue)];
};

if (command === 'issue' && file) {
  await write(...await issueFrom(file));
} else if (command === 'samples') {
  const sample = { email: 'reader@example.com', confirmUrl: 'https://subscribe.wojciech.io/api/confirm?token=00000000-0000-4000-8000-000000000000' };
  await write('confirmation', confirmationEmail(sample));
  await write('welcome', welcomeEmail({ email: sample.email, unsubscribeUrl: '{{UNSUBSCRIBE_URL}}', preferencesUrl: '{{PREFERENCES_URL}}' }));
  const folder = at('../apps/subscribe/src/email/samples/');
  for (const name of (await readdir(folder)).filter((n) => n.endsWith('.json')).sort()) await write(...await issueFrom(folder + name));
} else {
  console.error('usage: node scripts/espresso-email.mjs issue <file.json> | samples  [--out <folder>] [--local]');
  process.exit(1);
}
if (local) console.log('Built with --local: these files load pictures from this disk and are not for sending.');

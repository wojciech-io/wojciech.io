import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import './lead-helpers';
import type { LeadRow } from '../../functions/_utils/lead-db';
import { alertMail, briefFailedMail, confirmationMail, draftMail, draftReadyMail } from '../../functions/_utils/lead-mail';

/**
 * The looks of the Book a call mails. The words are the plain part's; these tests hold that the HTML part says the
 * same, that its pictures exist, and that nothing a visitor typed can become markup.
 */
const PAGE = 'https://wojciech.io/api/leads/draft?id=lead-1&t=token';
const lead = (over: Partial<LeadRow> = {}): LeadRow => ({
  id: 'lead-1', created_at: '', updated_at: '', name: 'Ada Tester', email: 'ada@acme.example.test', company: 'Acme', company_domain: 'acme.example.com',
  free_email: 0, team_size: '20 to 100', problem: 'leads-go-cold', role: 'sales', path: null, question: 'Why do they stop replying?\nSecond line.',
  newsletter: 0, consent_version: '', lang: 'en', status: 'received', meeting_at: null, meeting_tz: 'Europe/Warsaw', meeting_url: null, cal_booking_uid: null,
  confirm_sent_at: null, draft_sent_at: null, brief_token: null, brief_json: null, brief_flags: null, brief_at: null, brief_expires_at: null,
  brief_attempts: 0, brief_error: null, ...over,
});
const booked = { meeting_at: '2099-01-20T23:30:00.000Z' }; // the 21st in Warsaw
const brief = `https://wojciech.io/brief/${'k'.repeat(43)}`;
const draftOf = (l: LeadRow) => draftReadyMail(l, 'owner@example.test', draftMail(l, brief), PAGE, ['Check the name.']);
const all = {
  'confirmation en, booked': confirmationMail(lead(booked)),
  'confirmation pl, booked': confirmationMail(lead({ ...booked, lang: 'pl' })),
  'confirmation en, no time': confirmationMail(lead()),
  'confirmation pl, no time': confirmationMail(lead({ lang: 'pl' })),
  alert: alertMail(lead(), 'owner@example.test', { draftUrl: PAGE, sheetUrl: 'https://docs.google.com/spreadsheets/d/x' }),
  'draft ready': draftOf(lead(booked)),
  'brief failed': briefFailedMail(lead(), 'owner@example.test', 'site down', PAGE),
};

describe('every Book a call mail', () => {
  for (const [name, mail] of Object.entries(all)) {
    it(`${name}: HTML with one title, and a plain part without markup`, () => {
      expect(mail.html).toMatch(/^<!doctype html>/);
      expect(mail.html!.match(/<h1\b/g)).toHaveLength(1);
      expect(mail.html).toContain('prefers-color-scheme:dark');
      expect(Buffer.byteLength(mail.html!)).toBeLessThan(102 * 1024);
      expect(mail.text.length).toBeGreaterThan(100);
      expect(mail.text).not.toMatch(/<[a-z]/i);
      expect(mail.html).not.toContain('AI Espresso</a>');
    });
    it(`${name}: every picture is in public/ and has a size and alt text`, () => {
      const imgs = [...mail.html!.matchAll(/<img\b[^>]*>/g)].map((m) => m[0]);
      expect(imgs.length).toBeGreaterThan(1);
      for (const img of imgs) {
        expect(img).toMatch(/ width="\d+" height="\d+" alt="/);
        const src = img.match(/src="https:\/\/wojciech\.io(\/images\/email\/[^"?]+)/)?.[1];
        expect(src, img).toBeTruthy();
        expect(existsSync(join(__dirname, '../../public', src!)), src).toBe(true);
      }
    });
    it(`${name}: no long dashes`, () => {
      expect(mail.html!.replace(/<style>[\s\S]*?<\/style>/g, '') + mail.text).not.toMatch(/[\u2014\u2013]/);
    });
  }
  it('has a picture for every day of a month', () => {
    for (let d = 1; d <= 31; d++) expect(existsSync(join(__dirname, `../../public/images/email/call/cubes-${d}.jpg`)), `${d}`).toBe(true);
  });
});

describe('the confirmation', () => {
  it('shows the day in the time zone of the visitor, and no booking button once there is a time', () => {
    for (const [mail, day, time] of [[all['confirmation en, booked'], '21 January', '00:30'], [all['confirmation pl, booked'], '21 stycznia', '00:30']] as const) {
      expect(mail.html).toContain('/call/cubes-21.jpg');
      expect(mail.html).toMatch(new RegExp(`${day} <span[^>]*>${time}&nbsp;`));
      expect(mail.text).toContain(`${day}, ${time}`);
      expect(mail.html).not.toContain('cal.com');
    }
  });
  it('without a time leads to the calendar with the id of the lead', () => {
    for (const mail of [all['confirmation en, no time'], all['confirmation pl, no time']]) {
      expect(mail.html).toContain('https://cal.com/wojciech-luszczynski/30-minutes?metadata%5BleadId%5D=lead-1');
      expect(mail.html).toContain('/call/cubes-blank.jpg');
    }
  });
  it('is Polish for a Polish lead', () => {
    expect(all['confirmation pl, booked'].html).toContain('<html lang="pl"');
    expect(all['confirmation pl, booked'].html).toContain('alt="Rozmowa umówiona"');
  });
});

describe('a private address: `company` holds the name and there is no team size', () => {
  const alone = (over: Partial<LeadRow> = {}) => lead({ company: 'Ada Tester', company_domain: null, email: 'ada@mail.example.test', free_email: 1, team_size: '', ...over });
  it('no mail speaks of the person as a company', () => {
    for (const lang of ['en', 'pl'] as const) {
      const l = alone({ lang });
      for (const mail of [confirmationMail(l), confirmationMail({ ...l, ...booked }), draftMail(l, brief), draftOf(l)]) {
        expect(`${mail.subject} ${mail.text} ${mail.html ?? ''}`).not.toMatch(/(at|w|stronę) Ada Tester|Ada Tester: /);
      }
    }
    expect(draftMail(alone(), brief).subject).toBe('What I would check first');
    expect(draftMail(alone({ lang: 'pl' }), brief).subject).toBe('Od czego zacząć');
  });
  it('an alert takes the name as its title, once, and has no empty row', () => {
    for (const mail of [alertMail(alone(), 'o@example.test'), briefFailedMail(alone(), 'o@example.test', 'x')]) {
      expect(mail.html).toMatch(/<h2[^>]*>Ada Tester<\/h2>/);
      expect(mail.html).not.toMatch(/>(Name|Company|Website|Team size)<\/p>/);
      expect(mail.text).not.toMatch(/^(Company|Team size):/m);
    }
  });
});

describe('the alerts', () => {
  it('carry what the form said, the question with its line breaks, and the links', () => {
    for (const mail of [all.alert, all['brief failed']]) {
      for (const s of ['Acme', 'Ada Tester', 'Leads go cold', 'Why do they stop replying?<br>Second line.', 'mailto:ada@acme.example.test', 'https://wojciech.io/api/leads/draft?id=lead-1&amp;t=token']) expect(mail.html).toContain(s);
    }
    expect(all.alert.html).toContain('https://docs.google.com/spreadsheets/d/x');
  });
  it('leave the question out when there is none', () => {
    expect(all.alert.html).toContain('What they wrote');
    expect(alertMail(lead({ question: null }), 'o@example.test').html).not.toMatch(/What they wrote|\(none\)/);
  });
  it('the draft: its brief link works, and the full stop after a link stays out of it', () => {
    expect(all['draft ready'].html).toContain(`<a href="${brief}"`);
    expect(all['draft ready'].html).toContain('Check the name.');
    const mail = draftReadyMail(lead(), 'o@example.test', { to: 'a@example.test', subject: 's', text: 'See https://example.com/a?b=1&c=2. Bye' }, PAGE, []);
    expect(mail.html).toContain('<a href="https://example.com/a?b=1&amp;c=2" ');
    expect(mail.html).not.toContain('Check before sending');
  });
  it('escapes what the visitor typed, in every mail', () => {
    const bad = lead({ name: '<b>x</b>', company: '"><img src=x>', question: '<script>1</script> https://a.example/"onclick="x' });
    for (const mail of [confirmationMail(bad), confirmationMail({ ...bad, ...booked }), alertMail(bad, 'o@example.test'), draftOf(bad), briefFailedMail(bad, 'o@example.test', 'x')]) {
      for (const raw of ['<b>x', '<img src=x', '<script', '"onclick=']) expect(mail.html).not.toContain(raw);
      expect(mail.html).toContain('&lt;b&gt;x&lt;/b&gt;');
    }
  });
});

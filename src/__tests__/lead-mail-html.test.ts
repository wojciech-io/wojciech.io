import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import './lead-helpers';
import type { LeadRow } from '../../functions/_utils/lead-db';
import { TIME_W } from '../../functions/_utils/lead-mail-pics';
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
  it('has a picture for every quarter of a day', () => {
    expect(Object.keys(TIME_W)).toHaveLength(96);
    for (const t of Object.keys(TIME_W)) expect(existsSync(join(__dirname, `../../public/images/email/call/time-${t.replace(':', '')}.png`)), t).toBe(true);
  });
});

describe('the confirmation', () => {
  it('shows the day in the time zone of the visitor, and no booking button once there is a time', () => {
    for (const [mail, day, time] of [[all['confirmation en, booked'], '21 January', '00:30'], [all['confirmation pl, booked'], '21 stycznia', '00:30']] as const) {
      expect(mail.html).toMatch(new RegExp(`<h1[^>]*>\\S+ ${day}<br><img [^>]*/call/time-0030\\.png"[^>]* alt="${time}"[^>]*> <span[^>]*>CET</span></h1>`));
      expect(mail.text).toContain(`${day}, ${time}`);
      expect(mail.html).not.toContain('cal.com');
    }
  });
  it('without a time leads to the calendar with the id of the lead', () => {
    for (const mail of [all['confirmation en, no time'], all['confirmation pl, no time']]) {
      expect(mail.html).toContain('https://cal.com/wojciech-luszczynski/30-minutes?metadata%5BleadId%5D=lead-1');
      expect(mail.html).toContain('/call/button-calendar-');
    }
  });
  it('sets an hour without a picture as text', () => {
    const { html } = confirmationMail(lead({ meeting_at: '2099-01-20T11:10:00.000Z' }));
    expect(html).toMatch(/<h1[^>]*>\w+ 20 January<br><span[^>]*>12:10<\/span>/);
    expect(html).not.toContain('/call/time-');
  });
  it('says the same in the plain part, also without a topic, a note or a company', () => {
    const none = { problem: null, question: null };
    const cases: [Partial<LeadRow>, string][] = [
      [{}, 'Your topic: leads go cold. We will start there.'], [{ problem: null }, 'Thanks for the note. We will start with it.'], [none, 'We will start with what you want fixed.'],
      [{ lang: 'pl' }, 'piszesz, że leady stygną. Od tego zaczniemy rozmowę.'], [{ lang: 'pl', problem: null }, 'dzięki za wiadomość. Od niej zaczniemy rozmowę.'], [{ ...none, lang: 'pl' }, 'Zaczniemy od tego, co chcesz naprawić.'],
    ];
    for (const [over, words] of cases) {
      const mail = confirmationMail(lead({ ...booked, ...over }));
      expect(mail.text).toContain(words);
      expect(mail.html!.replaceAll('\u00A0', ' ')).toContain(words);
    }
    expect(confirmationMail(lead({ ...booked, company: 'Ada Tester' })).text).toContain('what I would check first.');
  });
  it('is Polish for a Polish lead', () => {
    expect(all['confirmation pl, booked'].html).toContain('<html lang="pl"');
    expect(all['confirmation pl, booked'].html).toContain('w zaproszeniu');
  });
  it('heads the ticket with who the call is with, names the guest and shows the photo once', () => {
    for (const [mail, words] of [[all['confirmation en, booked'], ['1:1 call', 'with Wojciech Luszczynski', 'Guest']], [all['confirmation pl, booked'], ['Rozmowa 1:1', 'z&nbsp;Wojciechem Łuszczyńskim', 'Gość']]] as const) {
      for (const w of [...words, 'Ada Tester']) expect(mail.html).toContain(`>${w}</p>`);
      expect(mail.html!.split('avatar-2026.png')).toHaveLength(2);
    }
    expect(all.alert.html).not.toContain('avatar-2026.png');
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
      expect(mail.html).toMatch(/<h1[^>]*>Ada Tester<\/h1>/);
      expect(mail.html).not.toMatch(/>(Imię|Firma|Strona|Zespół)<\/p>/);
      expect(mail.text).not.toMatch(/^(Firma|Zespół):/m);
    }
  });
});

describe('the alerts', () => {
  it('carry what the form said, the question with its line breaks, and the links', () => {
    for (const mail of [all.alert, all['brief failed']]) {
      for (const s of ['Acme', 'Ada Tester', 'Leady stygną', '20 do 100 osób', 'Sprzedaż', 'Why do they stop replying?<br>Second line.', 'mailto:ada@acme.example.test', 'https://wojciech.io/api/leads/draft?id=lead-1&amp;t=token']) expect(mail.html!.replaceAll('\u00A0', ' ')).toContain(s);
    }
    expect(all.alert.html).toContain('https://docs.google.com/spreadsheets/d/x');
  });
  it('say what happened, in Polish, with or without a time', () => {
    for (const [mail, what] of [[all.alert, 'Nowe zgłoszenie'], [all['draft ready'], 'Szkic gotowy'], [all['brief failed'], 'Brief nieudany']] as const) {
      expect(mail.html).toContain(`>${what}</p>`);
      expect(mail.subject.startsWith(what)).toBe(true);
    }
    expect(all.alert.html).toContain('Jeszcze nieumówiony');
    expect(all.alert.text).toContain('Termin: jeszcze nieumówiony');
    const waiting = alertMail(lead(), 'o@example.test', { picked: { at: '2027-01-20T11:00:00Z', timeZone: 'Europe/Warsaw' } });
    expect(waiting.html).toMatch(/20 stycznia<\/p>[\s\S]*>12:00 CET<\/p>[\s\S]*>Czeka na potwierdzenie<\/p>/);
    // a confirmed time wins over the picked one
    expect(alertMail(lead(booked), 'o@example.test', { picked: { at: '2027-01-22T11:00:00Z', timeZone: 'Europe/Warsaw' } }).html).not.toMatch(/Czeka na|22 stycznia/);
    expect(all['draft ready'].html).toMatch(/21 stycznia<\/p>[\s\S]*>00:30 CET<\/p>/);
  });
  it('leave the question out when there is none', () => {
    expect(all.alert.text).toContain('Wiadomość:');
    const none = alertMail(lead({ question: null }), 'o@example.test');
    expect(none.text).not.toMatch(/Wiadomość:|null/);
    expect(none.html).not.toMatch(/null|undefined/);
  });
  it('without a draft page lead to a mail to the person', () => {
    expect(alertMail(lead(), 'o@example.test').html).toContain('alt="Napisz maila"');
  });
  it('translate the notes of the brief run, and keep one they do not know', () => {
    const notes = ['The website acme.example.com did not answer, so the brief uses the note only.', 'Something new.'];
    const mail = draftReadyMail(lead(), 'o@example.test', draftMail(lead(), brief), PAGE, notes);
    for (const s of ['Strona acme.example.com nie odpowiedziała', 'Something new.']) expect(mail.text).toContain(s);
    expect(briefFailedMail(lead(), 'o@example.test', 'model_error').text).toContain('model zwrócił błąd');
  });
  it('the draft: its brief link works, and the full stop after a link stays out of it', () => {
    expect(all['draft ready'].html).toContain(`<a href="${brief}"`);
    expect(all['draft ready'].html).toContain('Check the\u00A0name.');
    const mail = draftReadyMail(lead(), 'o@example.test', { to: 'a@example.test', subject: 's', text: 'See https://example.com/a?b=1&c=2. Bye' }, PAGE, []);
    expect(mail.html).toContain('<a href="https://example.com/a?b=1&amp;c=2" ');
    expect(mail.html).not.toContain('Sprawdź przed wysłaniem');
  });
  it('escapes what the visitor typed, in every mail', () => {
    const bad = lead({ name: '<b>x</b>', company: '"><img src=x>', question: '<script>1</script> https://a.example/"onclick="x' });
    for (const mail of [confirmationMail(bad), confirmationMail({ ...bad, ...booked }), alertMail(bad, 'o@example.test'), draftOf(bad), briefFailedMail(bad, 'o@example.test', 'x')]) {
      for (const raw of ['<b>x', '<img src=x', '<script', '"onclick=']) expect(mail.html).not.toContain(raw);
      expect(mail.html).toContain('&lt;b&gt;x&lt;/b&gt;');
    }
  });
});

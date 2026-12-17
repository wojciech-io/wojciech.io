/**
 * Presentation layer for About r8. Every fact comes from cv.ts (copied 1:1
 * from wojciech-io/wojciech.io src/data/cv.ts, origin/main e4778969) or from
 * the live About page / LinkedIn recommendations already used in round 7.
 * Nothing new is claimed here: `big` and `line` are short cuts of cv bullets.
 */
import { cvData } from './cv';

/** k: scale in the home strip. tall: a stacked mark (symbol over name), drawn taller on the case pictures; not where the picture has interface at its top.
    site: the owner's own homepage, where the logo links (logo-link.tsx) */
export interface Logo { src: string; alt: string; k?: number; tall?: boolean; site?: string }

export interface Role {
  key: string;
  company: string;
  title: string;
  period: string;
  contract?: boolean;
  bullets: string[];
  logos: Logo[];
  /** text logo when there is no clean file */
  wordmark?: string;
  /** the one number or phrase printed large on the photo. No percentage without a definition, a period and a source (TRESC-HOME 4.2) */
  big: string;
  /** one line under it, taken from a cv bullet */
  line: string;
  /** what the photo should show (placeholder caption) */
  photoBrief: string;
}

const exp = (company: string) => {
  const e = cvData.experience.find((x) => x.company === company);
  if (!e) throw new Error(`cv.ts has no role at ${company}`);
  return { title: e.role.en, period: e.period.replace(/\s*–\s*\n?/g, '–').replace(/\n/g, ''), contract: e.contract, bullets: e.bullets.en };
};

const r = (key: string, company: string, extra: Omit<Role, 'key' | 'company' | 'title' | 'period' | 'bullets' | 'contract'>): Role => ({ key, company, ...exp(company), ...extra });

export const roles: Role[] = [
  r('codilime', 'CodiLime', { logos: [{ src: '/revolution/h/img/codilime.svg', site: 'https://codilime.com', alt: 'CodiLime' }], big: 'Lead scoring', line: 'A lead scoring model and funnel dashboard for account priority and handoff quality.', photoBrief: 'network and cloud engineering' }),
  r('webwave', 'WebWave', { logos: [{ src: '/revolution/h/img/webwave.svg', site: 'https://webwave.me', alt: 'WebWave' }], big: 'Trial starts', line: 'Acquisition sprints across paid, SEO, activation email and product-led onboarding.', photoBrief: 'small businesses building their website' }),
  r('tekhuset', 'Tekhuset', { logos: [{ src: '/revolution/h/img/tekhuset.svg', site: 'https://www.tekhuset.no', alt: 'Tekhuset' }, { src: '/revolution/h/img/iviskin.svg', site: 'https://iviskin.no', alt: 'IVISKIN' }], wordmark: 'NEATSVOR', big: 'Checkout first', line: 'I worked on checkout, product pages and tracking, then kept running experiments in the store.', photoBrief: 'robot vacuums and IPL devices at home' }),
  r('sentione', 'SentiOne', { logos: [{ src: '/revolution/h/img/sentione.svg', site: 'https://sentione.com', alt: 'SentiOne' }], big: 'Five markets', line: 'The same weekly routine, the same pipeline definitions and one log of experiments in every market.', photoBrief: 'contact centres using conversational AI' }),
  r('gigroup', 'Gi Group Holding', { logos: [{ src: '/revolution/h/img/gigroup.png', site: 'https://www.gigroupholding.com', alt: 'Gi Group Holding', k: 1.15 }], big: 'Enterprise AI', line: 'AI initiatives and the innovation roadmap for HR operations across country units.', photoBrief: 'staffing, warehouses and recruiting' }),
  r('getresponse', 'GetResponse', { logos: [{ src: '/revolution/h/img/getresponse.svg', site: 'https://www.getresponse.com', alt: 'GetResponse' }], big: 'Trial to paid', line: 'Lifecycle CRM segmentation, A/B testing and global campaign measurement.', photoBrief: 'email marketing at volume' }),
  r('marquard', 'Marquard Media Group', { logos: [{ src: '/revolution/h/img/marquard.svg', site: 'https://www.marquardgroup.com', alt: 'Marquard Group', k: 1.5, tall: true }, { src: '/revolution/h/img/mq-cosmopolitan.svg', site: 'https://www.cosmopolitan.com', alt: 'Cosmopolitan' }, { src: '/revolution/h/img/mq-harpersbazaar.svg', site: 'https://www.harpersbazaar.com', alt: "Harper's Bazaar" }, { src: '/revolution/h/img/mq-esquire.svg', site: 'https://www.esquire.com', alt: 'Esquire' }, { src: '/revolution/h/img/mq-playboy.svg', site: 'https://www.playboy.com', alt: 'Playboy' }], big: '9 portals', line: 'one strategy across SEO, UX, PPC, audience growth and monetization.', photoBrief: 'magazines and their portals' }),
  r('lilla', 'Lilla House Digital', { logos: [{ src: '/revolution/h/img/lhdigital.svg', site: 'https://lhdigital.pl', alt: 'Lilla House Digital', k: 1.5 }], big: 'Property leads', line: 'SEO and paid lead generation across local property funnels and sales pages.', photoBrief: 'local property, keys and buildings' }),
  /* a project, not a job, so it is not in cv.ts: his four author and speaker bios (o-m.pl, sm-manager.pl, pr-manager.pl, infoshare.pl); the year from him, 16.12.2026 */
  { key: 'moliera2', company: 'Moliera2', title: 'E-commerce project', period: '2018', bullets: [], logos: [{ src: '/revolution/h/img/moliera2.svg', site: 'https://www.moliera2.com', alt: 'Moliera2', k: .9 }], big: 'Designer fashion', line: 'E-commerce campaigns and a marketing and PR strategy for an online fashion store.', photoBrief: 'designer clothes in an online store' },
  r('lodz', 'City of Łódź Office', { logos: [{ src: '/revolution/h/img/lodz.png', site: 'https://uml.lodz.pl', alt: 'City of Łódź' }], big: '8 years', line: 'of city brand communications, PR campaigns, media relations and crisis communication.', photoBrief: 'Łódź, Piotrkowska Street' }),
  r('mbank', 'mBank', { logos: [{ src: '/revolution/h/img/mbank.svg', site: 'https://www.mbank.pl', alt: 'mBank' }], big: 'Retail launches', line: 'Retail banking launches, branch campaigns and product communication.', photoBrief: 'bank branches' }),
  r('lcdnikp', 'LCDNiKP', { logos: [{ src: '/revolution/h/img/lcdnikp.svg', alt: 'LCDNiKP', k: 1.5 }], big: 'IT classes', line: 'Practical IT, CMS and web design for adult learners and public courses.', photoBrief: 'adults in a computer class' }),
];

export const facts = [
  { n: '20', unit: 'years', label: 'in marketing' },
  { n: '10', unit: 'years', label: 'in B2B SaaS growth' },
  { n: String(cvData.experience.length), unit: 'roles', label: 'from city hall to SaaS' },
];

export const skills = cvData.skills.en;
export const tools = cvData.tools;
export const certifications = cvData.certifications;
/* Education by level, not by school (his notes, 17.12.2026): a Phosphor line icon, the level, the field and the year.
   No school names ("Bez nazw szkół"). Keyed by the English degree in cv.ts, which holds the year. The Mini MBA is not
   in cv.ts: IBMI Berlin's mini MBA programme in business administration and management, 2021, from him on 17.12.2026. */
type EduIcon = 'briefcase' | 'chart-line-up' | 'graduation-cap' | 'books' | 'student';
const LEVEL: Record<string, { icon: EduIcon; level: string; field?: string }> = {
  'Executive MBA': { icon: 'briefcase', level: 'Executive MBA', field: 'Business administration and management' },
  'MSc Journalism & Social Comms': { icon: 'graduation-cap', level: 'Master’s degree', field: 'Journalism and social communication' },
  'Post-graduate · Public Relations': { icon: 'books', level: 'Postgraduate studies', field: 'Public relations' },
  'BSc International Relations': { icon: 'student', level: 'Bachelor’s degree', field: 'International relations' },
};
const fromCv = cvData.education.map((e) => {
  const l = LEVEL[e.degree.en];
  if (!l) throw new Error(`about.ts has no level for ${e.degree.en}`);
  return { ...l, year: e.year.replace(/\s*–\s*/g, '–') };
});
export const education: Array<{ icon: EduIcon; level: string; field?: string; year?: string }> = [
  fromCv[0],
  { icon: 'chart-line-up', level: 'Mini MBA', field: 'Business administration and management', year: '2021' },
  ...fromCv.slice(1),
];
export const languages = cvData.languages.map((l) => ({ name: l.name.en, level: l.level.en }));

export interface Reference { text: string; name: string; role: string; rel: string; img?: string; li: string; translated?: boolean }

export const references: Reference[] = [
  { text: 'He\'s always on top of his game when it comes to data – every report is spot-on and you can bet he\'s already digging into the “why” behind each number. What stands out most is how well he syncs up with our sales team.', name: 'Daniel Kajak', role: 'Ex-CRO · SentiOne', rel: 'Managed Wojciech directly · Oct 2023', img: '/revolution/h/img/refs/daniel-kajak.webp', li: 'https://www.linkedin.com/in/dkajak/' },
  { text: 'As Global Head of Growth, his leadership skills are outstanding, fostering collaboration across all departments. Wojtek\'s ability to align marketing efforts with broader business goals makes him an invaluable asset.', name: 'Thomas Zduleczny', role: 'Global B2B Tech Sales · SentiOne', rel: 'Same team · May 2024', img: '/revolution/h/img/refs/thomas-zduleczny.webp', li: 'https://www.linkedin.com/in/tzduleczny/' },
  { text: 'He always asks the right questions and incredibly supports the Product department in our daily work, e.g. by validating ideas for features, building landing pages, and taking part in increasing users adoption and retention. Product–Marketing cooperation has never been easier.', name: 'Martyna Knitter', role: 'Senior Product Manager · SentiOne', rel: 'Different team · Oct 2023', img: '/revolution/h/img/refs/martyna-knitter.webp', li: 'https://www.linkedin.com/in/martyna-knitter/' },
  { text: 'His extensive marketing experience not only repeatedly improved the team\'s performance, but also was a source of practical and inspiring knowledge.', name: 'Felix Ostrowicki', role: 'Marketing · SentiOne', rel: 'Reported to Wojciech · Dec 2023', img: '/revolution/h/img/refs/felix-ostrowicki.webp', li: 'https://www.linkedin.com/in/fxostrowicki/' },
  { text: 'His communication style based on openness and honesty never went unnoticed and was always greatly appreciated by his team and me.', name: 'Ula Rydiger', role: 'Marketing · SentiOne', rel: 'Wojciech was senior · Oct 2023', img: '/revolution/h/img/refs/ula-rydiger.webp', li: 'https://www.linkedin.com/in/ula-rydiger-02028982/' },
  { text: 'Whenever I had questions, he took the time to explain things thoroughly and ensured I fully understood. He created a positive and supportive work environment where new ideas were welcomed.', name: 'Johanna Elise Adolfsen', role: 'Marketing Analyst · Tekhuset', rel: 'Wojciech was senior · Jan 2025', img: '/revolution/h/img/refs/johanna-adolfsen.webp', li: 'https://www.linkedin.com/in/johanna-elise-adolfsen-149bba1b6/' },
  { text: 'I have worked with Wojciech at Tekhuset AS and have only had positive experiences with our collaboration. He is efficient and comes up with good solutions.', name: 'Ida Sofie Fritzø Visnes', role: 'Tekhuset AS', rel: 'Wojciech was senior · Sep 2024', img: '/revolution/h/img/refs/ida-sofie-visnes.webp', li: 'https://www.linkedin.com/in/ida-sofie-fritz%C3%B8-visnes-92591126b/' },
  { text: 'One of the most professional marketers I know when it comes to digital, and simply great to work with. A client like that, as a partner, is a treasure.', name: 'Marta Kubik', role: 'Business Development Director · Altavia.Kamikaze+K2', rel: 'Wojciech was the client · Oct 2025', img: '/revolution/h/img/refs/marta-kubik.webp', li: 'https://www.linkedin.com/in/marta-kubik/', translated: true },
  { text: 'The right person in the right place at the right time. He put a lot of work into developing digital at the company, and it delivered the expected results.', name: 'Sławomir Sulikowski', role: 'Head of Sales · GetResponse', rel: 'Different team · Sep 2020', img: '/revolution/h/img/refs/slawomir-sulikowski.webp', li: 'https://www.linkedin.com/in/slawomirsulikowski/', translated: true },
  { text: 'Wojtek contributed to defining and delivering a number of digital marketing initiatives that helped with customer retention and building a sales pipeline.', name: 'Rob Sikorski', role: 'GetResponse', rel: 'Senior to Wojciech · Jan 2021', img: '/revolution/h/img/refs/rob-sikorski.webp', li: 'https://www.linkedin.com/in/rob-sikorski-0348141/' },
  { text: 'Wojtek is thorough. He doesn\'t leave loose ends, and you can trust that what he delivers has been checked.', name: 'Piotr Sobczyk', role: 'Runs Captains.pl', rel: 'Same team at GetResponse, now partners at Captains.pl · Dec 2026', img: '/revolution/h/img/refs/piotr-sobczyk.webp', li: 'https://www.linkedin.com/in/piotrsobczyk/' },
  { text: 'Very reliable, thorough, and full of inspiration. A highly motivated and business-oriented member of the team.', name: 'Marcin Idczak', role: 'Tax Manager · PwC', rel: 'Same team · Jan 2021', img: '/revolution/h/img/refs/marcin-idczak.webp', li: 'https://www.linkedin.com/in/marcin-i-5a6b7780/' },
  { text: 'We had the opportunity to cooperate on projects for SentiOne, including the online brand popularity ranking – Social Index. I sincerely recommend!', name: 'Rafał Miazga', role: 'Co-Owner · 4overland.eu', rel: 'Partner company · Jul 2022', img: '/revolution/h/img/refs/rafal-miazga.webp', li: 'https://www.linkedin.com/in/rafalmiazga/' },
  { text: 'Wojciech has a lot of experience in public relations. The projects he runs are buttoned up to the last detail.', name: 'Wiktoria Czarnecka', role: 'Historical marketing & PR', rel: 'Different team · Aug 2019', img: '/revolution/h/img/refs/wiktoria-czarnecka.webp', li: 'https://www.linkedin.com/in/wiktoriaczarnecka/', translated: true },
  { text: 'Wojciech\'s contribution to the SentiOne Listen product has been nothing short of extraordinary. His mastery of data-driven strategies has led to continuous growth in our key metrics and translated into many leads and sales.', name: 'Tomasz Tomaszewski', role: 'Product & AI · SentiOne', rel: 'Different team · Jul 2023', img: '/revolution/h/img/refs/tomasz-tomaszewski.webp', li: 'https://www.linkedin.com/in/tom-tomaszewski/' },
  { text: 'Working with Wojtek was a real pleasure. Projects delivered on time, always plenty of fresh ideas, and support backed by expert knowledge and experience.', name: 'Adam Góra', role: 'Master Data Governance · DOZ S.A.', rel: 'Same team · Aug 2019', img: '/revolution/h/img/refs/adam-gora.webp', li: 'https://www.linkedin.com/in/adam-g%C3%B3ra-4612b1124/', translated: true },
  { text: 'Wojciech delivered many great projects in social media and online communication. I had the pleasure of working with him on many social media events.', name: 'Paweł Arabski', role: 'Senior Marketing Specialist · Influencer marketing', rel: 'Same team · Oct 2018', img: '/revolution/h/img/refs/pawel-arabski.webp', li: 'https://www.linkedin.com/in/pawe%C5%82-arabski/', translated: true },
  { text: 'Wojciech is a man of particular tasks, for whom an obstacle is another challenge. He learned quickly, often exceeded expectations, and was able to carry out several tasks at the same time.', name: 'Dariusz Gołębiewski', role: 'Director · mBank SA', rel: 'From wojciech.io', img: '/revolution/h/img/refs/dariusz-golebiewski.webp', li: 'https://pl.linkedin.com/in/dariusz-go%C5%82%C4%99biewski-he-him-412371120' },
];

export const channels = [
  { k: 'Call', name: 'Book a call', note: '30 minutes · Google Meet', href: 'contact.html', main: true },
  { k: 'LinkedIn', name: 'wojciech-luszczynski', note: 'Posts and 18 recommendations', href: 'https://www.linkedin.com/in/wojciech-luszczynski/' },
  { k: 'GitHub', name: 'wojciechluszczynski', note: 'operator-cmo and gtm-agent-repo', href: 'https://github.com/wojciechluszczynski' },
  { k: 'YouTube', name: 'InfoShare 2023 talk', note: 'AI systems, GTM and the products I built', href: 'https://www.youtube.com/watch?v=UWJN-DwqDbE' },
  { k: 'Substack', name: '@wojciechluszczynski', note: 'Newsletter', href: 'https://substack.com/@wojciechluszczynski' },
  { k: 'X', name: '@w_luszczynski', note: 'Short notes', href: 'https://x.com/w_luszczynski' },
];

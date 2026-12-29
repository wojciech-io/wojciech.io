// The cards of /resources/ in every language. The downloads come first; their pages, files and dates are in
// leadMagnets.ts, and their translations in leadMagnetsByLang.ts.
import { LEAD_MAGNETS } from './leadMagnets';
import { MAGNETS_BY_LANG } from './leadMagnetsByLang';
import { SITE } from './site';
import type { LocaleKey } from './locale-codes';
import { RESOURCES_COPY } from './resources-i18n';
import { CONNECT_PROMO, PROMO_SINCE } from './connect-promo';
import type { Lang } from '../lib/models-i18n';

export interface Resource {
  title: string;
  titleLang?: string;
  description: string;
  tags: string[];
  href: string;
  /** What the click does. */
  label: string;
  /** Id of its picture, see `drawnCover`. */
  cover: string;
  download?: boolean;
}

/** The first card: the ranking of the encyclopedia inside the reader's own assistant (/models/connect/). */
const connectCard = (lang: Lang): Resource => {
  const { title, text, go } = CONNECT_PROMO[lang].card;
  return { title, description: text, tags: ['ChatGPT', 'Claude', 'MCP'], href: `${lang === 'en' ? '' : `/${lang}`}/models/connect/`, label: go, cover: 'resource-connect' };
};

export const RESOURCES: Resource[] = [
  connectCard('en'),
  ...LEAD_MAGNETS.map((m): Resource => ({
    title: m.title, description: m.card.description, tags: m.card.tags, href: `/resources/${m.slug}/`, label: m.card.label, cover: m.cover,
  })),
  {
    title: 'Claude Code GTM Agent Starter Pack',
    cover: 'claude-code-vs-clay',
    description: 'A free folder for Claude Code. Describe your best customers, and it finds similar companies, checks each website, and drafts the first email. Includes five commands, a fictional example, and a check you can run yourself.',
    tags: ["Claude Code", "GTM", "AI"],
    href: '/packs/gtm-agent/',
    label: 'Get the free folder',
  },
  {
    title: 'Page Optimizer: a Claude Code plugin',
    cover: 'resource-page-optimizer',
    description: 'Six skills that audit a landing page and fix what fails: copy, color contrast, small screens, and how AI search reads it. Free, no login.',
    tags: ["Claude Code", "Landing page", "a11y", "SEO"],
    href: '/bites/page-optimizer.zip',
    label: 'Download the plugin',
    download: true,
  },
  {
    title: 'CLAUDE.md starter for GTM agents',
    cover: 'resource-claude-md',
    description: 'A CLAUDE.md template to fill in: who the agent is, which companies fit, how it writes, five named commands, and when it must stop. Replace the bracketed fields with your data and open Claude Code in that folder.',
    tags: ["Claude Code", "GTM", "Agent", "Template"],
    href: '/bites/claude-md-starter.zip',
    label: 'Download the template',
    download: true,
  },
  {
    title: 'How to build a Claude Code GTM agent',
    cover: 'gtm-ai-agent-four-layer-architecture-guide',
    description: 'The outbound system behind the starter pack, layer by layer: the CLAUDE.md brief, data tools, memory files, and five skills. Includes what one run costs.',
    tags: ["Claude Code", "GTM", "AI", "Guide"],
    href: '/insights/claude-code-vs-clay/',
    label: 'Read the guide',
  },
  {
    title: 'The AI tools I run, and the ones I dropped',
    cover: 'ai-production-stack',
    description: 'The tools I use across client work and my own products, in four layers: reasoning, execution, research and CRM. The list of what got cut is often the more useful half.',
    tags: ["AI", "Stack", "Tools", "Reference"],
    href: '/insights/ai-production-stack/',
    label: 'Read the list',
  },
  {
    title: 'Apps I built and shipped',
    cover: 'macos-teleprompter-macbook-notch-native-app',
    description: 'Spendra, Relora, a camper rental booking engine, NotchCue for macOS, and a few small utilities. Open any app to see screenshots and how it was built.',
    tags: ["Apps", "Portfolio"],
    href: '/work/',
    label: 'See the work',
  },
  {
    title: 'AI Espresso: the newsletter',
    cover: 'resource-newsletter',
    description: 'Three AI stories that change how a revenue team works, in your inbox every weekday morning. Under three minutes to read.',
    tags: ["Newsletter", "AI", "GTM"],
    href: '/newsletter/',
    label: 'Subscribe',
  },
];

/** The five downloads on the Arabic index: name, description, label. */
const MAGNETS_AR: Record<string, [string, string, string]> = {
  'form-to-crm-handoff-audit': ['تدقيق وصول النماذج إلى الـ CRM', 'قائمة من 15 نقطة وجدول لإرسال نماذج تجريبية، تبيّن هل يصل طلب الزائر إلى الـ CRM ومعه مصدره ومسؤول عنه ووقت للرد.', 'احصل على القائمة'],
  'review-gate-for-ai-crm-writes': ['بوابة مراجعة لتعديلات الذكاء الاصطناعي في الـ CRM', 'عشر قواعد ومخطط JSON وموجّه تقييم، تمنع الذكاء الاصطناعي من تعديل الـ CRM قبل أن يوافق شخص على نسخة محددة.', 'افتح الملفات'],
  'ai-search-visibility-test-set': ['اختبار الظهور في بحث الذكاء الاصطناعي', 'جدول من 30 سؤالًا يطرحها المشترون، وطريقة لحساب الإشارات إلى موقعك في إجابات الذكاء الاصطناعي والزيارات الناتجة عنها.', 'احصل على الاختبار'],
  'wordpress-migration-checklist': ['قائمة الانتقال من WordPress', 'قائمة من 20 نقطة وقالب لخريطة إعادة التوجيه، لنقل موقع الشركة من WordPress دون خسارة زيارات البحث أو المحتوى أو الموافقات.', 'احصل على القائمة'],
  'saas-tool-cost-ledger': ['سجل تكاليف أدوات SaaS', 'جدول يحوّل كل أداة تدفع ثمنها إلى سطر شهري واحد، ويقارنه بدفاتر الحسابات مرة في الشهر.', 'احصل على القالب'],
};

export const RESOURCES_AR: Resource[] = [
  connectCard('ar'),
  ...LEAD_MAGNETS.map((m): Resource => {
    const [title, description, label] = MAGNETS_AR[m.slug];
    return { title, description, tags: m.card.tags, href: `/ar/resources/${m.slug}/`, label, cover: m.cover };
  }),
  {
    title: 'Claude Code GTM Agent Starter Pack',
    cover: 'claude-code-vs-clay',
    description: 'مجلد مجاني لـ Claude Code: صف أفضل عملائك، فيجد شركات مشابهة، ويتحقق من كل واحدة على موقعها، ويكتب مسودة الرسالة الأولى. خمسة أوامر، ومثال وهمي، وفحص تشغّله بنفسك.',
    tags: ["Claude Code", "GTM", "AI"],
    href: '/ar/packs/gtm-agent/',
    label: 'احصل على المجلد المجاني',
  },
  {
    title: 'Page Optimizer: إضافة لـ Claude Code',
    cover: 'resource-page-optimizer',
    description: 'ست مهارات تدقّق صفحة الهبوط وتعيد كتابة ما لا ينجح فيها: النص، وتباين الألوان، والشاشات الصغيرة، وكيف يقرؤها بحث الذكاء الاصطناعي. مجانية ودون تسجيل دخول.',
    tags: ["Claude Code", "Landing page", "a11y", "SEO"],
    href: '/bites/page-optimizer.zip',
    label: 'نزّل الإضافة',
    download: true,
  },
  {
    title: 'قالب CLAUDE.md لوكلاء GTM',
    cover: 'resource-claude-md',
    description: 'ملف CLAUDE.md تملؤه بنفسك: من هو الوكيل، وأي الشركات تناسبك، وكيف يكتب، وخمسة أوامر مسمّاة، ومتى يجب أن يتوقف. ضع بياناتك مكان الأقواس وافتح Claude Code في المجلد نفسه.',
    tags: ["Claude Code", "GTM", "Agent", "Template"],
    href: '/bites/claude-md-starter.zip',
    label: 'نزّل القالب',
    download: true,
  },
  {
    title: 'كيف تبني وكيل GTM بـ Claude Code',
    cover: 'gtm-ai-agent-four-layer-architecture-guide',
    description: 'نظام التواصل الخارجي الذي بُني عليه المجلد المجاني، طبقة بعد طبقة: ملف CLAUDE.md، وأدوات البيانات، وملفات الذاكرة، والمهارات الخمس. مع كلفة التشغيل الواحد.',
    tags: ["Claude Code", "GTM", "AI", "Guide"],
    href: '/ar/insights/claude-code-vs-clay/',
    label: 'اقرأ الدليل',
  },
  {
    title: 'أدوات الذكاء الاصطناعي التي أستخدمها والتي تركتها',
    cover: 'ai-production-stack',
    description: 'الأدوات التي أستخدمها في عمل العملاء وفي منتجاتي، في أربع طبقات: الاستدلال، والتنفيذ، والبحث، والـ CRM. وقائمة ما تركته هي غالبًا النصف الأنفع.',
    tags: ["AI", "Stack", "Tools", "Reference"],
    href: '/ar/insights/ai-production-stack/',
    label: 'اقرأ القائمة',
  },
  {
    title: 'تطبيقات بنيتها وأطلقتها',
    cover: 'macos-teleprompter-macbook-notch-native-app',
    description: 'Spendra وRelora ومحرّك حجز لتأجير الكرافانات وتطبيق NotchCue لنظام macOS وبعض الأدوات الصغيرة. افتح أيًّا منها لترى شاشاته وكيف بُني.',
    tags: ["Apps", "Portfolio"],
    href: '/ar/work/',
    label: 'شاهد الأعمال',
  },
  {
    title: 'النشرة البريدية AI Espresso',
    cover: 'resource-newsletter',
    description: 'ثلاثة أخبار عن الذكاء الاصطناعي تؤثر في عمل فرق الإيرادات، في بريدك صباح كل يوم عمل. تقرؤها في أقل من ثلاث دقائق.',
    tags: ["Newsletter", "AI", "GTM"],
    href: '/ar/newsletter/',
    label: 'اشترك',
  },
];

/** Where the seven cards after the downloads lead in a language. */
const restHref = (href: string, lang: LocaleKey) => {
  if (href.startsWith('/bites/')) return href;
  return `/${lang}${href}`;
};

/** The same cards in one of the seven languages of [locale]. */
export function localizedResources(lang: LocaleKey): Resource[] {
  const copy = RESOURCES_COPY[lang];
  return [connectCard(lang), ...RESOURCES.slice(1).map((r, i): Resource => {
    const magnet = LEAD_MAGNETS[i];
    const [title, description, label] = magnet ? copy.magnets[magnet.slug] : copy.rest[i - LEAD_MAGNETS.length];
    return { ...r, title, description, label, href: magnet ? `/${lang}/resources/${magnet.slug}/` : restHref(r.href, lang) };
  })];
}

/** The day the index of a language last changed: the newest of its downloads, or the day the first card came. */
export const resourcesChanged = (lang: string) => [PROMO_SINCE, ...((MAGNETS_BY_LANG as Partial<Record<string, typeof LEAD_MAGNETS>>)[lang] ?? LEAD_MAGNETS).map((m) => m.updated)].sort().at(-1)!;
export const RESOURCES_CHANGED = resourcesChanged('en');

/** Breadcrumbs and the list, as structured data. */
export function resourcesSchema(o: { home: string; name: string; description: string; lang: string; base: string; items: Resource[] }) {
  const url = `${SITE.url}${o.base}/resources/`;
  return [
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: o.home, item: `${SITE.url}${o.base}/` },
        { '@type': 'ListItem', position: 2, name: o.name, item: url },
      ],
    },
    {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      '@id': `${url}#webpage`,
      name: o.name,
      description: o.description,
      url,
      inLanguage: o.lang,
      dateModified: resourcesChanged(o.base.slice(1)),
      author: { '@id': `${SITE.url}/#person` },
      isPartOf: { '@id': `${SITE.url}/#website` },
      mainEntity: {
        '@type': 'ItemList',
        numberOfItems: o.items.length,
        itemListElement: o.items.map((r, i) => ({ '@type': 'ListItem', position: i + 1, name: r.title, url: SITE.url + r.href })),
      },
    },
  ];
}

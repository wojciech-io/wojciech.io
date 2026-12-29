# Design system — wojciech.io

Reference for all design tokens, typography, spacing, colour, and component conventions across wojciech.io and its subdomains.

> **Decisions, rules, the list of things we do not do, and the review rubric live in [`DESIGN.md`](../DESIGN.md).** This page is a reference for tokens and components. Where it disagrees with `src/styles/tokens.css` or `packages/mdx-components/styles/widgets.css`, the CSS wins. The article widgets were redesigned on 2026-10-20 (see "Widgets v3" in `DESIGN.md`); entries below that describe their old look are out of date.

Source of truth: `apps/revolution-home/src/tokens.css`, shared by the React and the Astro pages. `src/styles/tokens.css` imports it and maps the older `--color-*` and `--text-*` names to its roles. New CSS uses the role names.

---

## Colour

| Role | Light | Dark | Usage |
|---|---|---|---|
| `--paper` | `#FFFFFF` | `#0A0A0A` | Page |
| `--paper-2` | `#F3F3F3` | `#161616` | Panel fill, section band |
| `--paper-3` | `#E8E8E8` | `#222222` | Pressed state, track of bars |
| `--ink` | `#0A0A0A` | `#F5F5F5` | Text, dark buttons |
| `--ink-2`, `--ink-3` | ink at 66%, 58% | same shares of the light ink | Secondary text; captions |
| `--line`, `--line-strong` | ink at 10%, 16% | same shares of the light ink | Hairlines; input borders |
| `--lime` | `#D2FF00` | `#D2FF00` | Main button, closing panel, one mark per widget |

### Colour rules

- Never use raw hex in component styles, except `#0A0A0A` for text on lime, which is the same in both themes.
- Lime is never text on a light page.
- Light is the default. `localStorage['ws-theme']` (`light` or `dark`) is the only thing that changes it.

---

## Typography

### Fonts

| Token | Family | Usage |
|---|---|---|
| `--font` (`--font-sans`) | `wojciech-io` 400, 500, 600 | All text |
| `--font` on `lang="ar"` / `lang="ja"` | adds `wojciech-io Arabic` / `wojciech-io Japanese` | Loaded only on those pages |
| `--font-code` | system monospace | Code and commands |

The files are in `public/revolution/h/`. No CDN.

### Type scale

Fixed sizes (mirrors Tailwind `text-*` classes):

| Token | Value | Tailwind equiv |
|---|---|---|
| `--text-2xs` | `0.6875rem` (11px) | — |
| `--text-xs` | `0.75rem` (12px) | `text-xs` |
| `--text-sm` | `0.875rem` (14px) | `text-sm` |
| `--text-base` | `1rem` (16px) | `text-base` |
| `--text-lg` | `1.125rem` (18px) | `text-lg` |
| `--text-xl` | `1.25rem` (20px) | `text-xl` |
| `--text-2xl` | `1.5rem` (24px) | `text-2xl` |
| `--text-3xl` | `1.875rem` (30px) | `text-3xl` |
| `--text-4xl` | `2.25rem` (36px) | `text-4xl` |
| `--text-5xl` | `3rem` (48px) | `text-5xl` |
| `--text-6xl` | `3.75rem` (60px) | `text-6xl` |

Fluid sizes (scale with viewport):

| Token | Range | Usage |
|---|---|---|
| `--text-hero` | `2.4rem → 4.5rem` | The h1 of every landing hero: home, `/apps/*`, `/subscribe/` |
| `--text-h1` | `1.75rem → 3rem` | Page h1 |
| `--text-h2` | `1.5rem → 2.5rem` | Section h2 |
| `--text-h3` | `1.125rem → 1.5rem` | Subsection h3 |
| `--text-body-lg` | `1rem → 1.25rem` | Lead paragraphs, article intros |
| `--text-body` | `1rem` | Default body |

Fluid utility sizes (Tailwind `text-fluid-*` classes, replace breakpoint pairs):

| Token | Range | Tailwind class | Replaces |
|---|---|---|---|
| `--text-fluid-lg` | `1rem → 1.125rem` | `text-fluid-lg` | `text-base md:text-lg` |
| `--text-fluid-xl` | `1.25rem → 1.5rem` | `text-fluid-xl` | `text-xl md:text-2xl` |
| `--text-fluid-2xl` | `1.5rem → 1.875rem` | `text-fluid-2xl` | `text-2xl md:text-3xl` |
| `--text-fluid-3xl` | `1.875rem → 2.25rem` | `text-fluid-3xl` | `text-3xl md:text-4xl` |

### Type roles

Every piece of text takes one role, defined once in `src/styles/global.css` (`@utility t-*`). Components add a colour and, where emphasis is needed, `font-semibold`; they never set their own size, weight, leading or tracking. `heading-roles.test.ts` enforces this for h1 and h2.

| Role | Class | Size | Weight | Tracking | Use |
|---|---|---|---|---|---|
| Display | `t-display` | `--text-hero` | 500 | −0.035em | Landing hero h1 |
| H1 | `t-h1` | `--text-h1` | 500 | −0.035em | Page h1 |
| H2 | `t-h2` | `--text-h2` | 500 | −0.03em | Section headings |
| H3 | `t-h3` | `--text-h3` | 500 | −0.02em | Card titles, sub-sections |
| Lead | `t-lead` | `--text-lead` | 400 | 0 | Paragraph under a heading |
| Body | `t-body` | 16px | 400 | 0 | Running text |
| Small | `t-small` | 14px | 400 | 0 | Card descriptions |
| Caption | `t-caption` | 12px | 400 | 0 | Footnotes |
| Label | `t-label`, `.kick` | 13px | 600, 500 | 0 | Line above a heading, sentence case |
| Data | `t-data` | 13px | 400 | 0 | Dates, figures |
| Button | `t-button`, `.btnx` | 14px | 600, 500 | 0 | Buttons |

Page blocks (`.wrap`, `.pg-head`, `.panel`, `.tag`, `.btnx`, `.ask`, `.legal`) are in `src/styles/pages.css`.

Scoped CSS follows the same scale: a `font-size` in a component `<style>` block is one of the role sizes (0.6875, 0.75, 0.875 or 1rem, or `--text-lead` / `--text-h3` / `--text-h2` / `--text-h1` / `--text-hero`), weight 400 or 600, tracking −0.02em, 0.08em or 0.12em.

Exempt, because the text is part of a drawing rather than copy: the illustrated covers (`ProjectCover`, `ArticleCover`), slide decks, the printable CV, the wordmark, and anything `aria-hidden`.

`tests/e2e/typography-budget.spec.ts` counts distinct rendered text styles per page (desktop) and fails above 24. Measured 2026-09-21: 12–21 per page, 40 across 14 pages (was 103).

### Typography rules

- Articles (`src/content/insights`) render at `--text-body-lg` for body text, `--width-prose: 65ch` max-width.
- Do not use `font-size` in px in component styles; use a token or Tailwind class.
- Landing hero h1: `text-[length:var(--text-hero)] font-semibold leading-[1.02] tracking-[-0.03em]`. Page h1 (about, work, insights, …): `--text-h1`, semibold. No per-page `clamp()` for either; `hero-typography.test.ts` enforces it.

---

## Spacing

### Base scale (8pt grid)

| Token | Value | Notes |
|---|---|---|
| `--space-3xs` | `0.125rem` (2px) | Hairline, fine detail |
| `--space-2xs` | `0.25rem` (4px) | Tight inline spacing |
| `--space-xs` | `0.5rem` (8px) | Small gaps |
| `--space-sm` | `0.75rem` (12px) | Chip and button internal |
| `--space-md` | `1rem` (16px) | Base rhythm, card padding |
| `--space-lg` | `1.5rem` (24px) | Card internal padding |
| `--space-xl` | `2rem` (32px) | Section internal |
| `--space-2xl` | `3rem` (48px) | Between subsections |
| `--space-3xl` | `4rem` (64px) | Between sections |
| `--space-4xl` | `6rem` (96px) | Hero breathers |

### Section spacing

`--space-section: clamp(1.25rem, 4vw, 3.5rem)` — fluid, used for vertical padding between top-level sections. Scales from 20px on mobile to 56px on wide screens.

### Rules

- Prefer tokens over arbitrary Tailwind values (`p-[58px]`).
- Migration path: any `p-[N]`, `mt-[N]` not in the scale should be migrated to the nearest token.
- Mobile-first: use `md:` prefix for larger spacing, not the other way around.

---

## Container widths

| Token | Value | Usage |
|---|---|---|
| `--width-prose` | `65ch` | Article body max-width |
| `--width-card-sm` | `22rem` | Compact card |
| `--width-card-md` | `28rem` | Medium card |
| `--width-card-lg` | `36rem` | Wide card |
| `--width-content` | `72rem` | Page max content width (matches `max-w-6xl`) |

---

## Radius

| Token | Value | Usage |
|---|---|---|
| `--r-xs` | 4px | Tags, chips |
| `--r-sm` | 6px | Buttons, inputs |
| `--r-md` | 8px | Panels, pictures |

Panels have no shadow and no border.

---

## Favicon and brand mark

- One flat mark at every size: a `#D2FF00` tile with the letter in `#0A0A0A`, its tall stroke running out through the top edge. No relief, shading or render.
- `node scripts/gen-brand-icons.mjs` writes every icon: the root set, the Arabic set and both sets under `public/revolution/`. Do not edit the files by hand.
- The same `favicon.svg` is the logo in the menu and the footer.
- The mails, the comparison PDF and the share cards carry the same letter: `node scripts/gen-model-email-keys.mjs` writes `brand-mark.png`,
  `node scripts/gen-espresso-email-assets.mjs` draws the welcome note, and `src/lib/brandMark.ts` holds the outline for the PDF and the share cards.
- After any change raise the `?v=` of the icons: `git grep -n 'favicon.*?v='`

---

## Component conventions

- Panel: `.panel`, grey fill, 8px corner. `.panel--pad` adds the padding.
- Buttons: `.btnx` with `--lime` (main), `--ink` (on lime) or `--ghost` (second choice). At least 44px high.
- Chips: `.tag`, grey fill; `.tag--lime` for one status.
- Line above a heading: `.kick`, sentence case, `--ink-3`.
- Closing call to action: `.ask`, one per page.

---

## Components

Component docs list source path, public props, intended use, and a minimal example. Props marked with `?` are optional.

### Home sections

#### HeroSection
**Path:** `src/components/home/HeroSection.astro`
**Props:** none
**Use:** Homepage hero with primary positioning, CTA pair, proof row, and stage media.
**Example:** `<HeroSection />`

#### AILeverage
**Path:** `src/components/home/AILeverage.astro`
**Props:** none
**Use:** Homepage section explaining AI leverage across strategy, operations, automation, and build work.
**Example:** `<AILeverage />`

#### ProjectsSection
**Path:** `src/components/home/ProjectsSection.astro`
**Props:** none
**Use:** Homepage work preview section built from featured work entries and ProjectCard.
**Example:** `<ProjectsSection />`

#### HowIWork
**Path:** `src/components/home/HowIWork.astro`
**Props:** none
**Use:** Operator-method section for diagnosis, design, build, and delivery steps.
**Example:** `<HowIWork />`

#### InsightsPreview
**Path:** `src/components/home/InsightsPreview.astro`
**Props:** none
**Use:** Homepage article preview list filtered to canonical insight URLs.
**Example:** `<InsightsPreview />`

#### TestimonialsSection
**Path:** `src/components/home/TestimonialsSection.astro`
**Props:** none
**Use:** Homepage social proof section using featured testimonial entries.
**Example:** `<TestimonialsSection />`

#### MetricsStrip
**Path:** `src/components/home/MetricsStrip.astro`
**Props:** none
**Use:** Compact proof strip for high-level experience and operating metrics.
**Example:** `<MetricsStrip />`

### UI primitives

#### ArticleCover
**Path:** `src/components/ui/ArticleCover.astro`
**Props:** coverType? ('terminal' | 'builder' | 'chart' | 'product' | 'system' | 'default'), tags? (string[]), title? (string)
**Use:** Generated visual cover for insight pages and article cards.
**Example:** `<ArticleCover coverType="system" tags={tags} title={title} />`

#### AvatarRing
**Path:** `src/components/ui/AvatarRing.astro`
**Props:** src? (string), alt? (string), size? ('md' | 'lg' | 'xl'), loading? ('eager' | 'lazy'), fetchpriority? ('high' | 'low' | 'auto')
**Use:** Circular portrait treatment with consistent ring, sizing, and loading controls.
**Example:** `<AvatarRing {...props} />`

#### Badge
**Path:** `src/components/ui/Badge.astro`
**Props:** variant? ('default' | 'accent' | 'muted'), class? (string)
**Use:** Inline label, status chip, or compact category marker.
**Example:** `<Badge variant="accent">AI Systems</Badge>`

#### Button
**Path:** `src/components/ui/Button.astro`
**Props:** href? (string), variant? ('primary' | 'ghost' | 'outline'), size? ('sm' | 'md' | 'lg'), external? (boolean), class? (string), [key: string] (unknown)
**Use:** Standard CTA and navigation button with consistent sizing and external-link behavior.
**Example:** `<Button href="/contact/" variant="primary">Book a call</Button>`

#### CTABand
**Path:** `src/components/ui/CTABand.astro`
**Props:** heading? (string), subtext? (string), cta? (string), ctaHref? (string), ctaSecondary? (string), ctaSecondaryHref? (string)
**Use:** Full-width conversion band at the end of pages and sections.
**Example:** `<CTABand {...props} />`

#### CookieBanner
**Path:** `src/components/ui/CookieBanner.astro`
**Props:** none
**Use:** Consent banner for analytics opt-in and local preference storage.
**Example:** `<CookieBanner />`

#### FAQ
**Path:** `src/components/ui/FAQ.astro`
**Props:** items (FAQItem[])
**Use:** Accessible FAQ block for repeated question-answer content.
**Example:** `<FAQ items={items} />`

#### FlagIcon
**Path:** `src/components/ui/FlagIcon.astro`
**Props:** lang ('en' | 'pl' | 'it' | 'de' | 'es'), size? (number), class? (string)
**Use:** Small locale indicator for language navigation and selectors.
**Example:** `<FlagIcon {...props} />`

#### LiveEmbed
**Path:** `src/components/ui/LiveEmbed.astro`
**Props:** src (string), screenshot? (string), alt? (string), label? (string), appName? (string), appDesc? (string)
**Use:** Framed app preview with screenshot facade and gradient fallback.
**Example:** `<LiveEmbed {...props} />`

#### PageBackdrop
**Path:** `src/components/ui/PageBackdrop.astro`
**Props:** src (string), position? (string), opacity? (number), eager? (boolean)
**Use:** Controlled background image layer for pages that need photographic context.
**Example:** `<PageBackdrop {...props} />`

#### ProjectCard
**Path:** `src/components/ui/ProjectCard.astro`
**Props:** title (string), description (string), tags (string[]), href (string), cover? (CoverType), screenshot? (string), icon? (string), cluster? (Cluster), problem? (string), system? (string), artifact? (string), outcome? (string), external? (boolean), revealIndex? (number)
**Use:** Work card with cover, proof fields, tags, and link handling.
**Example:** `<ProjectCard title={title} description={description} tags={tags} href="/work/" />`

#### ProjectCover
**Path:** `src/components/ui/ProjectCover.astro`
**Props:** cover (ProjectCoverType)
**Use:** Inline project cover system for work cards without bitmap screenshots.
**Example:** `<ProjectCover cover="pipeline" />`

#### ProofCard
**Path:** `src/components/ui/ProofCard.astro`
**Props:** title (string), description (string), tags? (string[]), metrics? (Metric[]), href? (string), image? (string), icon? (string), cluster? (string), featured? (boolean)
**Use:** Proof-oriented card for work, outcomes, and portfolio evidence.
**Example:** `<ProofCard {...props} />`

#### SearchModal
**Path:** `src/components/ui/SearchModal.astro`
**Props:** none
**Use:** Sitewide Pagefind search overlay with lazy loading, loading state, and error state.
**Example:** `<SearchModal />`

#### SectionHeader
**Path:** `src/components/ui/SectionHeader.astro`
**Props:** eyebrow? (string), heading (string), lead? (string), align? ('left' | 'center'), class? (string)
**Use:** Standard section heading block with optional eyebrow and lead copy.
**Example:** `<SectionHeader eyebrow="Work" heading="Systems shipped" />`

#### TestimonialCard
**Path:** `src/components/ui/TestimonialCard.astro`
**Props:** quote (string), name (string), role (string), company? (string)
**Use:** Single testimonial quote card with source attribution.
**Example:** `<TestimonialCard {...props} />`

#### TestimonialSlider
**Path:** `src/components/ui/TestimonialSlider.astro`
**Props:** testimonials (Testimonial[])
**Use:** Carousel treatment for multiple testimonial cards.
**Example:** `<TestimonialSlider {...props} />`

#### ThemeToggle
**Path:** `src/components/ui/ThemeToggle.astro`
**Props:** class? (string)
**Use:** Light and dark theme toggle paired with the SEOHead theme init script.
**Example:** `<ThemeToggle {...props} />`

#### VideoLoop
**Path:** `src/components/ui/VideoLoop.astro`
**Props:** src (string), poster? (string), width? (number), height? (number), alt? (string), class? (string)
**Use:** Muted looping product or demo video with poster fallback.
**Example:** `<VideoLoop src="/media/growthhub-demo" poster="/media/growthhub-demo-poster.webp" />`

### Insights MDX components

#### AgentFlow
**Path:** `packages/mdx-components/components/AgentFlow.astro`
**Props:** agentLabel? (string), inputLabel? (string), outputLabel? (string), tools (string[]), caption? (string), title? (string)
**Use:** Vertical diagram of one agent run: input, agent, a row of tool chips, output.
**Example:** `<AgentFlow title="How the stack runs" inputLabel="Account list" agentLabel="Claude Code" tools={["/research", "/score"]} outputLabel="Sequences" />`

#### AnnotatedImage
**Path:** `packages/mdx-components/components/AnnotatedImage.astro`
**Props:** src (string), alt (string), annotations? (Array<{ x: number, y: number, label: string, pos?: 'top' | 'bottom' | 'left' | 'right' }>), caption? (string)
**Use:** Image with numbered pins. `x` and `y` are percentages of the image; the label shows on hover and on keyboard focus. Without annotations it is a plain captioned image.
**Example:** `<AnnotatedImage src="/images/insights/x.webp" alt="..." annotations={[{ x: 30, y: 40, label: "The request" }]} />`

#### ArticleTimeline
**Path:** `packages/mdx-components/components/ArticleTimeline.astro`
**Props:** items (TimelineItem[]), caption? (string)
**Use:** Vertical timeline for phase-based narratives and implementation histories.
**Example:** `<ArticleTimeline {...props} />`

#### BeforeAfter
**Path:** `packages/mdx-components/components/BeforeAfter.astro`
**Props:** before (Side), after (Side), label? (string)
**Use:** Side-by-side before and after comparison for process or system changes.
**Example:** `<BeforeAfter {...props} />`

#### BeforeAfterDemo
**Path:** `packages/mdx-components/components/BeforeAfterDemo.astro`
**Props:** label? (string), caption? (string); slots `before` and `after`
**Use:** Two live panes, divided by a hairline, for showing real UI before and after a fix.
**Example:** `<BeforeAfterDemo label="Mobile drawer"><Fragment slot="before">...</Fragment><Fragment slot="after">...</Fragment></BeforeAfterDemo>`

#### Benchmark
**Path:** `packages/mdx-components/components/Benchmark.astro`
**Props:** label (string), yours (number), baseline (number), yoursLabel? (string), baselineLabel? (string), unit? (string), caption? (string), lowerIsBetter? (boolean)
**Use:** Visual metric comparison where a current value is compared against a baseline.
**Example:** `<Benchmark {...props} />`

#### Callout
**Path:** `packages/mdx-components/components/Callout.astro`
**Props:** type? ('note' | 'tip' | 'warning' | 'critical'), title? (string)
**Use:** Highlighted note, tip, warning, or critical block inside long-form articles.
**Example:** `<Callout {...props} />`

#### CaseStudyBlock
**Path:** `packages/mdx-components/components/CaseStudyBlock.astro`
**Props:** tag? (string), client? (string), challenge (string), system (string), result (string), timeframe? (string)
**Use:** Public-safe case study summary with challenge, system, and result fields.
**Example:** `<CaseStudyBlock {...props} />`

#### Compare
**Path:** `packages/mdx-components/components/Compare.astro`
**Props:** labelA (string), labelB (string), tagA? (string), tagB? (string), pick? ("a" or "b", default "b"), colorCode? (boolean), caption? (string)
**Use:** Two-column comparison wrapper using slots for richer MDX content.
**Example:** `<Compare {...props} />`

#### Comparison
**Path:** `packages/mdx-components/components/Comparison.astro`
**Props:** items? (ComparisonItem[]), left? (string), right? (string), leftItems? (string[]), rightItems? (string[]), caption? (string)
**Use:** Compact comparison cards or classic left/right comparison lists.
**Example:** `<Comparison left="Manual" right="System" leftItems={left} rightItems={right} />`

#### DataTable
**Path:** `packages/mdx-components/components/DataTable.astro`
**Props:** columns (Column[]), rows (Record<string, string | number>[]), caption? (string), highlight? (number[])
**Use:** Token-aligned data table for compact comparisons and audits.
**Example:** `<DataTable columns={columns} rows={rows} />`

#### DoDont
**Path:** `packages/mdx-components/components/DoDont.astro`
**Props:** do? (string[]), dont? (string[]), doLabel? (string), dontLabel? (string), caption? (string)
**Use:** Paired do and do-not guidance for tactical articles.
**Example:** `<DoDont {...props} />`

#### Flow
**Path:** `packages/mdx-components/components/Flow.astro`
**Props:** steps (Step[]), caption? (string)
**Use:** Linear process flow for operational sequences.
**Example:** `<Flow {...props} />`

#### Grid
**Path:** `packages/mdx-components/components/Grid.astro`
**Props:** cols? (2 | 3 | 4), gap? ('sm' | 'md' | 'lg'), title? (string), caption? (string)
**Use:** Generic MDX grid wrapper for repeated blocks.
**Example:** `<Grid {...props} />`

#### KeyPoint
**Path:** `packages/mdx-components/components/KeyPoint.astro`
**Props:** title? (string), items? (string[]), type? ('takeaway' | 'warning' | 'result')
**Use:** Short key point list with tone variants for result, warning, or takeaway.
**Example:** `<KeyPoint {...props} />`

#### KeyTakeaway
**Path:** `packages/mdx-components/components/KeyTakeaway.astro`
**Props:** icon? ('info' | 'warning' | 'tip' | 'check'), title? (string), body? (string), items? (string[]), tone? ('accent' | 'warning' | 'neutral')
**Use:** Prominent takeaway block for article summaries and decision points.
**Example:** `<KeyTakeaway icon="check" title="Decision" body="Use the system path." />`

#### MetricBoard
**Path:** `packages/mdx-components/components/MetricBoard.astro`
**Props:** title? (string), metrics (Array<{ label: string, value: string, delta?: string, unit?: string }>)
**Use:** Board of figures; a delta starting with `-` is shown as negative.
**Example:** `<MetricBoard title="Operating board" metrics={[{ label: "Win rate", value: "24", unit: "%", delta: "-2%" }]} />`

#### MetricDelta
**Path:** `packages/mdx-components/components/MetricDelta.astro`
**Props:** before (string), after (string), delta (string), label? (string), beforeLabel? (string), afterLabel? (string), tone? ('positive' | 'warning' | 'neutral')
**Use:** One number, before and after, with the change between them.
**Example:** `<MetricDelta before="4.2%" after="9.7%" delta="+5.5 pts" label="Reply rate" />`

#### MetricRow
**Path:** `packages/mdx-components/components/MetricRow.astro`
**Props:** items (Metric[]), caption? (string)
**Use:** Horizontal metric strip for article proof points.
**Example:** `<MetricRow {...props} />`

#### ProcessFlow
**Path:** `packages/mdx-components/components/ProcessFlow.astro`
**Props:** steps? (Step[]), title? (string), caption? (string), direction? ('horizontal' | 'vertical')
**Use:** Process visualization with optional horizontal or vertical layout.
**Example:** `<ProcessFlow {...props} />`

#### ProTip
**Path:** `packages/mdx-components/components/ProTip.astro`
**Props:** label? (string, default "Pro tip")
**Use:** A tip callout with its own label. Drawn with the Callout tip styles; the body is the slot.
**Example:** `<ProTip label="Operator note"><p>Write the stop date first.</p></ProTip>`

#### PullQuote
**Path:** `packages/mdx-components/components/PullQuote.astro`
**Props:** quote? (string), source? (string), role? (string), href? (string)
**Use:** Large quoted excerpt with optional linked attribution.
**Example:** `<PullQuote {...props} />`

#### Quote
**Path:** `packages/mdx-components/components/Quote.astro`
**Props:** author? (string), role? (string), source? (string)
**Use:** Standard inline quote block with attribution slot support.
**Example:** `<Quote {...props} />`

#### ResultCard
**Path:** `packages/mdx-components/components/ResultCard.astro`
**Props:** metric (string), label (string), context? (string), timeframe? (string), tag? (string), compact? (boolean)
**Use:** Single quantified result card for case studies and proof moments.
**Example:** `<ResultCard {...props} />`

#### Screenshot
**Path:** `packages/mdx-components/components/Screenshot.astro`
**Props:** src (string), alt (string), url? (string), caption? (string)
**Use:** Responsive screenshot with caption and optional linked source.
**Example:** `<Screenshot src="/images/work/notch.png" alt="Notch interface" />`

#### StackLayer
**Path:** `packages/mdx-components/components/StackLayer.astro`
**Props:** layers (Array<{ name: string, tech: string, badge?: string }>), title? (string)
**Use:** Numbered rows for the layers of a system, each with a short description and an optional badge.
**Example:** `<StackLayer title="Nine skills" layers={[{ name: "start", tech: "Walks the setup", badge: "setup" }]} />`

#### Stat
**Path:** `packages/mdx-components/components/Stat.astro`
**Props:** value (string), label (string), sub? (string), delta? (string), deltaDir? ('up' | 'down' | 'neutral'), source? (string), accent? (boolean)
**Use:** Single metric tile used inside StatGrid or custom MDX layouts.
**Example:** `<Stat {...props} />`

#### StatCallout
**Path:** `packages/mdx-components/components/StatCallout.astro`
**Props:** value (string), label (string), body? (string), eyebrow? (string), delta? (string), tone? ('neutral' | 'accent' | 'warning')
**Use:** Large metric callout for article proof or warning moments.
**Example:** `<StatCallout {...props} />`

#### StatGrid
**Path:** `packages/mdx-components/components/StatGrid.astro`
**Props:** stats (Stat[]), columns? (2 | 3 | 4), caption? (string)
**Use:** Responsive grid of metric tiles.
**Example:** `<StatGrid {...props} />`

#### StatRow
**Path:** `packages/mdx-components/components/StatRow.astro`
**Props:** cols? (2 | 3 | 4), caption? (string)
**Use:** Slot-based metric row when Stat components are authored manually in MDX.
**Example:** `<StatRow {...props} />`

#### Steps
**Path:** `packages/mdx-components/components/Steps.astro`
**Props:** items? (StepInput[]), title? (string), caption? (string), start? (number)
**Use:** Ordered implementation steps for playbooks and migration guides.
**Example:** `<Steps {...props} />`

#### Terminal
**Path:** `packages/mdx-components/components/Terminal.astro`
**Props:** title? (string, default "Terminal"), commands (Array<{ cmd: string, output?: string }>)
**Use:** Terminal window with prompt lines and optional output; the slot is appended after the commands.
**Example:** `<Terminal title="Claude Code" commands={[{ cmd: "/operator-cmo:start", output: "Half an hour of questions." }]} />`

#### ThemePair
**Path:** `packages/mdx-components/components/ThemePair.astro`
**Props:** light (string), dark (string), alt (string), url? (string), caption? (string), width? (number), height? (number)
**Use:** One screenshot in light and dark with a Light/Dark switch; opens on the reader's theme.
**Example:** `<ThemePair light="/images/x-light.webp" dark="/images/x-dark.webp" alt="..." url="app.example/page" />`

#### ThreadBlock
**Path:** `packages/mdx-components/components/ThreadBlock.astro`
**Props:** messages (Array<{ role: 'user' | 'assistant' | 'system', content: string, label?: string }>), title? (string)
**Use:** A conversation. `content` is HTML, so inline code and paragraphs work; `label` replaces the default role name.
**Example:** `<ThreadBlock title="Briefing" messages={[{ role: "user", content: "<p>Score the list.</p>" }]} />`

#### TLDR
**Path:** `packages/mdx-components/components/TLDR.astro`
**Props:** items? (string[]), title? (string)
**Use:** Short summary block near the top of insight articles.
**Example:** `<TLDR items={frontmatter.tldr} title="TL;DR" />`

#### TOC
**Path:** `packages/mdx-components/components/TOC.astro`
**Props:** title? (string), levels? ('h2' | 'h2,h3'), minItems? (number)
**Use:** Generated table of contents for long MDX articles.
**Example:** `<TOC {...props} />`

#### TechStack
**Path:** `packages/mdx-components/components/TechStack.astro`
**Props:** title? (string), caption? (string), items? (StackItemInput[]), groups? (StackGroupInput[]), cols? (2 | 3)
**Use:** Tool and platform stack display for implementation articles.
**Example:** `<TechStack {...props} />`

#### ToolCard
**Path:** `packages/mdx-components/components/ToolCard.astro`
**Props:** title? (string), caption? (string), items? (Tool[]), cols? (2 | 3)
**Use:** Grid of tools with descriptions, links, and role context.
**Example:** `<ToolCard {...props} />`

#### TwoUp
**Path:** `packages/mdx-components/components/TwoUp.astro`
**Props:** left? (string | { title?: string, items?: string[] }), right? (same), ratio? ('1:1' | '2:1' | '1:2'), gap? ('sm' | 'md' | 'lg')
**Use:** Two-column MDX layout with optional ratio control. A column is an HTML string, a titled list, or a `left` / `right` slot. Stacks when its own column is narrower than 36rem.
**Example:** `<TwoUp {...props} />`

#### VideoEmbed
**Path:** `packages/mdx-components/components/VideoEmbed.astro`
**Props:** id? (string), src? (string), provider? ('youtube' | 'loom' | 'vimeo'), title? (string), caption? (string), aspect? ('16:9' | '4:3' | '1:1' | '9:16')
**Use:** Accessible video embed wrapper with provider or direct source support.
**Example:** `<VideoEmbed provider="youtube" id="abc123" title="Demo" />`

### Widget system v2 (article blocks)

Every article block (Callout, ProTip, DataTable, Stat, StatRow, StatGrid, MetricRow, MetricBoard, MetricDelta, StatCallout, ResultCard, NumberTicker, KeyPoint, KeyTakeaway, TLDR, Steps, ProcessFlow, Flow, AgentFlow, StackLayer, ArticleTimeline, BeforeAfter, Compare, Comparison, DoDont, TwoUp, Grid, PullQuote, ThreadBlock, CaseStudyBlock, Accordion, Tabs, Benchmark, ToolCard, TechStack, CodeBlock, Terminal, Screenshot, ThemePair, ImageSlider, AnnotatedImage and the Diagram set) draws from one stylesheet: `packages/mdx-components/styles/widgets.css`. Components import it and carry no styles of their own.

Rules the stylesheet follows, and new widgets should too:

- A widget root is `.w` (a `figure`, `aside`, `section` or `div`). It is a container (`container-type: inline-size`), so layout changes use `@container w`, not viewport media queries.
- Hairlines and surface, not nested boxes. One accent mark per widget (`--w-mark`: ink in light, lime in dark; `data-tone="warn|bad|good"` swaps it).
- Labels are sentence case at 13px, semibold. No tracked uppercase, no mono kickers.
- Numbers use tabular figures. Big numbers are sized from the cell width and character count (`--len`, `cqi`), so they never wrap.
- Colours come from the site tokens; tones are mixed with `color-mix(in oklab, ...)`.
- Inner selectors are written `.w .w-x` (0,2,0) so they beat the prose rules (`.prose-content :where(...)`) without `!important`.
- Motion is optional: native `<details>` animation behind `@supports (interpolate-size)`, everything off under `prefers-reduced-motion`.
- Shared parts: `.w-win` is the window frame (Screenshot, CodeBlock, Terminal), `.w-pill` the small fill-only label, `.w-head` the section header (ToolCard, TechStack, Grid). Reuse them before adding a class.
- A block with a script (CodeBlock, ImageSlider, NumberTicker) starts it on `astro:page-load` and skips elements that already carry `data-ready`, so it also works after a client-side navigation. The markup has to read correctly before the script runs.
- Text styles are budgeted: tests/e2e/typography-budget.spec.ts caps /insights/claude-code-vs-clay/ at 24 distinct styles. Take sizes from 11, 12, 14 and 16px, weights from 400 and 600, figures from 24, 40 and 48px at -0.02em, and mono at 13 and 14px.
- Props and slots are a public contract: articles call them from MDX. Change the markup, not the props.

`ThemePair` shows one screenshot in light and dark with a Light/Dark switch, opening on the reader's theme: `<ThemePair light="/images/x-light.webp" dark="/images/x-dark.webp" alt="..." url="app.example/page" caption="..." />`.

### Interactive MDX components

Client-side interactive components for rich article experiences. Each uses a single `<script>` tag that Astro deduplicates automatically (one load per page regardless of instance count). No framework dependencies.

#### Tabs
**Path:** `packages/mdx-components/components/Tabs.astro`
**Props:** labels (string[]) or tabs (Array<{label, content}>), defaultTab? (number)
**Use:** Tabbed content switcher for comparisons, alternatives, or multi-view content. Each tab panel is a numbered slot (`<Fragment slot="0">`), or a `<div data-tab="0">` child for rich content. Arrow keys, Home and End move between tabs.
**Example:**
```mdx
<Tabs labels={['Claude Code', 'Clay', 'Manual']}>
  <Fragment slot="0">Claude Code content...</Fragment>
  <Fragment slot="1">Clay content...</Fragment>
  <Fragment slot="2">Manual content...</Fragment>
</Tabs>
```

#### Accordion
**Path:** `packages/mdx-components/components/Accordion.astro`
**Props:** items (Array<{title: string, body: string, open?: boolean}>; `content` is accepted in place of `body`), title? (string), multiple? (boolean)
**Use:** Expandable FAQ-style sections with smooth height animation. Accessible: uses `<details>`/`<summary>` with enhanced transitions.
**Example:** `<Accordion items={[{title: 'What is MCP?', body: 'Model Context Protocol...', open: true}]} />`

#### ImageSlider
**Path:** `packages/mdx-components/components/ImageSlider.astro`
**Props:** before (string), after (string), beforeLabel? (string), afterLabel? (string), alt? (string), startPosition? (number)
**Use:** Before/after image comparison with a draggable divider handle. Touch and mouse support. Keyboard accessible: arrow keys move the divider, Shift for bigger steps, Home and End for the ends.
**Example:** `<ImageSlider before="/images/before.webp" after="/images/after.webp" alt="Dashboard redesign" />`

#### NumberTicker
**Path:** `packages/mdx-components/components/NumberTicker.astro`
**Props:** value (number), prefix? (string), suffix? (string), duration? (number), label? (string), decimals? (number)
**Use:** Scroll-triggered animated counter. The page carries the final value; the script replays the count-up from zero when the element enters the viewport, and does nothing under reduced motion.
**Example:** `<NumberTicker value={75} suffix="%" label="Pipeline growth" duration={1500} />`

#### CodeBlock
**Path:** `packages/mdx-components/components/CodeBlock.astro`
**Props:** code (string), lang? (string), title? (string), caption? (string), highlight? (number[])
**Use:** Syntax-highlighted code block with copy-to-clipboard button, optional filename header, and line highlighting. Uses CSS-based syntax theming (no runtime parser).
**Example:** `<CodeBlock code="const x = 1;" lang="ts" title="example.ts" highlight={[1]} />`

### Insights diagram helpers

#### Arrow
**Path:** `packages/mdx-components/components/diagrams/Arrow.astro`
**Props:** label? (string), dashed? (boolean), direction? ('right' | 'left' | 'both' | 'down')
**Use:** Directional connector for custom MDX diagrams.
**Example:** `<Arrow {...props} />`

#### Box
**Path:** `packages/mdx-components/components/diagrams/Box.astro`
**Props:** variant? ('default' | 'accent' | 'muted' | 'outline'), label? (string), sub? (string)
**Use:** Diagram node used inside custom MDX system diagrams.
**Example:** `<Box {...props} />`

#### Layers
**Path:** `packages/mdx-components/components/diagrams/Layers.astro`
**Props:** `layers: { name: string; note: string; items?: string[] }[]`, `caption?: string`
**Use:** Layers that work one inside the next, drawn as thin nested corners. The last one gets the lime mark.
**Example:** `<Layers layers={[...]} caption="..." />`

#### Diagram
**Path:** `packages/mdx-components/components/diagrams/Diagram.astro`
**Props:** caption? (string), direction? ('row' | 'column'), align? ('start' | 'center' | 'stretch')
**Use:** Diagram container for composed Box, Arrow, and Stack components.
**Example:** `<Diagram {...props} />`

#### Stack
**Path:** `packages/mdx-components/components/diagrams/Stack.astro`
**Props:** direction? ('row' | 'column'), gap? ('sm' | 'md' | 'lg'), align? ('start' | 'center' | 'stretch')
**Use:** Grouping component for diagram layers or grouped nodes.
**Example:** `<Stack {...props} />`

### Layout and SEO

#### Footer
**Path:** `src/components/layout/Footer.astro`
**Props:** none
**Use:** Global footer with page links, writing links, network links, and contact links.
**Example:** `<Footer />`

#### Header
**Path:** `src/components/layout/Header.astro`
**Props:** none
**Use:** Global header: menu panels, phone menu, search, languages and theme. Content, markup and behaviour are shared with the React pages (`src/lib/menu/`, `src/styles/menu.css`).
**Example:** `<Header />`

#### Nav
**Path:** `src/components/layout/Nav.astro`
**Props:** none
**Use:** Shared navigation list used by the global header.
**Example:** `<Nav />`

#### SEOHead
**Path:** `src/components/seo/SEOHead.astro`
**Props:** title? (string), description? (string), canonical? (string), ogImage? (string), ogImageAlt? (string), noindex? (boolean), type? ('website' | 'article'), ogLocale? (string), alternates? (Array<{ lang: string; href: string }>), publishedAt? (Date | string), updatedAt? (Date | string), schema? (Record<string, unknown> | Record<string, unknown>[])
**Use:** Source of truth for canonical, OG, Twitter, hreflang, schema, favicon, and theme meta.
**Example:** `<SEOHead title={title} description={description} canonical="/about/" />`

## Themes

Light is default. Dark is set via `data-theme="dark"` on `<html>`. Theme preference is stored in `localStorage` under key `theme`. The inline script in `SEOHead.astro` applies the stored preference before first paint to prevent FOUC.

`prefers-color-scheme` is the fallback if no stored preference. Both `theme-color` meta tags are set in `SEOHead.astro` (media-query matched).

---

## Related files

- `src/styles/tokens.css` — all CSS custom properties
- `src/styles/global.css` — base resets, font-face declarations, body defaults
- `src/components/seo/SEOHead.astro` — canonical meta, favicon links, theme init script
- `docs/10-tone-of-voice.md` — copy voice, brand language rules

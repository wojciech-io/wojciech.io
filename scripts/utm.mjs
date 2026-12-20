#!/usr/bin/env node
/**
 * Builds a link with UTM parameters that follows docs/utm-convention.md, or says what breaks the rule.
 *
 *   node scripts/utm.mjs <url> <source> <medium> <campaign> [content]
 *
 * Importable for tests: `import { tag } from './utm.mjs'`.
 */
import { pathToFileURL } from 'node:url';

export const SOURCES = ['linkedin', 'x', 'threads', 'reddit', 'ai_espresso', 'site_mail', 'youtube', 'spotify'];
export const MEDIUMS = ['social', 'dm', 'email', 'referral', 'paid_social'];
const SHAPE = /^[a-z0-9_]+$/;

/** Returns { url } or { error }. */
export function tag(input, source, medium, campaign, content) {
  let url;
  try {
    url = new URL(input);
  } catch {
    return { error: `"${input}" is not a full address. Start with https://` };
  }
  if (url.protocol !== 'https:') return { error: 'Use an https:// address.' };
  const own = url.hostname === 'wojciech.io' || url.hostname.endsWith('.wojciech.io');
  if (!own) return { error: `${url.hostname} is not wojciech.io. Tag only links that lead to this site.` };

  const fields = { utm_source: source, utm_medium: medium, utm_campaign: campaign, ...(content ? { utm_content: content } : {}) };
  for (const [key, value] of Object.entries(fields)) {
    if (!value || !SHAPE.test(value)) return { error: `${key} "${value ?? ''}" must be lowercase letters, digits and underscores.` };
  }
  if (!SOURCES.includes(source)) return { error: `utm_source "${source}" is not in the table. Known: ${SOURCES.join(', ')}. Add it to docs/utm-convention.md first.` };
  if (!MEDIUMS.includes(medium)) return { error: `utm_medium "${medium}" is not in the table. Known: ${MEDIUMS.join(', ')}.` };
  if (!/_\d{4}_\d{2}(_\d{2})?$/.test(campaign)) return { error: `utm_campaign "${campaign}" should end in the date: topic_yyyy_mm_dd.` };

  for (const [key, value] of Object.entries(fields)) url.searchParams.set(key, value);
  return { url: url.toString() };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [, , input, source, medium, campaign, content] = process.argv;
  if (!input || !source || !medium || !campaign) {
    console.error('Usage: node scripts/utm.mjs <url> <source> <medium> <campaign> [content]');
    process.exit(2);
  }
  const result = tag(input, source, medium, campaign, content);
  if (result.error) {
    console.error(result.error);
    process.exit(1);
  }
  console.log(result.url);
}

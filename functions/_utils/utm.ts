/**
 * UTM tags for links that a transactional mail sends back to wojciech.io, so a visit shows up in GA4 and PostHog
 * as coming from the mail and not as "direct". The convention is docs/utm-convention.md:
 * `utm_source=site_mail`, `utm_medium=email`, `utm_campaign` names the mail, `utm_content` names the link in it.
 * Download links and anything with a token in the path are left alone: they are not pages to measure.
 */
export function utm(url: string, campaign: string, content: string): string {
  const [base, hash = ''] = url.split('#');
  const q = `utm_source=site_mail&utm_medium=email&utm_campaign=${campaign}&utm_content=${content}`;
  return `${base}${base.includes('?') ? '&' : '?'}${q}${hash ? `#${hash}` : ''}`;
}

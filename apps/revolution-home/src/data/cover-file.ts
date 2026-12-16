/** The file of a cover: `id` is the article's slug, or "a|b" for a comparison that has no article of its own yet. */
export const coverFile = (id: string) => id.toLowerCase().split('|').map((p) => p.replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')).join('--');

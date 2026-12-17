/** The file of a cover: `id` is the article's slug, or "a|b" for a comparison, which is the article "a-vs-b". */
export const coverFile = (id: string) => id.toLowerCase().split('|').map((p) => p.replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')).join('-vs-');

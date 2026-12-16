/**
 * The items of the Library page (library.json, about 240 kB). Only the pages in NEEDS_LIBRARY read them, so they are a
 * file of their own and boot.tsx loads it before it mounts one of those pages. The other pages start without it.
 */
type Library = { counts: Record<string, number>; items: unknown[] };
let data: Library | null = null;

export const NEEDS_LIBRARY = ['library', 'app'];
export async function loadLibrary(): Promise<void> {
  data ??= (await import('./library.json')).default as unknown as Library;
}
export function library(): Library {
  if (!data) throw new Error('library.json is not loaded: add the page to NEEDS_LIBRARY');
  return data;
}

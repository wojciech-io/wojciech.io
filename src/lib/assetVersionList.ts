import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join, posix } from 'node:path';
import { siblingsLoadedBy, versionOfFile } from './previewAssetVersions.ts';
import { VERSION_LIST } from './versionedAssets.ts';

/**
 * Every stylesheet and script of the site's bundles with the `?v=` values this build answers for, as
 * `{ "assets/home/home.js": ["3e8f86bd48"] }`. functions/_middleware.ts reads the list from its own deployment
 * and lets a copy be kept only when the address asks for a version the deployment has (src/lib/versionedAssets.ts).
 */
export function listAssetVersions(root: string): Record<string, string[]> {
  const list: Record<string, string[]> = {};
  const add = (rel: string, version: string) => {
    list[rel] = [...new Set([...(list[rel] ?? []), version])];
  };
  for (const top of ['assets', 'vendor']) {
    if (!existsSync(join(root, top))) continue;
    for (const name of readdirSync(join(root, top), { recursive: true }) as string[]) {
      const rel = posix.join(top, name.split('\\').join('/'));
      if (!/\.(?:css|js)$/.test(rel)) continue;
      const version = versionOfFile(root, rel);
      add(rel, version);
      // A loader hands its own version to the files it pulls in (assets/motion/ui.js).
      for (const sibling of siblingsLoadedBy(rel, readFileSync(join(root, rel), 'utf8'))) add(sibling, version);
    }
  }
  return list;
}

/** Write the list into the built site. Returns the number of files in it. */
export function writeAssetVersions(dist: string): number {
  const list = listAssetVersions(join(dist, 'revolution'));
  writeFileSync(join(dist, VERSION_LIST), JSON.stringify(list));
  return Object.keys(list).length;
}

/**
 * How long a stylesheet or script of the site's bundles may be kept, decided per request in functions/_middleware.ts.
 *
 * Pages link these files as `home.js?v=<content hash>`. While a deploy rolls out, a visitor can get the new page from
 * one server and have the new address answered by the previous deployment, which ignores the query and sends its old
 * file. The zone's Browser Cache TTL then keeps that old file under the new address for four hours (seen on
 * 2026-12-29, right after a deploy). So each deployment compares the version it is asked for with the ones it has:
 *  - the same: this address can never mean another file, so the copy is kept for good;
 *  - another one: the file is still sent, so the page works, but nobody may keep it.
 * No imports here: the middleware bundles this file.
 */
export const VERSION_LIST = 'revolution/assets/versions.json';

export const KEEP = 'public, max-age=31536000, immutable';
export const DO_NOT_KEEP = 'private, no-store';

export type AssetVersions = Record<string, string[]>;

/** The file and version a URL asks for, or null when it is not a versioned stylesheet or script of the bundles. */
export function versionedAsset(url: URL): { file: string; version: string } | null {
  const file = /^\/revolution\/((?:assets|vendor)\/.+\.(?:css|js))$/.exec(url.pathname)?.[1];
  const version = url.searchParams.get('v');
  return file && version ? { file, version } : null;
}

/** The Cache-Control of the answer, or null to leave the header as it is. */
export function cacheControlFor(asset: { file: string; version: string }, versions: AssetVersions | null, status: number): string | null {
  if (status !== 200 && status !== 304) return DO_NOT_KEEP;
  if (!versions) return null;
  return Object.hasOwn(versions, asset.file) && versions[asset.file].includes(asset.version) ? KEEP : DO_NOT_KEEP;
}

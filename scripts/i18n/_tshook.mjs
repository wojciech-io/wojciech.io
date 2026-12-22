// Resolve extensionless relative TS imports for node --experimental-strip-types.
export async function resolve(spec, ctx, next) {
  if ((spec.startsWith('./') || spec.startsWith('../')) && !/\.(ts|js|mjs|cjs|json)$/.test(spec)) {
    try { return await next(spec + '.ts', ctx); } catch { /* fall through */ }
  }
  return next(spec, ctx);
}
// The site's build reads .json without an import attribute; Node asks for one, so add it here.
export async function load(url, ctx, next) {
  return next(url, url.endsWith('.json') ? { ...ctx, format: 'json', importAttributes: { ...ctx.importAttributes, type: 'json' } } : ctx);
}

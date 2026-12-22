import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

/**
 * apps/revolution-home is outside `npm run type-check` (it has no React types), and the bundler does not mind a name that
 * exists nowhere: it ships, and the page goes blank when React reaches it. On 22.12.2026 a component stayed behind when
 * the code around it moved to a file of its own, and /growth/ rendered nothing. This looks for that one kind of error
 * (TS2304 and TS2552); the many errors about missing React types are expected and left out.
 */
const ARGS = '--noEmit --ignoreConfig --pretty false --jsx react-jsx --module esnext --moduleResolution bundler --target es2022 --lib es2023,dom,dom.iterable --allowImportingTsExtensions --resolveJsonModule --skipLibCheck apps/revolution-home/src/main.tsx';

describe('the React app (apps/revolution-home)', () => {
  it('uses no name that is neither defined nor imported', () => {
    const run = spawnSync(join('node_modules', '.bin', 'tsc'), ARGS.split(' '), { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
    // the missing React types are how we know that the compiler really read the app
    expect(run.stdout, run.stderr).toContain('error TS7026');
    expect(run.stdout.split('\n').filter((line) => /error TS(?:2304|2552):/.test(line))).toEqual([]);
  }, 60_000);
});

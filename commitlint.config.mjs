// Conventional-commit gate. JS config (not JSON) so we can ignore the one
// historical direct-to-main commit whose header exceeds the 100-char cap
// (0f988f1) without rewriting main history.
const MERGED_AS_IS = new Set([
  'feat(revolution-home): phone hero A tools join a loop around the person; phone hero B warm label under the line',
  'wip: system pass',
  'content(revolution): no figures in the Marketing lens case',
  'content(revolution): Symfonia and its +30% only in Insights',
  'feat(revolution): the Lodz job shows the programmes, the portal and the channels, job pages show the numbers',
]);

export default {
  extends: ['@commitlint/config-conventional'],
  ignores: [
    (message) =>
      message.startsWith(
        'fix(subscribe): stop the self-proxy loop killing signups, rewire form for ClientRouter, espresso emails'
      ),
    // Already merged into feat/revolution-new-home or pushed on feat/revolution-16-12; renaming them would mean
    // rewriting a shared branch. Exact first lines, so nothing new gets through.
    (message) => MERGED_AS_IS.has(message.split('\n')[0]),
  ],
  rules: {
    'type-enum': [
      2,
      'always',
      [
        'feat',
        'fix',
        'docs',
        'style',
        'refactor',
        'perf',
        'test',
        'build',
        'ci',
        'chore',
        'revert',
        'copy',
      ],
    ],
    'scope-enum': [
      1,
      'always',
      [
        'i18n',
        'seo',
        'academy',
        'growthhub',
        'notch',
        'subscribe',
        'app',
        'insights',
        'ai-systems',
        'about',
        'work',
        'contact',
        'cv',
        'security',
        'ops',
        'agents',
        'test',
        'ci',
        'dev',
        'copy',
        'dx',
        'sprint0',
        'sprint1',
        'sprint2',
        'release',
        'deps',
        'apps',
        'favicon',
        'tokens',
        'fonts',
        'lens',
        'newsletter',
        'footer',
        'hero',
        'stack',
      ],
    ],
    'subject-case': [0],
    'subject-max-length': [2, 'always', 100],
    'header-max-length': [2, 'always', 100],
    'body-max-line-length': [0],
    'footer-max-line-length': [0],
    'footer-leading-blank': [0],
  },
};

/* What the pictures of the four workflow files say (file-pics.tsx). Typed from the files; library-file-pics.test.ts compares them. */
type Pic =
  | { kind: 'points'; points: [string, string][] }
  | { kind: 'table'; head: string[]; rows: string[][]; on: number; cols: string }
  | { kind: 'code'; head: string; rows: string[]; on: number }
  | { kind: 'bars'; head: string; rows: [string, number, number][] };

export const FILE_PICS: Record<string, Pic> = {
  'form-to-crm-handoff-audit': {
    kind: 'table', cols: '6em 1fr 9em', on: 2, head: ['test id', 'scenario', 'result'],
    rows: [['T-001', 'Clean submission with UTM', 'Pass'], ['T-002', 'No UTM and repeat visitor with same email as an existing contact', 'Pass'], ['T-003', 'No routing match', 'Fail'], ['T-004', 'Long free text', 'Fail']],
  },
  'review-gate-for-ai-crm-writes': { kind: 'points', points: [['2', 'One write boundary'], ['4', 'Every value needs evidence'], ['8', 'Approval binds to a revision and an action']] },
  'ai-search-visibility-test-set': { kind: 'bars', head: 'runs with correct citation', rows: [['2026-01', 7, 90], ['2026-02', 12, 90]] },
  'write-proposal-schema': { kind: 'code', head: '"status"', rows: ['"observed"', '"inferred"', '"missing"'], on: 2 },
};

import { createRandom, type Random } from '../lib/random';
import type { TestCase, TestStatus } from './types';

interface TestFile {
  path: string;
  suite: string;
  jobId: string;
  names: string[];
}

const UNIT_FILES: [string, string][] = [
  ['src/lib/format-bytes.test.ts', 'formatBytes'],
  ['src/lib/format-duration.test.ts', 'formatDuration'],
  ['src/lib/relative-time.test.ts', 'relativeTime'],
  ['src/lib/short-sha.test.ts', 'shortSha'],
  ['src/lib/query-string.test.ts', 'parseQuery'],
  ['src/lib/seeded-random.test.ts', 'seededRandom'],
  ['src/hooks/use-relative-time.test.ts', 'useRelativeTime'],
  ['src/hooks/use-log-search.test.ts', 'useLogSearch'],
  ['src/hooks/use-hotkeys-scope.test.ts', 'useHotkeysScope'],
  ['src/features/runs/run-status.test.ts', 'runStatus'],
  ['src/features/runs/retry-policy.test.ts', 'retryPolicy'],
  ['src/features/runs/rerun-failed.test.ts', 'rerunFailedJobs'],
  ['src/features/runs/run-header.test.tsx', 'RunHeader'],
  ['src/features/runs/run-duration.test.ts', 'runDuration'],
  ['src/features/pipeline/stage-graph.test.ts', 'stageGraph'],
  ['src/features/pipeline/job-card.test.tsx', 'JobCard'],
  ['src/features/pipeline/matrix-group.test.ts', 'groupMatrixJobs'],
  ['src/features/pipeline/schedule-jobs.test.ts', 'scheduleJobs'],
  ['src/features/logs/parse-ansi.test.ts', 'parseAnsi'],
  ['src/features/logs/split-steps.test.ts', 'splitSteps'],
  ['src/features/logs/log-viewer.test.tsx', 'LogViewer'],
  ['src/features/logs/line-links.test.ts', 'lineLinks'],
  ['src/features/logs/log-stream.test.ts', 'logStream'],
  ['src/features/tests/test-report.test.ts', 'parseJUnit'],
  ['src/features/tests/flaky-detection.test.ts', 'detectFlaky'],
  ['src/features/tests/tests-table.test.tsx', 'TestsTable'],
  ['src/features/artifacts/artifact-expiry.test.ts', 'artifactExpiry'],
  ['src/features/artifacts/artifacts-list.test.tsx', 'ArtifactsList'],
  ['src/features/projects/project-switcher.test.tsx', 'ProjectSwitcher'],
  ['src/features/billing/build-minutes.test.ts', 'buildMinutes'],
  ['src/features/search/search-index.test.ts', 'searchIndex'],
  ['src/features/auth/session.test.ts', 'session'],
];

const FUNCTION_PHRASES = [
  'returns the expected value for a typical input',
  'handles an empty input',
  'ignores unknown options',
  'throws a descriptive error on invalid input',
  'is stable across repeated calls',
  'falls back to the defaults',
  'handles unicode input',
  'does not mutate its arguments',
  'handles null and undefined',
  'trims surrounding whitespace',
  'sorts results deterministically',
  'handles negative numbers',
  'works with very large inputs',
  'rounds values consistently',
  'returns a new object every time',
  'supports custom options',
];

const COMPONENT_PHRASES = [
  'renders without crashing',
  'renders the empty state',
  'shows a loading skeleton',
  'calls onChange when an item is clicked',
  'can be used with the keyboard',
  'has an accessible name',
  'uses the status color',
  'truncates long names',
  'updates when props change',
  'renders in the dark color scheme',
  'moves focus to the first item',
  'closes on Escape',
  'matches the snapshot',
];

const HOOK_PHRASES = [
  'returns the initial value',
  'updates after the interval',
  'cleans up on unmount',
  'does not re-render when the value is unchanged',
  'handles a changed dependency',
  'works with server rendering',
  'ignores events after unmount',
  'debounces rapid updates',
  'resets when the key changes',
  'supports a custom clock',
];

const SPECIFIC_FILES: TestFile[] = [
  {
    path: 'tests/integration/runs-api.test.ts',
    suite: 'runs API',
    jobId: 'integration',
    names: [
      'creates a run for a push event',
      'creates a run for a pull request',
      'rejects a push to an unknown project',
      'lists runs newest first',
      'paginates runs with a cursor',
      'returns 404 for a missing run',
      're-runs only the failed jobs',
      'cancels a running run',
      'keeps attempts of a re-run job',
      'returns the pipeline as stages',
    ],
  },
  {
    path: 'tests/integration/webhooks.test.ts',
    suite: 'webhooks',
    jobId: 'integration',
    names: [
      'verifies the signature',
      'rejects an expired signature',
      'retries delivery after a 502 response',
      'stops retrying after 5 attempts',
      'records the delivery duration',
      'sends run.completed once',
      'includes the commit in the payload',
      'skips disabled webhooks',
      'handles a slow endpoint',
      'redacts secrets in the delivery log',
    ],
  },
  {
    path: 'tests/integration/artifacts-storage.test.ts',
    suite: 'artifact storage',
    jobId: 'integration',
    names: [
      'uploads an artifact in chunks',
      'resumes an interrupted upload',
      'computes the checksum',
      'serves a signed download URL',
      'expires artifacts after 30 days',
      'deletes artifacts of a deleted project',
      'rejects artifacts over 2 GB',
      'lists artifacts of a run',
      'counts storage per team',
    ],
  },
  {
    path: 'tests/integration/auth-flow.test.ts',
    suite: 'auth flow',
    jobId: 'integration',
    names: [
      'signs in with GitHub',
      'signs in with a magic link',
      'refreshes an expired session',
      'signs out on every device',
      'rejects a revoked token',
      'limits failed sign-in attempts',
      'keeps the return URL',
      'requires 2FA for admins',
      'invites a teammate',
      'removes a teammate',
    ],
  },
  ...(['chromium', 'webkit'] as const).flatMap((browser): TestFile[] => [
    {
      path: `e2e/run-page.spec.ts [${browser}]`,
      suite: 'run page',
      jobId: `e2e-${browser}`,
      names: [
        'opens with the failed job selected',
        'copies the full commit SHA',
        're-runs the failed jobs',
        'switches between attempts',
        'searches the log',
        'collapses and expands a step',
        'copies a link to a log line',
        'streams log lines while the job runs',
        'filters the failed tests',
        'downloads an artifact',
        'fits a phone screen',
      ],
    },
    {
      path: `e2e/search.spec.ts [${browser}]`,
      suite: 'search',
      jobId: `e2e-${browser}`,
      names: [
        'opens with Ctrl+K',
        'jumps to a project',
        'jumps to a run by number',
        'shows recent runs first',
        'closes on Escape',
        'moves through results with arrow keys',
        'shows a message when nothing matches',
        'highlights the matching text',
        'toggles the color scheme with Cmd+J',
        'keeps focus in the dialog',
      ],
    },
  ]),
];

function phrasesFor(path: string) {
  if (path.endsWith('.tsx')) {
    return COMPONENT_PHRASES;
  }
  if (path.includes('/hooks/')) {
    return HOOK_PHRASES;
  }
  return FUNCTION_PHRASES;
}

export interface FailureSpec {
  file: string;
  name: string;
  message: string;
  diff?: string[];
  frame: { line: number; column: number; code: string[] };
  stack: string[];
}

/** The three failures of run #1842, all in the third unit test shard */
export const RUN_1842_FAILURES: FailureSpec[] = [
  {
    file: 'src/lib/relative-time.test.ts',
    name: 'says "1 minute ago" at exactly 60 seconds',
    message: "AssertionError: expected '60 seconds ago' to be '1 minute ago' // Object.is equality",
    diff: ['- Expected', '+ Received', '', '- 1 minute ago', '+ 60 seconds ago'],
    frame: {
      line: 42,
      column: 33,
      code: [
        '  it(\'says "1 minute ago" at exactly 60 seconds\', () => {',
        "    const now = new Date('2026-11-08T12:01:00Z');",
        "    expect(relativeTime(now.getTime() - 60_000, now)).toBe('1 minute ago');",
      ],
    },
    stack: [
      'at src/lib/relative-time.test.ts:42:33',
      'at file:///home/relay/work/relay-web/node_modules/@vitest/runner/dist/index.js:146:14',
      'at runTest (node_modules/@vitest/runner/dist/index.js:1105:11)',
      'at runSuite (node_modules/@vitest/runner/dist/index.js:1259:15)',
      'at runFiles (node_modules/@vitest/runner/dist/index.js:1316:5)',
    ],
  },
  {
    file: 'src/features/runs/retry-policy.test.ts',
    name: 'backs off exponentially after a failed attempt',
    message: 'AssertionError: expected 4000 to be 2000 // Object.is equality',
    diff: ['- Expected', '+ Received', '', '- 2000', '+ 4000'],
    frame: {
      line: 48,
      column: 34,
      code: [
        '    const policy = createRetryPolicy({ baseDelayMs: 1000 });',
        '    policy.recordFailure();',
        '    expect(policy.nextDelayMs()).toBe(2000);',
      ],
    },
    stack: [
      'at src/features/runs/retry-policy.test.ts:48:34',
      'at file:///home/relay/work/relay-web/node_modules/@vitest/runner/dist/index.js:146:14',
      'at runTest (node_modules/@vitest/runner/dist/index.js:1105:11)',
      'at runSuite (node_modules/@vitest/runner/dist/index.js:1259:15)',
      'at runSuite (node_modules/@vitest/runner/dist/index.js:1259:15)',
      'at runFiles (node_modules/@vitest/runner/dist/index.js:1316:5)',
    ],
  },
  {
    file: 'src/features/logs/parse-ansi.test.ts',
    name: 'keeps the color when an escape sequence is split across chunks',
    message:
      "AssertionError: expected [ { text: 'FAIL', style: { bold: true } } ] to deeply equal [ { text: 'FAIL', style: { bold: true, color: 'red' } } ]",
    diff: [
      '- Expected',
      '+ Received',
      '',
      '  [',
      '    {',
      '      "style": {',
      '        "bold": true,',
      '-       "color": "red",',
      '      },',
      '      "text": "FAIL",',
      '    },',
      '  ]',
    ],
    frame: {
      line: 87,
      column: 46,
      code: [
        '    const parser = createAnsiParser();',
        "    parser.write('\\u001b[1;3');",
        "    expect(parser.write('1mFAIL\\u001b[0m')).toEqual([{ text: 'FAIL', style: { bold: true, color: 'red' } }]);",
      ],
    },
    stack: [
      'at src/features/logs/parse-ansi.test.ts:87:46',
      'at file:///home/relay/work/relay-web/node_modules/@vitest/runner/dist/index.js:146:14',
      'at runTest (node_modules/@vitest/runner/dist/index.js:1105:11)',
      'at runSuite (node_modules/@vitest/runner/dist/index.js:1259:15)',
      'at runFiles (node_modules/@vitest/runner/dist/index.js:1316:5)',
    ],
  },
];

const RUN_1842_FLAKY: { file: string; name: string }[] = [
  {
    file: 'src/hooks/use-relative-time.test.ts',
    name: 'updates the label when the minute changes',
  },
  {
    file: 'src/features/artifacts/artifacts-list.test.tsx',
    name: 'shows the expiry as a relative date',
  },
  { file: 'tests/integration/webhooks.test.ts', name: 'retries delivery after a 502 response' },
  { file: 'e2e/run-page.spec.ts [chromium]', name: 'streams log lines while the job runs' },
  { file: 'e2e/search.spec.ts [webkit]', name: 'jumps to a run by number' },
];

export function buildTestFiles(random: Random): TestFile[] {
  const unit = UNIT_FILES.map(([path, suite], index): TestFile => {
    const pool = random.shuffle(phrasesFor(path));
    return {
      path,
      suite,
      jobId: `unit-${(index % 4) + 1}`,
      names: pool.slice(0, random.int(8, 12)),
    };
  });
  return [...unit, ...SPECIFIC_FILES];
}

function testDuration(random: Random, file: TestFile) {
  if (file.jobId.startsWith('e2e')) {
    return Math.round(random.around(2400, 0.5));
  }
  if (file.jobId === 'integration') {
    return Math.round(random.around(180, 0.8));
  }
  if (file.path.endsWith('.tsx')) {
    return Math.max(2, Math.round(random.around(38, 0.8)));
  }
  return Math.max(1, Math.round(random.around(5, 1)));
}

export interface TestPlan {
  failures: FailureSpec[];
  flaky: { file: string; name: string }[];
  skippedCount: number;
}

export function planForRun1842(): TestPlan {
  return { failures: RUN_1842_FAILURES, flaky: RUN_1842_FLAKY, skippedCount: 6 };
}

/** A plan for generated runs: no failures, or one or two failures in one job */
export function planForGeneratedRun(
  random: Random,
  files: TestFile[],
  failingJobId?: string
): TestPlan {
  const failures: FailureSpec[] = [];
  if (failingJobId) {
    const candidates = files.filter((file) => file.jobId === failingJobId);
    const count = random.int(1, 2);
    for (let i = 0; i < count && candidates.length > 0; i += 1) {
      const file = random.pick(candidates);
      const name = random.pick(file.names);
      if (failures.some((f) => f.file === file.path && f.name === name)) {
        continue;
      }
      const line = random.int(20, 140);
      failures.push({
        file: file.path,
        name,
        message: 'AssertionError: expected false to be true // Object.is equality',
        diff: ['- Expected', '+ Received', '', '- true', '+ false'],
        frame: {
          line,
          column: 22,
          code: [
            '    const result = subject(input);',
            '    expect(isValid(result)).toBe(true);',
            '  });',
          ].slice(0, 2),
        },
        stack: [
          `at ${file.path.replace(/ \[.*\]$/, '')}:${line}:22`,
          'at runTest (node_modules/@vitest/runner/dist/index.js:1105:11)',
          'at runSuite (node_modules/@vitest/runner/dist/index.js:1259:15)',
          'at runFiles (node_modules/@vitest/runner/dist/index.js:1316:5)',
        ],
      });
    }
  }
  const flaky: TestPlan['flaky'] = [];
  const flakyCount = random.int(0, 2);
  for (let i = 0; i < flakyCount; i += 1) {
    const file = random.pick(files);
    flaky.push({ file: file.path, name: random.pick(file.names) });
  }
  return { failures, flaky, skippedCount: random.int(2, 6) };
}

export function generateTests(seed: string, plan: TestPlan, files: TestFile[]): TestCase[] {
  const random = createRandom(`${seed}:tests`);
  const tests: TestCase[] = [];

  files.forEach((file) => {
    const failures = plan.failures.filter((f) => f.file === file.path);
    const names = [...file.names];
    failures.forEach((failure) => {
      if (!names.includes(failure.name)) {
        names.splice(random.int(0, names.length), 0, failure.name);
      }
    });
    plan.flaky
      .filter((f) => f.file === file.path && !names.includes(f.name))
      .forEach((f) => names.splice(random.int(0, names.length), 0, f.name));

    names.forEach((name) => {
      const failure = failures.find((f) => f.name === name);
      const isFlaky = plan.flaky.some((f) => f.file === file.path && f.name === name);
      let status: TestStatus = 'passed';
      if (failure) {
        status = 'failed';
      } else if (isFlaky) {
        status = 'flaky';
      }
      let durationMs = testDuration(random, file);
      if (isFlaky) {
        durationMs *= 2.2;
      }
      tests.push({
        id: `${file.path}::${name}`,
        name,
        suite: file.suite,
        file: file.path,
        jobId: file.jobId,
        status,
        durationMs: Math.round(durationMs),
        error: failure
          ? {
              message: failure.message,
              stack: failure.stack.join('\n'),
              line: failure.frame.line,
              diff: failure.diff,
            }
          : undefined,
      });
    });
  });

  const passed = tests.filter((test) => test.status === 'passed');
  random
    .shuffle(passed)
    .slice(0, plan.skippedCount)
    .forEach((test) => {
      test.status = 'skipped';
      test.durationMs = 0;
    });

  return tests;
}

export function failureFor(plan: TestPlan, test: TestCase) {
  return plan.failures.find((f) => f.file === test.file && f.name === test.name);
}

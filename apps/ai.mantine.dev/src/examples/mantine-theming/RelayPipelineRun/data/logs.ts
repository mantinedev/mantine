import { createRandom, hexFrom, type Random } from '../lib/random';
import type { JobTemplate } from './pipeline';
import type { TestPlan } from './tests';
import type {
  JobAttempt,
  JobStatus,
  LogLevel,
  LogLine,
  LogStep,
  StepName,
  TestCase,
} from './types';

interface PlanLine {
  text: string;
  level: LogLevel;
  failure?: boolean;
}

const line = (text: string, level: LogLevel = 'info'): PlanLine => ({ text, level });
const cmd = (text: string) => line(`$ ${text}`, 'command');
const muted = (text: string) => line(text, 'muted');
const warn = (text: string) => line(text, 'warning');
const err = (text: string, failure = false): PlanLine => ({ text, level: 'error', failure });

export interface RunContext {
  projectId: string;
  sha: string;
  branch: string;
  message: string;
  caches: { name: string; hit: boolean; sizeBytes: number }[];
  runnerImage: string;
  machine: string;
}

export type AttemptOutcome = 'passed' | 'failed' | 'cancelled';

export interface AttemptParams {
  context: RunContext;
  template: JobTemplate;
  number: number;
  startedAt: number | null;
  durationMs: number;
  outcome: AttemptOutcome;
  tests: TestCase[];
  plan: TestPlan;
  seed: string;
  live?: boolean;
}

const SOURCE_DIRS = [
  [
    'src/lib',
    [
      'format-bytes',
      'format-duration',
      'relative-time',
      'short-sha',
      'query-string',
      'seeded-random',
      'clipboard',
    ],
  ],
  [
    'src/hooks',
    [
      'use-relative-time',
      'use-log-search',
      'use-hotkeys-scope',
      'use-run-stream',
      'use-local-setting',
    ],
  ],
  [
    'src/features/runs',
    ['run-status', 'retry-policy', 'rerun-failed', 'RunHeader', 'run-duration', 'RunMenu', 'api'],
  ],
  [
    'src/features/pipeline',
    ['stage-graph', 'JobCard', 'MatrixCard', 'matrix-group', 'schedule-jobs', 'StageColumn'],
  ],
  [
    'src/features/logs',
    ['parse-ansi', 'split-steps', 'LogViewer', 'LogLine', 'line-links', 'log-stream', 'LogToolbar'],
  ],
  [
    'src/features/tests',
    ['test-report', 'flaky-detection', 'TestsTable', 'FailedTest', 'TestTotals'],
  ],
  ['src/features/artifacts', ['artifact-expiry', 'ArtifactsList', 'download']],
  ['src/features/projects', ['ProjectSwitcher', 'projects-store', 'api']],
  ['src/features/billing', ['build-minutes', 'BuildMinutes']],
  ['src/features/search', ['search-index', 'SearchSpotlight']],
  ['src/features/auth', ['session', 'UserMenu', 'api']],
  ['src/app', ['App', 'routes', 'AppShell', 'theme']],
] as const;

function sourceFiles() {
  return SOURCE_DIRS.flatMap(([dir, names]) =>
    names.map((name) => `${dir}/${name}.${/^[A-Z]/.test(name) ? 'tsx' : 'ts'}`)
  );
}

function setUpJob(params: AttemptParams, random: Random): PlanLine[] {
  const { template, context } = params;
  const runnerNumber = String(random.int(1, 24)).padStart(2, '0');
  return [
    line("Current runner version: '3.8.2'"),
    line(`Runner name: 'relay-${context.runnerImage.replace(/\./g, '')}-${runnerNumber}'`),
    line("Runner group: 'Relay hosted'"),
    muted('Operating system'),
    line('  Ubuntu 24.04.1 LTS'),
    muted('Runner image'),
    line(`  Image: ${context.runnerImage}`),
    line('  Version: 20261102.1'),
    line(`  Machine: ${context.machine}`),
    muted('Job definition'),
    line(`  stage: ${template.stageId}`),
    line(`  job: ${template.id}`),
    line(`  attempt: ${params.number}`),
    line('Prepare workflow directory'),
    line('Prepare all required actions'),
    line('Getting action download info'),
    line(`Download action repository 'relay/checkout@v3' (SHA:${hexFrom(random, 40)})`),
    line(`Download action repository 'relay/cache@v2' (SHA:${hexFrom(random, 40)})`),
    line(`Download action repository 'relay/upload-artifact@v2' (SHA:${hexFrom(random, 40)})`),
    line('Secret source: Relay'),
    line(`Complete job name: ${template.name}`),
  ];
}

function checkout(params: AttemptParams, random: Random): PlanLine[] {
  const { context } = params;
  const objects = random.int(1700, 2100);
  const deltas = random.int(180, 260);
  return [
    line(`Syncing repository: acme/${context.projectId}`),
    cmd(`git init /home/relay/work/${context.projectId}`),
    line(`Initialized empty Git repository in /home/relay/work/${context.projectId}/.git/`),
    cmd(`git remote add origin https://git.relay.dev/acme/${context.projectId}`),
    cmd(
      `git -c protocol.version=2 fetch --no-tags --prune --depth=1 origin +${context.sha}:refs/remotes/origin/${context.branch}`
    ),
    line(`remote: Enumerating objects: ${objects}, done.`),
    line(`remote: Counting objects: 100% (${objects}/${objects}), done.`),
    line(`remote: Compressing objects: 100% (${objects - 340}/${objects - 340}), done.`),
    line(
      `remote: Total ${objects} (delta ${deltas}), reused ${objects - 900} (delta ${deltas - 110}), pack-reused 0`
    ),
    line(
      `Receiving objects: 100% (${objects}/${objects}), 4.${random.int(10, 90)} MiB | ${random.int(28, 64)}.${random.int(0, 9)} MiB/s, done.`
    ),
    line(`Resolving deltas: 100% (${deltas}/${deltas}), done.`),
    line(`From https://git.relay.dev/acme/${context.projectId}`),
    line(` * [new ref]         ${context.sha} -> origin/${context.branch}`),
    cmd(
      `git checkout --progress --force -B ${context.branch} refs/remotes/origin/${context.branch}`
    ),
    line(`Switched to a new branch '${context.branch}'`),
    line(`branch '${context.branch}' set up to track 'origin/${context.branch}'.`),
    cmd('git log -1 --format=%H'),
    line(context.sha),
  ];
}

function restoreCache(params: AttemptParams): PlanLine[] {
  const lines: PlanLine[] = [];
  params.template.caches.forEach((name) => {
    const cache = params.context.caches.find((c) => c.name === name);
    const key = `${name.toLowerCase().replace(/\s+/g, '-')}-linux-${params.context.sha.slice(0, 8)}`;
    lines.push(cmd(`relay cache restore ${key}`));
    if (cache?.hit) {
      const mb = Math.round(cache.sizeBytes / 1024 / 1024);
      lines.push(line(`Cache key: ${key}`));
      lines.push(line(`Cache size: ~${mb} MB (${cache.sizeBytes.toLocaleString('en-US')} B)`));
      lines.push(
        line(
          `Received ${cache.sizeBytes} of ${cache.sizeBytes} (100.0%), ${180 + (mb % 60)}.4 MBs/sec`
        )
      );
      lines.push(line(`Cache restored from key: ${key}`));
    } else {
      lines.push(
        warn(`Cache not found for input keys: ${key}, ${key.replace(/-[0-9a-f]{8}$/, '')}`)
      );
      lines.push(line('The cache will be saved when the job finishes.'));
    }
  });
  if (lines.length === 0) {
    lines.push(line('No caches configured for this job.'));
  }
  return lines;
}

function pnpmOffline(random: Random): PlanLine[] {
  const packages = random.int(1180, 1260);
  return [
    cmd('pnpm install --frozen-lockfile --offline'),
    line('Lockfile is up to date, resolution step is skipped'),
    line(`Packages: +${packages}`),
    line('++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++'),
    line(
      `Progress: resolved ${packages}, reused ${packages}, downloaded 0, added ${Math.round(packages * 0.4)}`
    ),
    line(
      `Progress: resolved ${packages}, reused ${packages}, downloaded 0, added ${packages}, done`
    ),
    line(''),
    line(`Done in ${random.int(3, 6)}.${random.int(0, 9)}s`),
  ];
}

const DEPENDENCIES = [
  ['@mantine/core', '10.0.0'],
  ['@mantine/hooks', '10.0.0'],
  ['@mantine/notifications', '10.0.0'],
  ['@tabler/icons-react', '3.50.0'],
  ['@tanstack/react-query', '5.90.2'],
  ['clsx', '2.1.1'],
  ['dayjs', '1.11.23'],
  ['react', '19.3.1'],
  ['react-dom', '19.3.1'],
  ['react-router', '7.9.4'],
  ['zod', '4.1.12'],
  ['zustand', '5.0.8'],
];

const DEV_DEPENDENCIES = [
  ['@playwright/test', '1.58.0'],
  ['@testing-library/react', '16.3.0'],
  ['@testing-library/user-event', '14.6.1'],
  ['@types/node', '24.19.2'],
  ['@types/react', '19.3.0'],
  ['@vitejs/plugin-react', '6.1.2'],
  ['@vitest/coverage-v8', '3.2.4'],
  ['eslint', '9.39.1'],
  ['eslint-plugin-react-hooks', '7.0.1'],
  ['jsdom', '27.0.1'],
  ['msw', '2.11.6'],
  ['postcss', '8.5.32'],
  ['postcss-preset-mantine', '1.18.0'],
  ['prettier', '3.6.2'],
  ['turbo', '2.6.1'],
  ['typescript', '7.0.2'],
  ['typescript-eslint', '8.46.3'],
  ['vite', '8.3.6'],
  ['vitest', '3.2.4'],
];

function installRun(random: Random): PlanLine[] {
  const packages = random.int(1180, 1260);
  const lines: PlanLine[] = [
    cmd('pnpm install --frozen-lockfile'),
    line('Lockfile is up to date, resolution step is skipped'),
  ];
  lines.push(line(`Packages: +${packages}`));
  lines.push(line('++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++'));
  for (let resolved = 0; resolved < packages; resolved += random.int(30, 70)) {
    const reused = Math.round(resolved * 0.97);
    lines.push(
      line(
        `Progress: resolved ${resolved}, reused ${reused}, downloaded ${resolved - reused}, added ${Math.round(resolved * 0.8)}`
      )
    );
  }
  lines.push(
    line(
      `Progress: resolved ${packages}, reused ${packages - 36}, downloaded 36, added ${packages}, done`
    )
  );
  lines.push(
    warn(' WARN  deprecated inflight@1.0.6: This module is not supported, and leaks memory.')
  );
  lines.push(
    warn(' WARN  3 deprecated subdependencies found: glob@7.2.3, inflight@1.0.6, rimraf@3.0.2')
  );
  lines.push(line('.../esbuild@0.25.11/node_modules/esbuild postinstall$ node install.js'));
  lines.push(line('.../esbuild@0.25.11/node_modules/esbuild postinstall: Done'));
  lines.push(
    line(
      '.../node_modules/msw postinstall$ node -e "try{require(\'./config/scripts/postinstall\')}catch(e){}"'
    )
  );
  lines.push(line('.../node_modules/msw postinstall: Done'));
  lines.push(line(''));
  lines.push(line('dependencies:'));
  DEPENDENCIES.forEach(([name, version]) => lines.push(line(`+ ${name} ${version}`)));
  lines.push(line(''));
  lines.push(line('devDependencies:'));
  DEV_DEPENDENCIES.forEach(([name, version]) => lines.push(line(`+ ${name} ${version}`)));
  lines.push(line(''));
  lines.push(cmd('pnpm audit --audit-level=high'));
  lines.push(line('No known vulnerabilities found'));
  lines.push(cmd('pnpm ls --depth=0 --json > deps.json'));
  lines.push(line(`Done in ${random.int(36, 48)}.${random.int(0, 9)}s`));
  return lines;
}

function lintRun(random: Random, outcome: AttemptOutcome): PlanLine[] {
  const files = sourceFiles();
  const lines: PlanLine[] = [
    ...pnpmOffline(random),
    cmd('pnpm lint'),
    line('> relay-web@0.0.0 lint /home/relay/work/relay-web'),
    line('> eslint . --cache --format relay'),
  ];
  lines.push(line(''));
  files.forEach((file) => {
    lines.push(line(`  ✓ ${file}  ${random.int(2, 40)}ms`));
    if (file.endsWith('.tsx')) {
      const test = file.replace(/\.tsx$/, '.test.tsx');
      lines.push(line(`  ✓ ${test}  ${random.int(2, 30)}ms`));
    }
  });
  lines.push(line(''));
  lines.push(line('src/features/logs/LogViewer.tsx'));
  lines.push(
    warn(
      "  118:9  warning  React Hook useEffect has a missing dependency: 'scrollToLine'  react-hooks/exhaustive-deps"
    )
  );
  lines.push(line('src/features/runs/rerun-failed.ts'));
  lines.push(
    warn(
      "  31:11  warning  'attemptCount' is assigned a value but never used  @typescript-eslint/no-unused-vars"
    )
  );
  if (outcome === 'failed') {
    lines.push(line('src/features/pipeline/schedule-jobs.ts'));
    lines.push(err('  54:7  error  Unexpected await inside a loop  no-await-in-loop', true));
    lines.push(line(''));
    lines.push(err('✖ 3 problems (1 error, 2 warnings)'));
  } else {
    lines.push(line(''));
    lines.push(warn('✖ 2 problems (0 errors, 2 warnings)'));
  }
  lines.push(line(''));
  lines.push(line('Rule                                  | Time (ms) | Relative'));
  lines.push(line(':-------------------------------------|----------:|--------:'));
  [
    ['@typescript-eslint/no-unused-vars', 412],
    ['react-hooks/exhaustive-deps', 288],
    ['@typescript-eslint/no-floating-promises', 251],
    ['import/no-cycle', 199],
    ['react/jsx-key', 77],
    ['no-await-in-loop', 31],
  ].forEach(([rule, time]) => {
    lines.push(
      line(
        `${String(rule).padEnd(38)}|${String(time).padStart(10)} |${(Number(time) / 12.6).toFixed(1).padStart(8)}%`
      )
    );
  });
  return lines;
}

function typecheckRun(random: Random): PlanLine[] {
  const lines: PlanLine[] = [
    ...pnpmOffline(random),
    cmd('pnpm typecheck'),
    line('> tsc -b --verbose --extendedDiagnostics'),
    line(''),
  ];
  const projects = [
    'tsconfig.node.json',
    'packages/ui/tsconfig.json',
    'packages/api-client/tsconfig.json',
    'packages/log-parser/tsconfig.json',
    'tsconfig.app.json',
    'e2e/tsconfig.json',
  ];
  projects.forEach((project) => {
    lines.push(muted(`[${random.int(10, 59)}:${random.int(10, 59)}] Projects in this build:`));
    lines.push(line(`    * ${project}`));
    lines.push(
      muted(
        `[${random.int(10, 59)}:${random.int(10, 59)}] Project '${project}' is out of date because output 'node_modules/.tmp/${project.replace(/\//g, '-')}.tsbuildinfo' is older than input`
      )
    );
    lines.push(
      muted(
        `[${random.int(10, 59)}:${random.int(10, 59)}] Building project '/home/relay/work/relay-web/${project}'...`
      )
    );
  });
  lines.push(line(''));
  [
    ['Files', '1843'],
    ['Lines of Library', '42011'],
    ['Lines of Definitions', '188392'],
    ['Lines of TypeScript', '31406'],
    ['Identifiers', '268114'],
    ['Symbols', '312877'],
    ['Types', '96230'],
    ['Instantiations', '512448'],
    ['Memory used', '612384K'],
    ['Assignability cache size', '61002'],
    ['Identity cache size', '1127'],
    ['Subtype cache size', '3384'],
    ['I/O Read time', '0.08s'],
    ['Parse time', '0.71s'],
    ['Program time', '1.12s'],
    ['Bind time', '0.39s'],
    ['Check time', `${random.int(18, 26)}.${random.int(10, 99)}s`],
    ['Emit time', '0.02s'],
    ['Total time', `${random.int(28, 34)}.${random.int(10, 99)}s`],
  ].forEach(([label, value]) => lines.push(line(`${`${label}:`.padEnd(28)}${value.padStart(12)}`)));
  lines.push(line(''));
  lines.push(line('Found 0 errors.'));
  return lines;
}

function failureBlock(
  failure: TestPlan['failures'][number],
  suite: string,
  index: number,
  total: number,
  first: boolean
): PlanLine[] {
  const lines: PlanLine[] = [
    err(` FAIL  ${failure.file} > ${suite} > ${failure.name}`, first),
    err(failure.message),
    line(''),
  ];
  (failure.diff ?? []).forEach((diffLine) => {
    if (diffLine.startsWith('+')) {
      lines.push(err(diffLine));
    } else {
      lines.push(line(diffLine));
    }
  });
  lines.push(line(''));
  lines.push(
    line(` ❯ ${failure.file.replace(/ \[.*\]$/, '')}:${failure.frame.line}:${failure.frame.column}`)
  );
  const startLine = failure.frame.line - failure.frame.code.length + 1;
  failure.frame.code.forEach((code, i) => {
    lines.push(muted(`    ${String(startLine + i).padStart(3)}| ${code}`));
  });
  lines.push(err(`       |${' '.repeat(failure.frame.column)}^`));
  lines.push(muted(`    ${String(failure.frame.line + 1).padStart(3)}|   });`));
  lines.push(line(''));
  failure.stack.forEach((frame) => lines.push(muted(`    ${frame}`)));
  lines.push(line(''));
  lines.push(muted(`${'⎯'.repeat(28)}[${index + 1}/${total}]⎯`));
  return lines;
}

function vitestRun(params: AttemptParams, random: Random, outcome: AttemptOutcome): PlanLine[] {
  const { tests, plan, template } = params;
  const failedHere = outcome === 'failed';
  const lines: PlanLine[] = [...pnpmOffline(random)];
  if (template.kind === 'integration') {
    lines.push(line('Starting service containers'));
    lines.push(cmd('docker run -d --name postgres -p 5432:5432 postgres:17-alpine'));
    lines.push(line(`Container postgres started (${hexFrom(random, 12)})`));
    lines.push(cmd('docker run -d --name redis -p 6379:6379 redis:8-alpine'));
    lines.push(line(`Container redis started (${hexFrom(random, 12)})`));
    lines.push(line('Waiting for postgres to accept connections…'));
    lines.push(line('postgres is ready (1.84s)'));
    lines.push(cmd('pnpm db:migrate'));
    for (let i = 1; i <= 18; i += 1) {
      const names = [
        'init',
        'projects',
        'runs',
        'jobs',
        'attempts',
        'log_chunks',
        'artifacts',
        'webhooks',
        'deliveries',
        'teams',
        'members',
        'sessions',
        'build_minutes',
        'environments',
        'secrets',
        'run_index',
        'artifact_expiry',
        'job_runner',
      ];
      lines.push(
        line(
          `Applying migration ${String(i).padStart(4, '0')}_${names[i - 1]}.sql … ok (${random.int(3, 40)}ms)`
        )
      );
    }
    lines.push(line('Seeded 6 projects, 1842 runs, 24 users'));
  }
  lines.push(cmd(template.command));
  lines.push(line(''));
  lines.push(line(' RUN  v3.2.4 /home/relay/work/relay-web'));
  if (template.kind === 'unit') {
    lines.push(line('      Coverage enabled with v8'));
  }
  lines.push(line(''));

  const byFile = new Map<string, TestCase[]>();
  tests.forEach((test) => byFile.set(test.file, [...(byFile.get(test.file) ?? []), test]));

  byFile.forEach((fileTests, file) => {
    const failed = failedHere && fileTests.some((t) => t.status === 'failed');
    const fileDuration = fileTests.reduce((sum, t) => sum + t.durationMs, 0);
    lines.push(
      failed
        ? err(
            ` ❯ ${file} (${fileTests.length} tests | ${fileTests.filter((t) => t.status === 'failed').length} failed) ${fileDuration}ms`
          )
        : line(` ✓ ${file} (${fileTests.length} tests) ${fileDuration}ms`)
    );
    fileTests.forEach((test) => {
      const title = `${test.suite} > ${test.name}`;
      if (test.status === 'skipped') {
        lines.push(muted(`   ↓ ${title} [skipped]`));
      } else if (test.status === 'failed' && failedHere) {
        lines.push(err(`   × ${title} ${test.durationMs}ms`));
        const message = test.error?.message.replace(/^AssertionError: /, '') ?? '';
        lines.push(err(`     → ${message}`));
      } else if (test.status === 'flaky') {
        lines.push(warn(`   ✓ ${title} ${test.durationMs}ms (retry x1)`));
      } else {
        lines.push(line(`   ✓ ${title} ${test.durationMs}ms`));
      }
    });
    if (file.endsWith('.tsx') && random.chance(0.6)) {
      lines.push(line(''));
      lines.push(muted(`stderr | ${file} > ${fileTests[0].suite} > ${fileTests[0].name}`));
      lines.push(
        warn(
          `Warning: An update to ${fileTests[0].suite} inside a test was not wrapped in act(...).`
        )
      );
      lines.push(line(''));
    }
  });

  const failedCount = failedHere ? tests.filter((t) => t.status === 'failed').length : 0;
  const skipped = tests.filter((t) => t.status === 'skipped').length;
  const passed = tests.length - failedCount - skipped;
  const failedFiles = failedHere
    ? new Set(tests.filter((t) => t.status === 'failed').map((t) => t.file)).size
    : 0;
  const totalDuration = (tests.reduce((sum, t) => sum + t.durationMs, 0) / 1000 + 6).toFixed(2);
  lines.push(line(''));
  lines.push(
    failedFiles > 0
      ? err(
          ` Test Files  ${failedFiles} failed | ${byFile.size - failedFiles} passed (${byFile.size})`
        )
      : line(` Test Files  ${byFile.size} passed (${byFile.size})`)
  );
  lines.push(
    failedCount > 0
      ? err(
          `      Tests  ${failedCount} failed | ${passed} passed | ${skipped} skipped (${tests.length})`
        )
      : line(`      Tests  ${passed} passed | ${skipped} skipped (${tests.length})`)
  );
  lines.push(
    line(
      `   Duration  ${totalDuration}s (transform 1.${random.int(10, 99)}s, setup 3.${random.int(10, 99)}s, collect 6.${random.int(10, 99)}s, environment 9.${random.int(10, 99)}s)`
    )
  );

  if (failedHere) {
    const failures = plan.failures.filter((f) =>
      tests.some((t) => t.file === f.file && t.name === f.name)
    );
    lines.push(line(''));
    lines.push(err(`${'⎯'.repeat(12)} Failed Tests ${failures.length} ${'⎯'.repeat(12)}`));
    lines.push(line(''));
    failures.forEach((failure, index) => {
      const suite = tests.find((t) => t.file === failure.file)?.suite ?? '';
      lines.push(...failureBlock(failure, suite, index, failures.length, index === 0));
      lines.push(line(''));
    });
    lines.push(err('Error: Process completed with exit code 1.'));
    return lines;
  }

  if (template.kind === 'unit') {
    lines.push(line(''));
    lines.push(line(' % Coverage report from v8'));
    lines.push(line('-----------------------------|---------|----------|---------|---------|'));
    lines.push(line('File                         | % Stmts | % Branch | % Funcs | % Lines |'));
    lines.push(line('-----------------------------|---------|----------|---------|---------|'));
    lines.push(
      line(
        `All files                    |   ${random.int(84, 91)}.${random.int(10, 99)} |    ${random.int(76, 84)}.${random.int(10, 99)} |   ${random.int(82, 90)}.${random.int(10, 99)} |   ${random.int(84, 91)}.${random.int(10, 99)} |`
      )
    );
    sourceFiles()
      .filter((_, i) => i % 4 === (template.shard ?? 1) - 1)
      .forEach((file) => {
        const name = file.split('/').pop() ?? file;
        const pct = () => `${random.int(68, 100)}.${random.int(10, 99)}`.padStart(7);
        lines.push(line(` ${name.padEnd(28)}| ${pct()} |  ${pct()} | ${pct()} | ${pct()} |`));
      });
    lines.push(line('-----------------------------|---------|----------|---------|---------|'));
  }
  return lines;
}

function playwrightRun(params: AttemptParams, random: Random, outcome: AttemptOutcome): PlanLine[] {
  const { tests, template, plan } = params;
  const browser = template.browser ?? 'chromium';
  const failedHere = outcome === 'failed';
  const lines: PlanLine[] = [...pnpmOffline(random), cmd(template.command)];
  lines.push(line('[WebServer] > relay-web@0.0.0 preview /home/relay/work/relay-web'));
  lines.push(line('[WebServer] > vite preview --port 4173'));
  lines.push(line('[WebServer]   ➜  Local:   http://localhost:4173/'));
  lines.push(line(''));
  lines.push(
    line(`Running ${tests.filter((t) => t.status !== 'skipped').length} tests using 2 workers`)
  );
  lines.push(line(''));
  const endpoints = [
    '/api/projects',
    '/api/runs/1842',
    '/api/runs/1842/jobs',
    '/api/runs/1842/tests',
    '/api/runs/1842/artifacts',
    '/api/search?q=relay',
  ];
  tests.forEach((test, index) => {
    const lineNumber = 10 + index * 9;
    const title = `[${browser}] › ${test.file.replace(/ \[.*\]$/, '')}:${lineNumber}:3 › ${test.suite} › ${test.name}`;
    const seconds = (test.durationMs / 1000).toFixed(1);
    for (let i = 0; i < random.int(2, 4); i += 1) {
      lines.push(muted(`[WebServer] GET ${random.pick(endpoints)} 200 ${random.int(3, 40)}ms`));
    }
    if (test.status === 'skipped') {
      lines.push(muted(`  -  ${index + 1} ${title}`));
    } else if (test.status === 'failed' && failedHere) {
      lines.push(err(`  ✘  ${index + 1} ${title} (${seconds}s)`));
    } else if (test.status === 'flaky') {
      lines.push(warn(`  ✘  ${index + 1} ${title} (${(test.durationMs / 2000).toFixed(1)}s)`));
      lines.push(warn(`  ✓  ${index + 1} ${title} (retry #1) (${seconds}s)`));
    } else {
      lines.push(line(`  ✓  ${index + 1} ${title} (${seconds}s)`));
    }
  });
  lines.push(line(''));
  const flaky = tests.filter((t) => t.status === 'flaky');
  if (flaky.length > 0) {
    lines.push(warn(`  ${flaky.length} flaky`));
    flaky.forEach((test) =>
      lines.push(
        warn(
          `    [${browser}] › ${test.file.replace(/ \[.*\]$/, '')} › ${test.suite} › ${test.name}`
        )
      )
    );
  }
  const skipped = tests.filter((t) => t.status === 'skipped').length;
  if (skipped > 0) {
    lines.push(muted(`  ${skipped} skipped`));
  }
  if (failedHere) {
    const failures = plan.failures.filter((f) =>
      tests.some((t) => t.file === f.file && t.name === f.name)
    );
    lines.push(err(`  ${failures.length} failed`));
    lines.push(line(''));
    failures.forEach((failure, index) => {
      const suite = tests.find((t) => t.file === failure.file)?.suite ?? '';
      lines.push(...failureBlock(failure, suite, index, failures.length, index === 0));
    });
    lines.push(err('Error: Process completed with exit code 1.'));
    return lines;
  }
  const passed = tests.filter((t) => t.status === 'passed').length;
  lines.push(
    line(
      `  ${passed} passed (${(tests.reduce((s, t) => s + t.durationMs, 0) / 2 / 60000).toFixed(1)}m)`
    )
  );
  lines.push(line(''));
  lines.push(line('To open last HTML report run:'));
  lines.push(line(''));
  lines.push(line('  npx playwright show-report'));
  return lines;
}

function buildRun(random: Random): PlanLine[] {
  const lines: PlanLine[] = [
    ...pnpmOffline(random),
    cmd('pnpm build'),
    line('> relay-web@0.0.0 build /home/relay/work/relay-web'),
    line('> tsc -b && vite build'),
    line(''),
  ];
  lines.push(line('vite v8.3.6 building client environment for production...'));
  lines.push(line('transforming...'));
  lines.push(line(`✓ ${random.int(2100, 2400)} modules transformed.`));
  lines.push(line('rendering chunks...'));
  lines.push(line('computing gzip size...'));
  const chunks = sourceFiles().map(
    (file) =>
      file
        .split('/')
        .pop()
        ?.replace(/\.tsx?$/, '') ?? 'chunk'
  );
  lines.push(line('dist/index.html                                  0.86 kB │ gzip:   0.47 kB'));
  lines.push(
    line(`dist/assets/index-${hexFrom(random, 8)}.css                 212.40 kB │ gzip:  31.08 kB`)
  );
  chunks.forEach((chunk) => {
    const kb = random.around(14, 0.8);
    const name = `dist/assets/${chunk}-${hexFrom(random, 8)}.js`;
    lines.push(
      line(
        `${name.padEnd(48)} ${kb.toFixed(2).padStart(6)} kB │ gzip: ${(kb / 3.2).toFixed(2).padStart(6)} kB`
      )
    );
  });
  lines.push(
    line(
      `dist/assets/vendor-react-${hexFrom(random, 8)}.js               189.44 kB │ gzip:  59.71 kB`
    )
  );
  lines.push(
    line(
      `dist/assets/vendor-mantine-${hexFrom(random, 8)}.js             301.82 kB │ gzip:  88.12 kB`
    )
  );
  lines.push(warn(''));
  lines.push(warn('(!) Some chunks are larger than 250 kB after minification. Consider:'));
  lines.push(warn('- Using dynamic import() to code-split the application'));
  lines.push(warn('- Use build.rollupOptions.output.manualChunks to improve chunking'));
  lines.push(line(`✓ built in ${random.int(30, 44)}.${random.int(10, 99)}s`));
  lines.push(cmd('du -sh dist'));
  lines.push(line('4.8M\tdist'));
  return lines;
}

function deployRun(params: AttemptParams, random: Random): PlanLine[] {
  const { context } = params;
  const lines: PlanLine[] = [cmd(params.template.command)];
  lines.push(line('Relay Deploy v2.4.0'));
  lines.push(line('Environment: production (https://app.relay.dev)'));
  lines.push(line(`Release: ${context.projectId}@${context.sha.slice(0, 7)}`));
  lines.push(line('Uploading build output to edge storage…'));
  sourceFiles().forEach((file) => {
    const name =
      file
        .split('/')
        .pop()
        ?.replace(/\.tsx?$/, '') ?? 'chunk';
    lines.push(
      muted(`  ↑ assets/${name}-${hexFrom(random, 8)}.js (${random.around(14, 0.8).toFixed(1)} kB)`)
    );
  });
  lines.push(line('  ↑ index.html (0.9 kB)'));
  lines.push(
    line(
      `Uploaded ${sourceFiles().length + 4} files (4.8 MB) in ${random.int(4, 9)}.${random.int(0, 9)}s`
    )
  );
  lines.push(line('Activating release in 3 regions: fra1, iad1, sfo1'));
  ['fra1', 'iad1', 'sfo1'].forEach((region) =>
    lines.push(line(`  ${region}: active (${random.int(200, 900)}ms)`))
  );
  lines.push(line('Running health checks'));
  for (let i = 1; i <= 5; i += 1) {
    lines.push(
      line(`  GET https://app.relay.dev/healthz → 200 (${random.int(18, 60)}ms) [${i}/5]`)
    );
  }
  lines.push(line(`Released ${context.projectId}@${context.sha.slice(0, 7)} to production`));
  return lines;
}

function uploadArtifacts(params: AttemptParams, random: Random): PlanLine[] {
  const { template } = params;
  const uploads: [string, string][] = [];
  if (template.kind === 'unit') {
    uploads.push([`coverage-unit-${template.shard}`, 'coverage/']);
    uploads.push([`test-results-unit-${template.shard}`, 'reports/junit.xml']);
  } else if (template.kind === 'integration') {
    uploads.push(['test-results-integration', 'reports/junit.xml']);
  } else if (template.kind === 'e2e') {
    uploads.push([`playwright-report-${template.browser}`, 'playwright-report/']);
  } else if (template.kind === 'build') {
    uploads.push(['build-output', 'dist/']);
  } else if (template.kind === 'lint') {
    uploads.push(['eslint-report', 'reports/eslint.json']);
  }
  if (uploads.length === 0) {
    return [line('No artifacts to upload.')];
  }
  const lines: PlanLine[] = [];
  uploads.forEach(([name, path]) => {
    lines.push(line(`With the provided path, there will be ${random.int(1, 140)} files uploaded`));
    lines.push(line(`Uploading ${name} from ${path}`));
    lines.push(
      line(
        `Artifact ${name} has been successfully uploaded! Final size is ${random.int(20, 900)} KB.`
      )
    );
    lines.push(line(`Artifact ID is ${random.int(9_000_000, 9_999_999)}, expires in 30 days`));
  });
  return lines;
}

function runLines(params: AttemptParams, random: Random, outcome: AttemptOutcome): PlanLine[] {
  switch (params.template.kind) {
    case 'install':
      return installRun(random);
    case 'lint':
      return lintRun(random, outcome);
    case 'typecheck':
      return typecheckRun(random);
    case 'unit':
    case 'integration':
      return vitestRun(params, random, outcome);
    case 'e2e':
      return playwrightRun(params, random, outcome);
    case 'build':
      return buildRun(random);
    case 'deploy':
      return deployRun(params, random);
  }
}

function withOffsets(
  lines: PlanLine[],
  startMs: number,
  durationMs: number,
  random: Random
): LogLine[] {
  const weights = lines.map(() => 0.2 + random.next());
  const total = weights.reduce((sum, w) => sum + w, 0);
  let elapsed = startMs;
  return lines.map((planLine, index) => {
    elapsed += (weights[index] / total) * durationMs;
    return {
      text: planLine.text,
      level: planLine.level,
      failure: planLine.failure || undefined,
      offsetMs: Math.round(Math.min(elapsed, startMs + durationMs)),
    };
  });
}

/** Builds one attempt of a job with its full log, split into steps */
export function buildAttempt(params: AttemptParams): JobAttempt {
  const random = createRandom(`${params.seed}:${params.template.id}:${params.number}`);
  const { outcome, durationMs } = params;

  const plan: { name: StepName; detail?: string; lines: PlanLine[]; share: number }[] = [
    { name: 'Set up job', lines: setUpJob(params, random), share: 0.03 },
    { name: 'Checkout', lines: checkout(params, random), share: 0.04 },
    {
      name: 'Restore cache',
      lines: restoreCache(params),
      share: params.template.caches.length > 0 ? 0.07 : 0.01,
    },
    {
      name: 'Run',
      detail: params.template.command,
      lines: runLines(params, random, outcome),
      share: 0,
    },
    { name: 'Upload artifacts', lines: uploadArtifacts(params, random), share: 0.05 },
  ];
  plan[3].share = 1 - plan.reduce((sum, step) => sum + step.share, 0);

  const steps: LogStep[] = [];
  let offset = 0;
  let stopped = false;
  plan.forEach((step) => {
    const stepDuration = Math.round(step.share * durationMs);
    if (stopped) {
      steps.push({
        name: step.name,
        detail: step.detail,
        status: 'skipped',
        durationMs: 0,
        lines: [],
      });
      return;
    }
    let status: JobStatus = 'passed';
    let lines = step.lines;
    if (step.name === 'Run' && outcome === 'failed') {
      status = 'failed';
      stopped = true;
    }
    if (step.name === 'Run' && outcome === 'cancelled') {
      lines = [
        ...lines.slice(0, Math.round(lines.length * 0.55)),
        err('Error: The operation was canceled.'),
      ];
      status = 'cancelled';
      stopped = true;
    }
    steps.push({
      name: step.name,
      detail: step.detail,
      status,
      durationMs: stepDuration,
      lines: withOffsets(lines, offset, stepDuration, random),
    });
    offset += stepDuration;
  });

  return {
    number: params.number,
    status: params.live ? 'queued' : outcome,
    startedAt: params.startedAt,
    live: params.live,
    durationMs: stopped ? offset : durationMs,
    steps,
  };
}

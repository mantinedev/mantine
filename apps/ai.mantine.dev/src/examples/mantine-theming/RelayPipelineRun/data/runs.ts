import { createRandom, hexFrom } from '../lib/random';
import { buildAttempt, type AttemptOutcome, type RunContext } from './logs';
import { JOB_TEMPLATES, STAGES, type JobTemplate } from './pipeline';
import {
  buildTestFiles,
  generateTests,
  planForGeneratedRun,
  planForRun1842,
  type TestPlan,
} from './tests';
import type {
  Commit,
  HistoryRun,
  Job,
  JobAttempt,
  Project,
  Run,
  RunStatus,
  Trigger,
} from './types';

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;

/** Time the app was opened, every generated time is relative to it */
export const APP_START = Date.now();

export const PROJECTS: Project[] = [
  {
    id: 'relay-web',
    name: 'relay-web',
    defaultBranch: 'main',
    lastRun: { number: 1842, status: 'failed' },
    color: 'relay',
  },
  {
    id: 'relay-api',
    name: 'relay-api',
    defaultBranch: 'main',
    lastRun: { number: 2317, status: 'passed' },
    color: 'teal',
  },
  {
    id: 'relay-runner',
    name: 'relay-runner',
    defaultBranch: 'main',
    lastRun: { number: 964, status: 'running' },
    color: 'grape',
  },
  {
    id: 'relay-cli',
    name: 'relay-cli',
    defaultBranch: 'main',
    lastRun: { number: 511, status: 'passed' },
    color: 'orange',
  },
  {
    id: 'docs',
    name: 'docs',
    defaultBranch: 'main',
    lastRun: { number: 388, status: 'passed' },
    color: 'cyan',
  },
  {
    id: 'infra',
    name: 'infra',
    defaultBranch: 'trunk',
    lastRun: { number: 276, status: 'cancelled' },
    color: 'pink',
  },
];

export const PROJECT_BY_ID = Object.fromEntries(PROJECTS.map((p) => [p.id, p])) as Record<
  string,
  Project
>;

export const TEAM = {
  name: 'Acme',
  buildMinutes: { used: 1284, included: 2000 },
  user: { name: 'Priya Raman', email: 'priya@acme.dev', login: 'priya' },
};

const AUTHORS = [
  { name: 'Priya Raman', login: 'priya' },
  { name: 'Tomás Herrera', login: 'tomas' },
  { name: 'Mei Lin', login: 'meilin' },
  { name: 'Jonah Weiss', login: 'jonah' },
  { name: 'Ada Okafor', login: 'ada' },
];

const MESSAGES = [
  'Add keyboard navigation to the job list',
  'Fix flaky webhook delivery test',
  'Bump vite to 8.3.6',
  'Show cache hits in run details',
  'Group end-to-end jobs as a matrix',
  'Stream log lines over SSE instead of polling',
  'Refactor run status reducer',
  'Paginate artifacts list',
  'Cache Playwright browsers between runs',
  'Highlight warnings in the log viewer',
  'Add Ctrl+K search for runs',
  'Split unit tests into 4 shards',
  'Fix timezone in run start time tooltip',
  'Move build minutes to the sidebar',
  'Upgrade to Mantine 10',
  'Add copy link to log lines',
  'Retry artifact uploads on 5xx',
  'Remove unused feature flags',
  'Fix dark mode contrast in job cards',
  'Retry webhook deliveries with exponential backoff',
];

const TRIGGERS: Trigger[] = [
  'push',
  'push',
  'push',
  'pull_request',
  'push',
  'schedule',
  'push',
  'manual',
];

function shaFor(seed: string) {
  return hexFrom(createRandom(`${seed}:sha`), 40);
}

/** The last 20 runs of the default branch, oldest first */
export function getHistory(projectId: string): HistoryRun[] {
  const project = PROJECT_BY_ID[projectId];
  const random = createRandom(`${projectId}:history`);
  const latest = project.lastRun.number;
  const runs: HistoryRun[] = [];
  let startedAt = APP_START - 12 * MINUTE;
  for (let i = 0; i < 20; i += 1) {
    const number = latest - i;
    let status: RunStatus = 'passed';
    if (i === 0) {
      status = project.lastRun.status;
    } else if (random.chance(0.14)) {
      status = 'failed';
    } else if (random.chance(0.06)) {
      status = 'cancelled';
    }
    const base = 340_000 + random.around(1, 0.12) * 20_000;
    let durationMs = Math.round(base * random.around(1, 0.08));
    if (status === 'failed') {
      durationMs = Math.round(durationMs * (0.45 + random.next() * 0.4));
    } else if (status === 'cancelled') {
      durationMs = Math.round(durationMs * 0.3);
    }
    runs.push({
      number,
      status,
      durationMs,
      startedAt,
      message:
        projectId === 'relay-web' && i === 0
          ? MESSAGES[MESSAGES.length - 1]
          : MESSAGES[(number * 7) % (MESSAGES.length - 1)],
    });
    startedAt -= Math.round(random.around(3 * HOUR, 0.5));
  }
  if (projectId === 'relay-web') {
    // Run #1842 lasted 5m 51s; keep the history entry close to it, the store keeps it current
    runs[0].durationMs = 351_000;
  }
  return runs.reverse();
}

function cachesFor(projectId: string, number: number) {
  const random = createRandom(`${projectId}#${number}:caches`);
  return [
    { name: 'pnpm store', hit: true, sizeBytes: 432_045_113 },
    { name: 'ESLint cache', hit: random.chance(0.8), sizeBytes: 8_412_330 },
    { name: 'Playwright browsers', hit: true, sizeBytes: 611_204_882 },
    { name: 'Turborepo', hit: number === 1842 ? false : random.chance(0.7), sizeBytes: 96_118_440 },
  ];
}

interface AssembleOptions {
  projectId: string;
  number: number;
  status: RunStatus;
  startedAt: number;
  commit: Commit;
  trigger: Trigger;
  failingJobId?: string;
}

const TEST_JOB_IDS = [
  'unit-1',
  'unit-2',
  'unit-3',
  'unit-4',
  'integration',
  'e2e-chromium',
  'e2e-webkit',
];

function makeJob(
  template: JobTemplate,
  attempts: JobAttempt[],
  idleStatus: Job['idleStatus'] = 'skipped',
  idleReason?: string
): Job {
  return {
    id: template.id,
    name: template.name,
    stageId: template.stageId,
    matrix: template.matrix,
    runner: 'ubuntu-24.04 · 4 vCPU',
    attempts,
    idleStatus,
    idleReason,
    command: template.command,
    caches: template.caches,
  };
}

function assembleRun(options: AssembleOptions, now: number): Run {
  const { projectId, number, status } = options;
  const seed = `${projectId}#${number}`;
  const random = createRandom(seed);
  const is1842 = projectId === 'relay-web' && number === 1842;
  const files = buildTestFiles(createRandom(`${projectId}:files`));
  const testFailure =
    options.failingJobId && TEST_JOB_IDS.includes(options.failingJobId)
      ? options.failingJobId
      : undefined;
  const plan: TestPlan = is1842
    ? planForRun1842()
    : planForGeneratedRun(random, files, testFailure);
  const tests = generateTests(seed, plan, files);
  const caches = cachesFor(projectId, number);
  const context: RunContext = {
    projectId,
    sha: options.commit.sha,
    branch: PROJECT_BY_ID[projectId].defaultBranch,
    message: options.commit.message,
    caches,
    runnerImage: 'ubuntu-24.04',
    machine: '4 vCPU, 16 GB RAM, x64',
  };

  const attempt = (
    template: JobTemplate,
    attemptNumber: number,
    startedAt: number | null,
    durationMs: number,
    outcome: AttemptOutcome,
    live = false
  ) =>
    buildAttempt({
      context,
      template,
      number: attemptNumber,
      startedAt,
      durationMs: Math.round(durationMs),
      outcome,
      tests: tests.filter((t) => t.jobId === template.id),
      plan,
      seed,
      live,
    });

  const jobs: Job[] = [];
  let clock = options.startedAt + 4_000;
  let blocked: { status: 'skipped' | 'cancelled'; reason: string } | null = null;

  STAGES.forEach((stage) => {
    const templates = JOB_TEMPLATES.filter((t) => t.stageId === stage.id);
    let stageEnd = clock;
    let stageFailure: string | null = null;

    templates.forEach((template) => {
      if (blocked) {
        jobs.push(makeJob(template, [], blocked.status, blocked.reason));
        return;
      }
      const duration = template.typicalMs * random.around(1, 0.1);
      const start = clock + random.int(200, 2500);

      if (status === 'running' && stage.id === 'test') {
        jobs.push(makeJob(template, [attempt(template, 1, start, duration, 'passed', true)]));
        return;
      }
      if (status === 'running' && (stage.id === 'build' || stage.id === 'deploy')) {
        jobs.push(
          makeJob(template, [attempt(template, 1, null, duration, 'passed', true)], 'queued')
        );
        return;
      }
      if (status === 'cancelled' && stage.id === 'test') {
        const cancelled = attempt(template, 1, start, duration * 0.55, 'cancelled');
        jobs.push(makeJob(template, [cancelled]));
        stageEnd = Math.max(stageEnd, start + cancelled.durationMs);
        stageFailure = 'cancelled';
        return;
      }

      if (is1842 && template.id === 'unit-3') {
        const first = attempt(template, 1, start, duration * 0.98, 'failed');
        const secondStart = start + first.durationMs + 9_000;
        const second = attempt(template, 2, secondStart, duration * 1.04, 'failed');
        jobs.push(makeJob(template, [first, second]));
        stageEnd = Math.max(stageEnd, secondStart + second.durationMs);
        stageFailure = template.name;
        return;
      }

      const failed = status === 'failed' && options.failingJobId === template.id;
      const result = attempt(template, 1, start, duration, failed ? 'failed' : 'passed');
      jobs.push(makeJob(template, [result]));
      stageEnd = Math.max(stageEnd, start + result.durationMs);
      if (failed) {
        stageFailure = template.name;
      }
    });

    if (stageFailure && !blocked) {
      blocked =
        stageFailure === 'cancelled'
          ? { status: 'cancelled', reason: 'The run was cancelled before this job started.' }
          : { status: 'skipped', reason: `Skipped because ${stageFailure} failed.` };
    }
    clock = stageEnd + random.int(2_000, 4_000);
  });

  // Running runs: whatever has already finished by now is final
  if (status === 'running') {
    jobs.forEach((job) => {
      const last = job.attempts.at(-1);
      if (last?.live && last.startedAt !== null && last.startedAt + last.durationMs <= now) {
        last.live = false;
        last.status = 'passed';
      }
    });
  }

  return {
    projectId,
    number,
    branch: context.branch,
    commit: options.commit,
    trigger: options.trigger,
    startedAt: options.startedAt,
    caches,
    runner: {
      image: 'ubuntu-24.04',
      machine: '4 vCPU · 16 GB RAM · x64',
      region: 'Frankfurt (fra1)',
    },
    runtime: [
      { name: 'Node.js', value: '22.12.0' },
      { name: 'pnpm', value: '9.15.4' },
      { name: 'Playwright', value: '1.58.0' },
    ],
    environment: 'production',
    tests,
    jobs,
  };
}

export function createRun(projectId: string, number: number, now: number): Run {
  const history = getHistory(projectId);
  const entry = history.find((h) => h.number === number) ?? history[history.length - 1];
  const random = createRandom(`${projectId}#${number}:meta`);
  const is1842 = projectId === 'relay-web' && number === 1842;
  const author = is1842 ? AUTHORS[0] : random.pick(AUTHORS);
  const status = entry.status;

  let startedAt = entry.startedAt;
  if (status === 'running') {
    // The test stage started a minute ago
    startedAt = now - 46_000 - 54_000 - 70_000;
  }

  let failingJobId: string | undefined;
  if (status === 'failed' && !is1842) {
    failingJobId = random.pick(['lint', 'unit-1', 'unit-2', 'unit-4', 'integration', 'e2e-webkit']);
  }

  return assembleRun(
    {
      projectId,
      number: entry.number,
      status,
      startedAt,
      commit: {
        sha: shaFor(`${projectId}#${entry.number}`),
        message: entry.message,
        author,
      },
      trigger: is1842 ? 'push' : random.pick(TRIGGERS),
      failingJobId,
    },
    now
  );
}

/** Plans a new attempt for a re-run. Re-runs are fast so the demo finishes in under a minute */
export function planRerunAttempt(run: Run, job: Job, speedup: number): JobAttempt {
  const template = JOB_TEMPLATES.find((t) => t.id === job.id)!;
  const number = job.attempts.length + 1;
  const random = createRandom(`${run.projectId}#${run.number}:${job.id}:${number}:duration`);
  const durationMs = Math.max(4_000, (template.typicalMs / speedup) * random.around(1, 0.1));
  const context: RunContext = {
    projectId: run.projectId,
    sha: run.commit.sha,
    branch: run.branch,
    message: run.commit.message,
    caches: run.caches.map((cache) => ({ ...cache, hit: true })),
    runnerImage: run.runner.image,
    machine: '4 vCPU, 16 GB RAM, x64',
  };
  return buildAttempt({
    context,
    template,
    number,
    startedAt: null,
    durationMs,
    outcome: 'passed',
    tests: run.tests.filter((t) => t.jobId === job.id),
    plan: { failures: [], flaky: [], skippedCount: 0 },
    seed: `${run.projectId}#${run.number}:rerun`,
    live: true,
  });
}

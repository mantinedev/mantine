import { STAGES } from '../data/pipeline';
import type {
  Artifact,
  Job,
  JobAttempt,
  JobStatus,
  Run,
  RunStatus,
  StageId,
  TestCase,
} from '../data/types';

export function jobStatus(job: Job): JobStatus {
  return job.attempts.at(-1)?.status ?? job.idleStatus;
}

export function latestAttempt(job: Job): JobAttempt | undefined {
  return job.attempts.at(-1);
}

export function isActive(status: JobStatus | RunStatus) {
  return status === 'running' || status === 'queued';
}

export function runStatus(run: Run): RunStatus {
  const statuses = run.jobs.map(jobStatus);
  if (statuses.some(isActive)) {
    return 'running';
  }
  if (statuses.includes('failed')) {
    return 'failed';
  }
  if (statuses.includes('cancelled')) {
    return 'cancelled';
  }
  return 'passed';
}

export function stageStatus(run: Run, stageId: StageId): JobStatus {
  const statuses = run.jobs.filter((job) => job.stageId === stageId).map(jobStatus);
  if (statuses.includes('running')) {
    return 'running';
  }
  if (statuses.includes('failed')) {
    return 'failed';
  }
  if (statuses.includes('queued')) {
    return 'queued';
  }
  if (statuses.includes('cancelled')) {
    return 'cancelled';
  }
  if (statuses.every((s) => s === 'skipped')) {
    return 'skipped';
  }
  return 'passed';
}

/** Elapsed duration of an attempt at `now`, live attempts count up */
export function attemptDuration(attempt: JobAttempt | undefined, now: number) {
  if (!attempt) {
    return 0;
  }
  if (!attempt.live) {
    return attempt.durationMs;
  }
  if (attempt.startedAt === null || now < attempt.startedAt) {
    return 0;
  }
  return Math.min(now - attempt.startedAt, attempt.durationMs);
}

/** What a live attempt has produced by `now`: finished steps, the running step and its lines so far */
export function viewAttempt(attempt: JobAttempt, now: number): JobAttempt {
  if (!attempt.live) {
    return attempt;
  }
  const elapsed = attempt.startedAt === null ? -1 : now - attempt.startedAt;
  let stepStart = 0;
  const steps = attempt.steps.map((step) => {
    const start = stepStart;
    stepStart += step.durationMs;
    if (elapsed < 0 || elapsed < start) {
      return { ...step, status: 'queued' as const, durationMs: 0, lines: [] };
    }
    if (elapsed >= start + step.durationMs) {
      return { ...step, status: 'passed' as const };
    }
    return {
      ...step,
      status: 'running' as const,
      durationMs: elapsed - start,
      lines: step.lines.filter((line) => line.offsetMs <= elapsed),
    };
  });
  let status: JobStatus = 'running';
  if (elapsed < 0) {
    status = 'queued';
  }
  return {
    ...attempt,
    status,
    durationMs: Math.max(0, Math.min(elapsed, attempt.durationMs)),
    steps,
  };
}

/** Wall time of the pipeline: the longest latest attempt of every stage, added up */
export function runDuration(run: Run, now: number) {
  return STAGES.reduce((total, stage) => {
    const longest = Math.max(
      0,
      ...run.jobs
        .filter((job) => job.stageId === stage.id)
        .map((job) => attemptDuration(latestAttempt(job), now))
    );
    return total + longest;
  }, 0);
}

export function hasLiveAttempts(run: Run) {
  return run.jobs.some((job) => job.attempts.at(-1)?.live);
}

/** Test results as of the latest attempts: tests of a job that passed on a re-run count as passed */
export function currentTests(run: Run): TestCase[] {
  const statusById = Object.fromEntries(run.jobs.map((job) => [job.id, jobStatus(job)]));
  return run.tests
    .filter((test) => {
      const job = run.jobs.find((j) => j.id === test.jobId);
      return job && job.attempts.some((a) => !a.live || a.status === 'passed');
    })
    .map((test) =>
      test.status === 'failed' && statusById[test.jobId] === 'passed'
        ? { ...test, status: 'passed' as const, error: undefined }
        : test
    );
}

export function failedJobs(run: Run) {
  return run.jobs.filter((job) => ['failed', 'cancelled'].includes(jobStatus(job)));
}

function finishedPassed(job: Job | undefined) {
  const attempt = job?.attempts.findLast((a) => a.status === 'passed' && !a.live);
  return attempt && attempt.startedAt !== null ? attempt.startedAt + attempt.durationMs : null;
}

const DAY = 24 * 60 * 60 * 1000;

export function runArtifacts(run: Run): Artifact[] {
  const artifacts: Artifact[] = [];
  const byId = (id: string) => run.jobs.find((job) => job.id === id);
  const units = ['unit-1', 'unit-2', 'unit-3', 'unit-4']
    .map(byId)
    .filter((job) => finishedPassed(job) !== null);
  const testJobs = [
    'unit-1',
    'unit-2',
    'unit-3',
    'unit-4',
    'integration',
    'e2e-chromium',
    'e2e-webkit',
  ]
    .map(byId)
    .filter((job) => finishedPassed(job) !== null);
  const e2e = ['e2e-chromium', 'e2e-webkit']
    .map(byId)
    .filter((job) => finishedPassed(job) !== null);
  const seedSize = (base: number, salt: number) =>
    Math.round(base * (1 + ((run.number * salt) % 17) / 40));

  if (units.length > 0) {
    artifacts.push({
      id: 'coverage-report',
      name: 'coverage-report',
      description: `HTML coverage report, ${units.length} of 4 unit test shards`,
      sizeBytes: seedSize(3_100_000, 3) * units.length,
      expiresAt: Math.max(...units.map((job) => finishedPassed(job)!)) + 30 * DAY,
      jobId: units[0]!.id,
    });
  }
  if (testJobs.length > 0) {
    artifacts.push({
      id: 'test-results',
      name: 'test-results',
      description: `JUnit XML from ${testJobs.length} test jobs`,
      sizeBytes: seedSize(186_000, 5) * testJobs.length,
      expiresAt: Math.max(...testJobs.map((job) => finishedPassed(job)!)) + 30 * DAY,
      jobId: testJobs[0]!.id,
    });
  }
  if (e2e.length > 0) {
    artifacts.push({
      id: 'playwright-report',
      name: 'playwright-report',
      description: 'Playwright HTML report with traces of retried tests',
      sizeBytes: seedSize(21_400_000, 7) * e2e.length,
      expiresAt: Math.max(...e2e.map((job) => finishedPassed(job)!)) + 30 * DAY,
      jobId: e2e[0]!.id,
    });
  }
  const build = finishedPassed(byId('build'));
  if (build !== null) {
    artifacts.push({
      id: 'build-output',
      name: 'build-output',
      description: 'Production bundle (dist/)',
      sizeBytes: seedSize(4_980_000, 11),
      expiresAt: build + 30 * DAY,
      jobId: 'build',
    });
  }
  return artifacts;
}

/** The line a failed job opens on: the first line marked as the failure, or the first error */
export function failureLine(attempt: JobAttempt): number | null {
  let number = 0;
  let firstError: number | null = null;
  for (const step of attempt.steps) {
    for (const line of step.lines) {
      number += 1;
      if (line.failure) {
        return number;
      }
      if (firstError === null && line.level === 'error') {
        firstError = number;
      }
    }
  }
  return firstError;
}

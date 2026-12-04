import { useSyncExternalStore } from 'react';
import { STAGE_ORDER } from '../data/pipeline';
import { createRun, planRerunAttempt } from '../data/runs';
import type { Job, JobAttempt, Run, RunStatus } from '../data/types';
import { hasLiveAttempts, jobStatus, runStatus, viewAttempt } from './selectors';

/** Time an attempt spends queued before a runner picks it up */
const QUEUE_MS = 2_500;
const TICK_MS = 200;

type RunEvent = { type: 'finished'; run: Run; status: RunStatus };

const runs = new Map<string, Run>();
const listeners = new Set<() => void>();
const eventListeners = new Set<(event: RunEvent) => void>();
let timer: ReturnType<typeof setInterval> | null = null;

export const runKey = (projectId: string, number: number) => `${projectId}#${number}`;

function emit() {
  listeners.forEach((listener) => listener());
}

export function getRun(projectId: string, number: number): Run {
  const key = runKey(projectId, number);
  let run = runs.get(key);
  if (!run) {
    run = createRun(projectId, number, Date.now());
    runs.set(key, run);
    if (hasLiveAttempts(run)) {
      ensureTicking();
    }
  }
  return run;
}

function setRun(run: Run) {
  runs.set(runKey(run.projectId, run.number), run);
  emit();
}

export function useRun(projectId: string, number: number): Run {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => getRun(projectId, number)
  );
}

export function onRunEvent(listener: (event: RunEvent) => void) {
  eventListeners.add(listener);
  return () => {
    eventListeners.delete(listener);
  };
}

function ensureTicking() {
  if (timer === null) {
    timer = setInterval(tick, TICK_MS);
  }
}

function earlierStagesPassed(run: Run, job: Job) {
  return run.jobs
    .filter((other) => STAGE_ORDER[other.stageId] < STAGE_ORDER[job.stageId])
    .every((other) => jobStatus(other) === 'passed' || jobStatus(other) === 'skipped');
}

function advance(run: Run, now: number): Run {
  let changed = false;
  const jobs = run.jobs.map((job) => {
    const last = job.attempts.at(-1);
    if (!last?.live) {
      return job;
    }
    let next: JobAttempt = last;
    if (last.startedAt === null) {
      if (earlierStagesPassed(run, job)) {
        next = { ...last, startedAt: now + QUEUE_MS, status: 'queued' };
      }
    } else if (now >= last.startedAt + last.durationMs) {
      next = { ...last, live: false, status: 'passed' };
    } else if (now >= last.startedAt && last.status !== 'running') {
      next = { ...last, status: 'running' };
    }
    if (next === last) {
      return job;
    }
    changed = true;
    return { ...job, attempts: [...job.attempts.slice(0, -1), next] };
  });
  return changed ? { ...run, jobs } : run;
}

function tick() {
  const now = Date.now();
  let anyLive = false;
  let changed = false;
  runs.forEach((run) => {
    if (!hasLiveAttempts(run)) {
      return;
    }
    const before = runStatus(run);
    const next = advance(run, now);
    if (next !== run) {
      runs.set(runKey(run.projectId, run.number), next);
      changed = true;
      const after = runStatus(next);
      if (before === 'running' && after !== 'running') {
        eventListeners.forEach((listener) =>
          listener({ type: 'finished', run: next, status: after })
        );
      }
    }
    if (hasLiveAttempts(next)) {
      anyLive = true;
    }
  });
  if (changed) {
    emit();
  }
  if (!anyLive && timer !== null) {
    clearInterval(timer);
    timer = null;
  }
}

function rerun(run: Run, shouldRerun: (job: Job) => boolean, speedup: number) {
  const now = Date.now();
  const selected = new Set(run.jobs.filter(shouldRerun).map((job) => job.id));
  if (selected.size === 0) {
    return;
  }
  const firstStage = Math.min(
    ...run.jobs.filter((job) => selected.has(job.id)).map((job) => STAGE_ORDER[job.stageId])
  );
  const jobs = run.jobs.map((job) => {
    // Jobs after the re-run jobs that did not pass run again too
    const downstream = STAGE_ORDER[job.stageId] > firstStage && jobStatus(job) !== 'passed';
    if (!selected.has(job.id) && !downstream) {
      return job;
    }
    return { ...job, attempts: [...job.attempts, planRerunAttempt(run, job, speedup)] };
  });
  const next = advance({ ...run, jobs }, now);
  setRun(next);
  ensureTicking();
}

export function rerunFailedJobs(run: Run) {
  rerun(run, (job) => ['failed', 'cancelled'].includes(jobStatus(job)), 9);
}

export function rerunAllJobs(run: Run) {
  rerun(run, () => true, 12);
}

export function cancelRun(run: Run) {
  const now = Date.now();
  const jobs = run.jobs.map((job): Job => {
    const last = job.attempts.at(-1);
    if (!last?.live) {
      return job;
    }
    if (last.startedAt === null || now < last.startedAt) {
      const cancelled: JobAttempt = {
        ...last,
        live: false,
        status: 'cancelled',
        startedAt: last.startedAt ?? now,
        durationMs: 0,
        steps: last.steps.map((step) => ({ ...step, status: 'skipped', durationMs: 0, lines: [] })),
      };
      return { ...job, attempts: [...job.attempts.slice(0, -1), cancelled] };
    }
    const view = viewAttempt(last, now);
    const steps = view.steps.map((step) => {
      if (step.status === 'running') {
        const elapsed = now - last.startedAt!;
        return {
          ...step,
          status: 'cancelled' as const,
          lines: [
            ...step.lines,
            {
              text: 'Error: The operation was canceled.',
              level: 'error' as const,
              offsetMs: elapsed,
            },
          ],
        };
      }
      if (step.status === 'queued') {
        return { ...step, status: 'skipped' as const };
      }
      return step;
    });
    const cancelled: JobAttempt = { ...view, live: false, status: 'cancelled', steps };
    return { ...job, attempts: [...job.attempts.slice(0, -1), cancelled] };
  });
  const next = { ...run, jobs };
  setRun(next);
  eventListeners.forEach((listener) =>
    listener({ type: 'finished', run: next, status: 'cancelled' })
  );
}

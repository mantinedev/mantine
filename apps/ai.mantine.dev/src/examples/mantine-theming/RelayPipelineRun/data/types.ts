export type JobStatus = 'passed' | 'failed' | 'running' | 'queued' | 'skipped' | 'cancelled';

export type RunStatus = 'passed' | 'failed' | 'running' | 'queued' | 'cancelled';

export type Trigger = 'push' | 'pull_request' | 'schedule' | 'manual';

export type LogLevel = 'info' | 'command' | 'muted' | 'success' | 'warning' | 'error';

export interface LogLine {
  text: string;
  level: LogLevel;
  /** The line that explains why the job failed */
  failure?: boolean;
  /** Milliseconds since the start of the attempt */
  offsetMs: number;
}

export type StepName = 'Set up job' | 'Checkout' | 'Restore cache' | 'Run' | 'Upload artifacts';

export interface LogStep {
  name: StepName;
  /** Command shown next to the Run step */
  detail?: string;
  status: JobStatus;
  durationMs: number;
  lines: LogLine[];
}

export interface JobAttempt {
  number: number;
  status: JobStatus;
  /** Epoch milliseconds, null while the attempt waits for earlier stages */
  startedAt: number | null;
  /** Live attempts reveal their planned log lines as time passes */
  live?: boolean;
  durationMs: number;
  steps: LogStep[];
}

export interface Job {
  id: string;
  name: string;
  stageId: StageId;
  /** Jobs with the same matrix id are shown as one matrix job */
  matrix?: { id: string; name: string; value: string };
  runner: string;
  attempts: JobAttempt[];
  /** Status shown while the job has no attempts */
  idleStatus: 'skipped' | 'cancelled' | 'queued';
  /** Why a job without attempts did not run */
  idleReason?: string;
  /** Command of the Run step */
  command: string;
  /** Caches the job restores */
  caches: string[];
}

export type StageId = 'install' | 'lint' | 'test' | 'build' | 'deploy';

export interface Stage {
  id: StageId;
  name: string;
}

export interface Commit {
  sha: string;
  message: string;
  author: { name: string; login: string };
}

export interface Run {
  projectId: string;
  number: number;
  branch: string;
  commit: Commit;
  trigger: Trigger;
  startedAt: number;
  caches: { name: string; hit: boolean; sizeBytes: number }[];
  runner: { image: string; machine: string; region: string };
  runtime: { name: string; value: string }[];
  tests: TestCase[];
  jobs: Job[];
  environment: string;
}

export interface Project {
  id: string;
  name: string;
  defaultBranch: string;
  lastRun: { number: number; status: RunStatus };
  color: string;
}

export type TestStatus = 'passed' | 'failed' | 'flaky' | 'skipped';

export interface TestCase {
  id: string;
  name: string;
  suite: string;
  file: string;
  jobId: string;
  status: TestStatus;
  durationMs: number;
  error?: { message: string; stack: string; line: number; diff?: string[] };
}

export interface Artifact {
  id: string;
  name: string;
  description: string;
  sizeBytes: number;
  expiresAt: number;
  jobId: string;
}

export interface HistoryRun {
  number: number;
  status: RunStatus;
  durationMs: number;
  startedAt: number;
  message: string;
}

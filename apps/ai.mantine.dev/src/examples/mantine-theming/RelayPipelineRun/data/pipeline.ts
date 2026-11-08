import type { Stage, StageId } from './types';

export const STAGES: Stage[] = [
  { id: 'install', name: 'Install' },
  { id: 'lint', name: 'Lint' },
  { id: 'test', name: 'Test' },
  { id: 'build', name: 'Build' },
  { id: 'deploy', name: 'Deploy' },
];

export type JobKind =
  | 'install'
  | 'lint'
  | 'typecheck'
  | 'unit'
  | 'integration'
  | 'e2e'
  | 'build'
  | 'deploy';

export interface JobTemplate {
  id: string;
  name: string;
  stageId: StageId;
  kind: JobKind;
  command: string;
  /** Typical duration in milliseconds */
  typicalMs: number;
  caches: string[];
  matrix?: { id: string; name: string; value: string };
  shard?: number;
  browser?: 'chromium' | 'webkit';
}

export const JOB_TEMPLATES: JobTemplate[] = [
  {
    id: 'install',
    name: 'Install dependencies',
    stageId: 'install',
    kind: 'install',
    command: 'pnpm install --frozen-lockfile',
    typicalMs: 46_000,
    caches: ['pnpm store'],
  },
  {
    id: 'lint',
    name: 'ESLint',
    stageId: 'lint',
    kind: 'lint',
    command: 'pnpm lint',
    typicalMs: 38_000,
    caches: ['pnpm store', 'ESLint cache'],
  },
  {
    id: 'typecheck',
    name: 'Typecheck',
    stageId: 'lint',
    kind: 'typecheck',
    command: 'pnpm typecheck',
    typicalMs: 54_000,
    caches: ['pnpm store'],
  },
  ...[1, 2, 3, 4].map((shard): JobTemplate => ({
    id: `unit-${shard}`,
    name: `Unit tests (${shard}/4)`,
    stageId: 'test',
    kind: 'unit',
    command: `pnpm vitest run --shard=${shard}/4 --reporter=verbose --coverage`,
    typicalMs: 96_000 + shard * 7_000,
    caches: ['pnpm store'],
    matrix: { id: 'unit', name: 'Unit tests', value: `Shard ${shard}/4` },
    shard,
  })),
  {
    id: 'integration',
    name: 'Integration tests',
    stageId: 'test',
    kind: 'integration',
    command: 'pnpm vitest run --config vitest.integration.ts --reporter=verbose',
    typicalMs: 162_000,
    caches: ['pnpm store'],
  },
  ...(['chromium', 'webkit'] as const).map((browser): JobTemplate => ({
    id: `e2e-${browser}`,
    name: `End-to-end tests (${browser === 'chromium' ? 'Chromium' : 'WebKit'})`,
    stageId: 'test',
    kind: 'e2e',
    command: `pnpm playwright test --project=${browser}`,
    typicalMs: browser === 'chromium' ? 208_000 : 236_000,
    caches: ['pnpm store', 'Playwright browsers'],
    matrix: {
      id: 'e2e',
      name: 'End-to-end tests',
      value: browser === 'chromium' ? 'Chromium' : 'WebKit',
    },
    browser,
  })),
  {
    id: 'build',
    name: 'Build',
    stageId: 'build',
    kind: 'build',
    command: 'pnpm build',
    typicalMs: 112_000,
    caches: ['pnpm store', 'Turborepo'],
  },
  {
    id: 'deploy',
    name: 'Deploy to production',
    stageId: 'deploy',
    kind: 'deploy',
    command: 'relay deploy --env production ./dist',
    typicalMs: 44_000,
    caches: [],
  },
];

export const TEMPLATE_BY_ID = Object.fromEntries(JOB_TEMPLATES.map((t) => [t.id, t])) as Record<
  string,
  JobTemplate
>;

export const STAGE_ORDER: Record<StageId, number> = {
  install: 0,
  lint: 1,
  test: 2,
  build: 3,
  deploy: 4,
};

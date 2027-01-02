import { useSyncExternalStore } from 'react';
import { PROJECT_BY_ID } from '../data/runs';

export type Page = 'run' | 'runs' | 'pipelines' | 'artifacts' | 'environments' | 'settings';
export type RunTab = 'pipeline' | 'tests' | 'artifacts';

export interface Route {
  projectId: string;
  page: Page;
  runNumber: number;
  tab: RunTab;
  jobId: string | null;
  attempt: number | null;
  line: number | null;
}

const PAGES: Page[] = ['run', 'runs', 'pipelines', 'artifacts', 'environments', 'settings'];
const TABS: RunTab[] = ['pipeline', 'tests', 'artifacts'];

function parse(): Route {
  const params = new URLSearchParams(window.location.search);
  const projectId = PROJECT_BY_ID[params.get('project') ?? '']
    ? params.get('project')!
    : 'relay-web';
  const project = PROJECT_BY_ID[projectId];
  const page = (PAGES as string[]).includes(params.get('page') ?? '')
    ? (params.get('page') as Page)
    : 'run';
  const tab = (TABS as string[]).includes(params.get('tab') ?? '')
    ? (params.get('tab') as RunTab)
    : 'pipeline';
  const runNumber = Number(params.get('run'));
  const validRun =
    Number.isInteger(runNumber) &&
    runNumber <= project.lastRun.number &&
    runNumber > project.lastRun.number - 20;
  const attempt = Number(params.get('attempt'));
  const lineMatch = /^#L(\d+)$/.exec(window.location.hash);
  return {
    projectId,
    page,
    runNumber: validRun ? runNumber : project.lastRun.number,
    tab,
    jobId: params.get('job'),
    attempt: Number.isInteger(attempt) && attempt > 0 ? attempt : null,
    line: lineMatch ? Number(lineMatch[1]) : null,
  };
}

export function routeToUrl(route: Route) {
  const params = new URLSearchParams();
  params.set('project', route.projectId);
  if (route.page !== 'run') {
    params.set('page', route.page);
    return `?${params.toString()}`;
  }
  params.set('run', String(route.runNumber));
  if (route.tab !== 'pipeline') {
    params.set('tab', route.tab);
  }
  if (route.jobId) {
    params.set('job', route.jobId);
  }
  if (route.attempt) {
    params.set('attempt', String(route.attempt));
  }
  return `?${params.toString()}${route.line ? `#L${route.line}` : ''}`;
}

export function absoluteUrl(route: Route) {
  return `${window.location.origin}${window.location.pathname}${routeToUrl(route)}`;
}

let current = parse();
const listeners = new Set<() => void>();

window.addEventListener('popstate', () => {
  current = parse();
  listeners.forEach((listener) => listener());
});

export function useRoute() {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => current
  );
}

export function navigate(next: Partial<Route>, options: { replace?: boolean } = {}) {
  current = { ...current, ...next };
  const url = routeToUrl(current);
  if (options.replace) {
    window.history.replaceState(null, '', url);
  } else {
    window.history.pushState(null, '', url);
  }
  listeners.forEach((listener) => listener());
}

/** Opens a run: the latest run of a project unless a number is given */
export function openRun(projectId: string, runNumber?: number) {
  navigate({
    projectId,
    page: 'run',
    runNumber: runNumber ?? PROJECT_BY_ID[projectId].lastRun.number,
    tab: 'pipeline',
    jobId: null,
    attempt: null,
    line: null,
  });
}

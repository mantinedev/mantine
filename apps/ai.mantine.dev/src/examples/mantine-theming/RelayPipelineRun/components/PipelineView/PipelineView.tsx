import type { Job, Run } from '../../data/types';
import { useNow } from '../../lib/useNow';
import { navigate, useRoute } from '../../state/route';
import { hasLiveAttempts, jobStatus } from '../../state/selectors';
import { LogViewer } from '../LogViewer/LogViewer';
import { RunDetails } from '../RunDetails/RunDetails';
import { RunHistoryChart } from '../RunHistoryChart/RunHistoryChart';
import { StageColumns } from '../StageColumns/StageColumns';
import classes from './PipelineView.module.css';

/** The job a run opens on: the failed one, then a running one, then the last job that ran */
export function defaultJob(run: Run): Job {
  return (
    run.jobs.find((job) => jobStatus(job) === 'failed') ??
    run.jobs.find((job) => jobStatus(job) === 'running') ??
    run.jobs.findLast((job) => job.attempts.length > 0) ??
    run.jobs[0]
  );
}

export function PipelineView({ run }: { run: Run }) {
  const route = useRoute();
  const live = hasLiveAttempts(run);
  const now = useNow(live ? 250 : 60_000);
  const job = run.jobs.find((item) => item.id === route.jobId) ?? defaultJob(run);

  return (
    <div className={classes.root}>
      <div className={classes.layout}>
        <section className={classes.stages} aria-label="Pipeline">
          <StageColumns
            run={run}
            now={now}
            selectedJobId={job.id}
            onSelectJob={(jobId) =>
              navigate({ jobId, attempt: null, line: null }, { replace: true })
            }
          />
        </section>

        <section className={classes.log} aria-label={`Log of ${job.name}`}>
          <LogViewer
            key={`${run.projectId}-${run.number}-${job.id}`}
            run={run}
            job={job}
            now={now}
          />
        </section>

        <aside className={classes.side} aria-label="Run details">
          <RunDetails run={run} />
          <RunHistoryChart run={run} now={now} />
        </aside>
      </div>
    </div>
  );
}

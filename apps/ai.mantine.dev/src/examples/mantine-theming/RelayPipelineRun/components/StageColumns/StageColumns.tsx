import { IconRepeat } from '@tabler/icons-react';
import { ScrollArea, Text, UnstyledButton } from '@mantine/core';
import { STAGES } from '../../data/pipeline';
import type { Job, Run } from '../../data/types';
import { formatDuration } from '../../lib/format';
import { attemptDuration, jobStatus, latestAttempt, stageStatus } from '../../state/selectors';
import { STATUS_META, StatusIcon } from '../StatusIcon/StatusIcon';
import classes from './StageColumns.module.css';

interface StageColumnsProps {
  run: Run;
  now: number;
  selectedJobId: string | null;
  onSelectJob: (jobId: string) => void;
}

function jobDetail(job: Job, now: number) {
  const status = jobStatus(job);
  const attempt = latestAttempt(job);
  if (!attempt) {
    return STATUS_META[status].label;
  }
  if (status === 'queued') {
    return 'Queued';
  }
  return formatDuration(attemptDuration(attempt, now));
}

function AttemptMark({ job }: { job: Job }) {
  if (job.attempts.length < 2) {
    return null;
  }
  return (
    <span
      className={classes.attempt}
      aria-label={`Attempt ${job.attempts.length}`}
      title={`Attempt ${job.attempts.length}`}
    >
      <IconRepeat size={12} aria-hidden />
      {job.attempts.length}
    </span>
  );
}

function JobCard({
  job,
  now,
  selected,
  onSelect,
}: {
  job: Job;
  now: number;
  selected: boolean;
  onSelect: () => void;
}) {
  const status = jobStatus(job);
  return (
    <UnstyledButton
      className={classes.card}
      data-selected={selected || undefined}
      aria-pressed={selected}
      aria-label={`${job.name}, ${STATUS_META[status].label}`}
      onClick={onSelect}
    >
      <span className={classes.cardInner}>
        <span className={classes.cardIcon}>
          <StatusIcon status={status} size="sm" />
        </span>
        <Text component="span" size="sm" className={classes.cardTitle} truncate>
          {job.name}
        </Text>
        <span className={classes.cardMeta}>
          <AttemptMark job={job} />
          <span className={classes.duration}>{jobDetail(job, now)}</span>
        </span>
      </span>
    </UnstyledButton>
  );
}

function MatrixCard({
  jobs,
  now,
  selectedJobId,
  onSelect,
}: {
  jobs: Job[];
  now: number;
  selectedJobId: string | null;
  onSelect: (id: string) => void;
}) {
  const matrix = jobs[0].matrix!;
  const statuses = jobs.map(jobStatus);
  const passed = statuses.filter((s) => s === 'passed').length;
  return (
    <div
      className={classes.matrix}
      role="group"
      aria-label={`${matrix.name}, matrix of ${jobs.length} jobs`}
    >
      <div className={classes.matrixHeader}>
        <Text size="sm" className={classes.matrixName}>
          {matrix.name}
        </Text>
        <Text size="xs" className={classes.matrixCount}>
          {passed}/{jobs.length} passed
        </Text>
      </div>
      {jobs.map((job) => {
        const status = jobStatus(job);
        const selected = job.id === selectedJobId;
        return (
          <UnstyledButton
            key={job.id}
            className={classes.matrixRow}
            data-selected={selected || undefined}
            aria-pressed={selected}
            aria-label={`${job.name}, ${STATUS_META[status].label}`}
            onClick={() => onSelect(job.id)}
          >
            <span className={classes.matrixInner}>
              <span className={classes.cardIcon}>
                <StatusIcon status={status} size="xs" />
              </span>
              <Text component="span" size="sm" className={classes.matrixValue} truncate>
                {job.matrix!.value}
              </Text>
              <span className={classes.cardMeta}>
                <AttemptMark job={job} />
                <span className={classes.duration}>{jobDetail(job, now)}</span>
              </span>
            </span>
          </UnstyledButton>
        );
      })}
    </div>
  );
}

export function StageColumns({ run, now, selectedJobId, onSelectJob }: StageColumnsProps) {
  return (
    <div className={classes.wrapper}>
      <ScrollArea type="auto" offsetScrollbars="x" scrollbars="x">
        <ol className={classes.columns} aria-label="Pipeline stages">
          {STAGES.map((stage) => {
            const jobs = run.jobs.filter((job) => job.stageId === stage.id);
            const status = stageStatus(run, stage.id);
            const items: (Job | Job[])[] = [];
            jobs.forEach((job) => {
              if (!job.matrix) {
                items.push(job);
                return;
              }
              const group = items.find(
                (item): item is Job[] =>
                  Array.isArray(item) && item[0].matrix?.id === job.matrix!.id
              );
              if (group) {
                group.push(job);
              } else {
                items.push([job]);
              }
            });
            return (
              <li key={stage.id} className={classes.stage}>
                <div className={classes.stageHeader}>
                  <StatusIcon status={status} size="xs" />
                  <Text size="sm" className={classes.stageName}>
                    {stage.name}
                  </Text>
                  <Text size="xs" className={classes.stageCount}>
                    {jobs.length} {jobs.length === 1 ? 'job' : 'jobs'}
                  </Text>
                </div>
                <div className={classes.jobs}>
                  {items.map((item) =>
                    Array.isArray(item) ? (
                      <MatrixCard
                        key={item[0].matrix!.id}
                        jobs={item}
                        now={now}
                        selectedJobId={selectedJobId}
                        onSelect={onSelectJob}
                      />
                    ) : (
                      <JobCard
                        key={item.id}
                        job={item}
                        now={now}
                        selected={item.id === selectedJobId}
                        onSelect={() => onSelectJob(item.id)}
                      />
                    )
                  )}
                </div>
              </li>
            );
          })}
        </ol>
      </ScrollArea>
    </div>
  );
}

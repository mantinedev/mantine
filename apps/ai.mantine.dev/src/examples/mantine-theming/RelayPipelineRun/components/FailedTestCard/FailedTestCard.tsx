import { IconTerminal2 } from '@tabler/icons-react';
import { Button, Code, Surface, Text } from '@mantine/core';
import type { Run, TestCase } from '../../data/types';
import { formatTestDuration } from '../../lib/format';
import { navigate } from '../../state/route';
import { StatusIcon } from '../StatusIcon/StatusIcon';
import classes from './FailedTestCard.module.css';

/** Line of the failure in the latest attempt of the job: the `FAIL` header of the test */
function findLogLine(run: Run, test: TestCase) {
  const job = run.jobs.find((item) => item.id === test.jobId);
  const attempt = job?.attempts.at(-1);
  if (!job || !attempt) {
    return null;
  }
  let number = 0;
  for (const step of attempt.steps) {
    for (const line of step.lines) {
      number += 1;
      if (line.level === 'error' && line.text.includes(' FAIL ') && line.text.includes(test.name)) {
        return { jobId: job.id, attempt: attempt.number, line: number };
      }
    }
  }
  return { jobId: job.id, attempt: attempt.number, line: null };
}

export function FailedTestCard({ run, test }: { run: Run; test: TestCase }) {
  const job = run.jobs.find((item) => item.id === test.jobId);
  const target = findLogLine(run, test);
  const file = test.file.replace(/ \[.*\]$/, '');

  return (
    <Surface withBorder p="md" className={classes.root}>
      <div className={classes.header}>
        <StatusIcon status="failed" size="sm" />
        <div className={classes.texts}>
          <Text size="sm" className={classes.name}>
            {test.suite} › {test.name}
          </Text>
          <Text size="xs" className={classes.meta}>
            <span className={classes.file}>
              {file}:{test.error?.line}
            </span>
            {' · '}
            <span className={classes.nowrap}>{job?.name}</span>
            {' · '}
            <span className={classes.nowrap}>{formatTestDuration(test.durationMs)}</span>
          </Text>
        </div>
        {target && (
          <Button
            variant="default"
            size="xs"
            className={classes.action}
            leftSection={<IconTerminal2 size={14} />}
            onClick={() =>
              navigate({
                tab: 'pipeline',
                jobId: target.jobId,
                attempt: target.attempt,
                line: target.line,
              })
            }
          >
            Open in log
          </Button>
        )}
      </div>

      {test.error && (
        <>
          <Text size="sm" className={classes.message}>
            {test.error.message}
          </Text>
          <Code block className={classes.code}>
            {[
              ...(test.error.diff ?? []),
              ...(test.error.diff ? [''] : []),
              ...test.error.stack.split('\n'),
            ].join('\n')}
          </Code>
        </>
      )}
    </Surface>
  );
}

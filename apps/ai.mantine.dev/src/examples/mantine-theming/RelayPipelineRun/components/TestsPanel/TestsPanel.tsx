import { SimpleGrid, Stat, Surface, Text, Title } from '@mantine/core';
import type { Run, TestCase } from '../../data/types';
import { formatDuration } from '../../lib/format';
import { FailedTestCard } from '../FailedTestCard/FailedTestCard';
import { TestsGrid } from '../TestsGrid/TestsGrid';
import classes from './TestsPanel.module.css';

export function TestsPanel({ run, tests }: { run: Run; tests: TestCase[] }) {
  const count = (status: TestCase['status']) =>
    tests.filter((test) => test.status === status).length;
  const failed = tests.filter((test) => test.status === 'failed');
  const totalMs = tests.reduce((sum, test) => sum + test.durationMs, 0);
  const files = new Set(tests.map((test) => test.file)).size;

  const totals = [
    { label: 'Passed', value: count('passed'), color: undefined },
    {
      label: 'Failed',
      value: failed.length,
      color: failed.length > 0 ? 'var(--mantine-color-red-text)' : undefined,
    },
    { label: 'Flaky', value: count('flaky'), color: undefined, hint: 'Passed on retry' },
    { label: 'Skipped', value: count('skipped'), color: undefined },
    {
      label: 'Duration',
      value: formatDuration(totalMs),
      color: undefined,
      hint: `${tests.length} tests in ${files} files`,
    },
  ];

  if (tests.length === 0) {
    return <Text size="sm">No test results yet. They appear when the test jobs finish.</Text>;
  }

  return (
    <div className={classes.root}>
      <SimpleGrid cols={{ base: 2, xs: 3, md: 5 }} spacing="sm">
        {totals.map((total) => (
          <Surface key={total.label} withBorder p="sm">
            <Stat label={total.label} value={total.value} color={total.color} size="sm" />
            {total.hint && <Text size="xs">{total.hint}</Text>}
          </Surface>
        ))}
      </SimpleGrid>

      <section className={classes.section} aria-labelledby="failed-tests">
        <Title order={3} id="failed-tests">
          Failed tests
        </Title>
        {failed.length === 0 ? (
          <Text size="sm" mt="xs">
            No failed tests.
          </Text>
        ) : (
          <div className={classes.failed}>
            {failed.map((test) => (
              <FailedTestCard key={test.id} run={run} test={test} />
            ))}
          </div>
        )}
      </section>

      <section className={classes.section} aria-labelledby="all-tests">
        <Title order={3} id="all-tests">
          All tests
        </Title>
        <div className={classes.grid}>
          <TestsGrid run={run} tests={tests} />
        </div>
      </section>
    </div>
  );
}

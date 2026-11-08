import { IconCircleCheck, IconCircleDashed } from '@tabler/icons-react';
import { Anchor, DataList, Surface, Text, Title } from '@mantine/core';
import type { Run } from '../../data/types';
import { formatBytes } from '../../lib/format';
import classes from './RunDetails.module.css';

export function RunDetails({ run }: { run: Run }) {
  const used = run.caches.filter((cache) =>
    run.jobs.some((job) => job.caches.includes(cache.name))
  );
  const hits = used.filter((cache) => cache.hit).length;

  return (
    <Surface withBorder p="md" className={classes.root}>
      <Title order={3}>Run details</Title>
      <DataList mt="sm" labelWidth={96} withDivider>
        <DataList.Item>
          <DataList.ItemLabel>Runner</DataList.ItemLabel>
          <DataList.ItemValue>
            <Text size="sm" className={classes.value}>
              {run.runner.image}
            </Text>
            <Text size="xs">{run.runner.machine}</Text>
            <Text size="xs">{run.runner.region}</Text>
          </DataList.ItemValue>
        </DataList.Item>
        <DataList.Item>
          <DataList.ItemLabel>Cache hits</DataList.ItemLabel>
          <DataList.ItemValue>
            <Text size="sm" className={classes.value}>
              {hits} of {used.length} restored
            </Text>
            <ul className={classes.caches}>
              {used.map((cache) => (
                <li key={cache.name} className={classes.cache}>
                  {cache.hit ? (
                    <IconCircleCheck
                      size={14}
                      color="var(--mantine-color-green-text)"
                      aria-label="Hit"
                    />
                  ) : (
                    <IconCircleDashed size={14} aria-label="Miss" />
                  )}
                  <span className={classes.cacheName}>{cache.name}</span>
                  <span className={classes.cacheSize}>
                    {cache.hit ? formatBytes(cache.sizeBytes) : 'miss'}
                  </span>
                </li>
              ))}
            </ul>
          </DataList.ItemValue>
        </DataList.Item>
        <DataList.Item>
          <DataList.ItemLabel>Environment</DataList.ItemLabel>
          <DataList.ItemValue>
            <Text size="sm" className={classes.value}>
              {run.environment}
            </Text>
            <Anchor href="https://app.relay.dev" target="_blank" rel="noreferrer" size="xs">
              app.relay.dev
            </Anchor>
          </DataList.ItemValue>
        </DataList.Item>
        <DataList.Item>
          <DataList.ItemLabel>Runtime</DataList.ItemLabel>
          <DataList.ItemValue>
            {run.runtime.map((item) => (
              <Text size="xs" key={item.name}>
                {item.name} {item.value}
              </Text>
            ))}
          </DataList.ItemValue>
        </DataList.Item>
      </DataList>
    </Surface>
  );
}

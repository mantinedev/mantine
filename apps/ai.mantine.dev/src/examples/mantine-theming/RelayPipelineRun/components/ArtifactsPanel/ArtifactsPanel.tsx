import {
  IconBox,
  IconChartPie,
  IconDownload,
  IconFileCode,
  IconPlayerPlay,
} from '@tabler/icons-react';
import { Button, Surface, Text, ThemeIcon, Tooltip } from '@mantine/core';
import type { Artifact, Run } from '../../data/types';
import { formatBytes, formatExactTime, formatRelative } from '../../lib/format';
import { useNow } from '../../lib/useNow';
import { downloadText } from '../RunHeader/download-logs';
import classes from './ArtifactsPanel.module.css';

const KINDS: Record<string, { icon: typeof IconBox; color: string }> = {
  'coverage-report': { icon: IconChartPie, color: 'teal' },
  'test-results': { icon: IconFileCode, color: 'blue' },
  'playwright-report': { icon: IconPlayerPlay, color: 'grape' },
  'build-output': { icon: IconBox, color: 'orange' },
};

export function ArtifactsPanel({ run, artifacts }: { run: Run; artifacts: Artifact[] }) {
  const now = useNow(60_000);
  const hasBuild = artifacts.some((artifact) => artifact.id === 'build-output');

  const download = (artifact: Artifact) => {
    downloadText(
      `${artifact.name}-run-${run.number}.txt`,
      `${artifact.name} of ${run.projectId} run #${run.number}\n${artifact.description}\n${formatBytes(artifact.sizeBytes)}\n\nThis is demo data: the artifact contents are not stored.\n`
    );
  };

  return (
    <div className={classes.root}>
      {artifacts.length === 0 ? (
        <Text size="sm">No artifacts yet. Jobs upload them when they pass.</Text>
      ) : (
        <ul className={classes.list} aria-label="Artifacts">
          {artifacts.map((artifact) => {
            const kind = KINDS[artifact.id] ?? KINDS['build-output'];
            return (
              <li key={artifact.id}>
                <Surface withBorder p="sm" className={classes.row}>
                  <ThemeIcon variant="default" size="lg" aria-hidden>
                    <kind.icon size={18} color={`var(--mantine-color-${kind.color}-text)`} />
                  </ThemeIcon>
                  <div className={classes.texts}>
                    <Text size="sm" className={classes.name}>
                      {artifact.name}
                    </Text>
                    <Text size="xs" className={classes.description}>
                      {artifact.description}
                    </Text>
                  </div>
                  <div className={classes.facts}>
                    <Text size="sm" className={classes.size}>
                      {formatBytes(artifact.sizeBytes)}
                    </Text>
                    <Tooltip
                      label={formatExactTime(artifact.expiresAt)}
                      withArrow
                      events={{ hover: true, focus: true, touch: true }}
                    >
                      <Text size="xs" className={classes.expiry} tabIndex={0}>
                        Expires {formatRelative(artifact.expiresAt, now)}
                      </Text>
                    </Tooltip>
                  </div>
                  <Button
                    variant="default"
                    leftSection={<IconDownload />}
                    className={classes.download}
                    onClick={() => download(artifact)}
                    aria-label={`Download ${artifact.name}`}
                  >
                    Download
                  </Button>
                </Surface>
              </li>
            );
          })}
        </ul>
      )}
      {!hasBuild && (
        <Text size="xs" mt="sm">
          The build output is uploaded when the Build job passes.
        </Text>
      )}
    </div>
  );
}

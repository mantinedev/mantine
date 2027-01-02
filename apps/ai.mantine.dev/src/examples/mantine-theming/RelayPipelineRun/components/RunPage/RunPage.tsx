import { IconFileZip, IconListCheck, IconTimeline } from '@tabler/icons-react';
import { Badge, Tabs } from '@mantine/core';
import { navigate, useRoute, type RunTab } from '../../state/route';
import { useRun } from '../../state/runStore';
import { currentTests, runArtifacts } from '../../state/selectors';
import { ArtifactsPanel } from '../ArtifactsPanel/ArtifactsPanel';
import { PipelineView } from '../PipelineView/PipelineView';
import { RunHeader } from '../RunHeader/RunHeader';
import { TestsPanel } from '../TestsPanel/TestsPanel';
import classes from './RunPage.module.css';

export function RunPage() {
  const route = useRoute();
  const run = useRun(route.projectId, route.runNumber);
  const tests = currentTests(run);
  const failedTests = tests.filter((test) => test.status === 'failed').length;
  const artifacts = runArtifacts(run);

  return (
    <div className={classes.root}>
      <RunHeader run={run} />

      <Tabs
        value={route.tab}
        onChange={(tab) =>
          navigate({ tab: (tab as RunTab) ?? 'pipeline', line: null }, { replace: true })
        }
        keepMounted={false}
        mt="lg"
      >
        <Tabs.List className={classes.tabs}>
          <Tabs.Tab value="pipeline" leftSection={<IconTimeline size={16} />}>
            Pipeline
          </Tabs.Tab>
          <Tabs.Tab
            value="tests"
            leftSection={<IconListCheck size={16} />}
            rightSection={
              failedTests > 0 ? (
                <Badge size="sm" color="red" circle aria-label={`${failedTests} failed tests`}>
                  {failedTests}
                </Badge>
              ) : undefined
            }
          >
            Tests
          </Tabs.Tab>
          <Tabs.Tab
            value="artifacts"
            leftSection={<IconFileZip size={16} />}
            rightSection={
              <Badge
                size="sm"
                variant="default"
                circle
                aria-label={`${artifacts.length} artifacts`}
              >
                {artifacts.length}
              </Badge>
            }
          >
            Artifacts
          </Tabs.Tab>
        </Tabs.List>

        <Tabs.Panel value="pipeline" pt="md">
          <PipelineView run={run} />
        </Tabs.Panel>
        <Tabs.Panel value="tests" pt="md">
          <TestsPanel run={run} tests={tests} />
        </Tabs.Panel>
        <Tabs.Panel value="artifacts" pt="md">
          <ArtifactsPanel run={run} artifacts={artifacts} />
        </Tabs.Panel>
      </Tabs>
    </div>
  );
}

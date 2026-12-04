import { useMemo } from 'react';
import { IconSearch } from '@tabler/icons-react';
import { Spotlight, type SpotlightActionGroupData } from '@mantine/spotlight';
import { getHistory, PROJECT_BY_ID, PROJECTS } from '../../data/runs';
import { formatRelative } from '../../lib/format';
import { openRun, useRoute } from '../../state/route';
import { useRun } from '../../state/runStore';
import { runStatus } from '../../state/selectors';
import { ProjectAvatar } from '../ProjectSwitcher/ProjectSwitcher';
import { STATUS_META, StatusIcon } from '../StatusIcon/StatusIcon';

export function SearchSpotlight() {
  const route = useRoute();
  const project = PROJECT_BY_ID[route.projectId];
  const latest = useRun(project.id, project.lastRun.number);
  const latestStatus = runStatus(latest);

  const actions = useMemo((): SpotlightActionGroupData[] => {
    const now = Date.now();
    const history = getHistory(project.id).slice().reverse();
    return [
      {
        group: 'Projects',
        actions: PROJECTS.map((item) => ({
          id: `project-${item.id}`,
          label: item.name,
          description: `${item.defaultBranch} · last run #${item.lastRun.number}`,
          keywords: ['project', item.defaultBranch],
          leftSection: <ProjectAvatar project={item} size={28} />,
          onClick: () => openRun(item.id),
        })),
      },
      {
        group: `Runs of ${project.name}`,
        actions: history.map((run, index) => {
          const status = index === 0 ? latestStatus : run.status;
          return {
            id: `run-${project.id}-${run.number}`,
            label: `#${run.number} ${run.message}`,
            description: `${project.defaultBranch} · ${STATUS_META[status].label.toLowerCase()} · ${formatRelative(run.startedAt, now)}`,
            keywords: [String(run.number), `#${run.number}`, status],
            leftSection: <StatusIcon status={status} size="md" />,
            onClick: () => openRun(project.id, run.number),
          };
        }),
      },
    ];
  }, [project, latestStatus]);

  return (
    <Spotlight
      actions={actions}
      shortcut={['mod + K']}
      nothingFound="No projects or runs match"
      highlightQuery
      limit={12}
      scrollable
      maxHeight={420}
      searchProps={{
        leftSection: <IconSearch size={18} />,
        placeholder: 'Search projects and runs, or type a run number',
        'aria-label': 'Search projects and runs',
      }}
    />
  );
}

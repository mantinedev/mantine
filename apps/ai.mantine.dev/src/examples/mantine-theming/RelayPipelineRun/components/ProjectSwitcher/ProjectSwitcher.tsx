import { IconCheck, IconGitBranch, IconSelector } from '@tabler/icons-react';
import { Avatar, Menu, Text, UnstyledButton } from '@mantine/core';
import { PROJECT_BY_ID, PROJECTS } from '../../data/runs';
import type { Project } from '../../data/types';
import { openRun, useRoute } from '../../state/route';
import { useRun } from '../../state/runStore';
import { runStatus } from '../../state/selectors';
import { STATUS_META, StatusIcon } from '../StatusIcon/StatusIcon';
import classes from './ProjectSwitcher.module.css';

export function ProjectAvatar({ project, size = 28 }: { project: Project; size?: number }) {
  return (
    <Avatar size={size} radius="sm" color={project.color} variant="filled" aria-hidden>
      {project.name
        .replace(/^relay-/, '')
        .slice(0, 2)
        .toUpperCase()}
    </Avatar>
  );
}

function ProjectOption({ project, selected }: { project: Project; selected: boolean }) {
  const run = useRun(project.id, project.lastRun.number);
  const status = runStatus(run);
  return (
    <Menu.Item
      leftSection={<ProjectAvatar project={project} size={24} />}
      rightSection={
        <span className={classes.optionRight}>
          <StatusIcon status={status} size="xs" />
          {selected ? (
            <IconCheck size={16} aria-label="Current project" />
          ) : (
            <span className={classes.checkSpace} />
          )}
        </span>
      }
      onClick={() => openRun(project.id)}
      aria-label={`${project.name}, last run #${project.lastRun.number} ${STATUS_META[status].label.toLowerCase()}`}
    >
      <span className={classes.optionName}>{project.name}</span>
    </Menu.Item>
  );
}

export function ProjectSwitcher() {
  const route = useRoute();
  const project = PROJECT_BY_ID[route.projectId];

  return (
    <Menu width="target" position="bottom-start">
      <Menu.Target>
        <UnstyledButton
          className={classes.target}
          aria-label={`Switch project, current project ${project.name}`}
        >
          <ProjectAvatar project={project} size={32} />
          <div className={classes.texts}>
            <Text size="sm" className={classes.name} truncate>
              {project.name}
            </Text>
            <Text size="xs" className={classes.branch} truncate>
              <IconGitBranch size={12} aria-hidden /> {project.defaultBranch}
            </Text>
          </div>
          <IconSelector size={16} aria-hidden className={classes.chevron} />
        </UnstyledButton>
      </Menu.Target>
      <Menu.Dropdown>
        <Menu.Label>Projects of Acme</Menu.Label>
        {PROJECTS.map((item) => (
          <ProjectOption key={item.id} project={item} selected={item.id === project.id} />
        ))}
      </Menu.Dropdown>
    </Menu>
  );
}

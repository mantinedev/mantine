'use client';

import { useState } from 'react';
import { IconDots, IconFilter, IconPencil, IconTrash } from '@tabler/icons-react';
import {
  ActionIcon,
  Anchor,
  Avatar,
  Badge,
  Button,
  Checkbox,
  Group,
  Menu,
  Pagination,
  Paper,
  Progress,
  Table,
  Tabs,
  Text,
  Title,
} from '@mantine/core';
import { CURRENT_USER, STATUS_COLORS, type Task } from './data';

const FILTERS = [
  { value: 'all', label: 'All tasks' },
  { value: 'mine', label: 'Assigned to me' },
  { value: 'blocked', label: 'Blocked' },
];
const PAGE_SIZE = 5;

export function TasksCard({ tasks, query }: { tasks: Task[]; query: string }) {
  const [selected, setSelected] = useState<string[]>(['PRJ-142']);
  const [filter, setFilter] = useState('all');
  const [page, setPage] = useState(1);
  const search = query.trim().toLowerCase();
  const filtered = tasks.filter(
    (task) =>
      (filter !== 'mine' || task.assignee === CURRENT_USER) &&
      (filter !== 'blocked' || task.status === 'Blocked') &&
      [task.title, task.id, task.project, task.assignee].some((field) =>
        field.toLowerCase().includes(search)
      )
  );
  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const activePage = Math.min(page, pages);
  const start = (activePage - 1) * PAGE_SIZE;
  const visible = filtered.slice(start, start + PAGE_SIZE);
  const checkedCount = visible.filter((task) => selected.includes(task.id)).length;
  const allSelected = visible.length > 0 && checkedCount === visible.length;

  const changeFilter = (value: string | null) => {
    if (value) {
      setFilter(value);
      setPage(1);
    }
  };

  return (
    <Paper withBorder>
      <Group justify="space-between" p="md" pb="xs">
        <div>
          <Title order={3} size="h4">
            Tasks
          </Title>
          <Text size="sm">{selected.length} selected</Text>
        </div>
        <Group gap="xs">
          <Menu position="bottom-end">
            <Menu.Target>
              <ActionIcon variant="default" size="input-sm" aria-label="Filter tasks">
                <IconFilter size={18} />
              </ActionIcon>
            </Menu.Target>
            <Menu.Dropdown>
              {FILTERS.map(({ value, label }) => (
                <Menu.Item
                  key={value}
                  role="menuitemradio"
                  aria-checked={filter === value}
                  onClick={() => changeFilter(value)}
                >
                  {label}
                </Menu.Item>
              ))}
            </Menu.Dropdown>
          </Menu>
          <Button variant="default" disabled={selected.length === 0}>
            Assign
          </Button>
        </Group>
      </Group>

      <Tabs value={filter} onChange={changeFilter} px="md">
        <Tabs.List>
          {FILTERS.map(({ value, label }) => (
            <Tabs.Tab key={value} value={value}>
              {label}
            </Tabs.Tab>
          ))}
        </Tabs.List>
      </Tabs>

      <Table.ScrollContainer minWidth={760}>
        <Table verticalSpacing="sm" highlightOnHover>
          <Table.Thead>
            <Table.Tr>
              <Table.Th w={40} pl="md">
                <Checkbox
                  aria-label="Select all tasks"
                  checked={allSelected}
                  disabled={visible.length === 0}
                  indeterminate={checkedCount > 0 && !allSelected}
                  onChange={() => {
                    const ids = visible.map((task) => task.id);
                    setSelected((current) =>
                      allSelected
                        ? current.filter((id) => !ids.includes(id))
                        : [...new Set([...current, ...ids])]
                    );
                  }}
                />
              </Table.Th>
              <Table.Th>Task</Table.Th>
              <Table.Th>Assignee</Table.Th>
              <Table.Th>Status</Table.Th>
              <Table.Th>Progress</Table.Th>
              <Table.Th w={48} />
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            {visible.map((task) => (
              <Table.Tr key={task.id}>
                <Table.Td pl="md">
                  <Checkbox
                    aria-label={`Select ${task.id}`}
                    checked={selected.includes(task.id)}
                    onChange={(event) => {
                      const { checked } = event.currentTarget;
                      setSelected((current) =>
                        checked ? [...current, task.id] : current.filter((id) => id !== task.id)
                      );
                    }}
                  />
                </Table.Td>
                <Table.Td>
                  <Anchor href="#" size="sm" fw={500} onClick={(event) => event.preventDefault()}>
                    {task.title}
                  </Anchor>
                  <Text size="xs">
                    {task.id} · {task.project}
                    {task.due && ` · Due ${task.due}`}
                  </Text>
                </Table.Td>
                <Table.Td>
                  <Group gap="xs" wrap="nowrap">
                    <Avatar name={task.assignee} color="initials" size="sm" />
                    <Text size="sm">{task.assignee}</Text>
                  </Group>
                </Table.Td>
                <Table.Td>
                  <Badge color={STATUS_COLORS[task.status]} variant="dot">
                    {task.status}
                  </Badge>
                </Table.Td>
                <Table.Td w={120}>
                  <Progress
                    value={task.progress}
                    color={STATUS_COLORS[task.status]}
                    size="sm"
                    aria-label={`${task.progress}% done`}
                  />
                </Table.Td>
                <Table.Td>
                  <Menu position="bottom-end">
                    <Menu.Target>
                      <ActionIcon
                        variant="subtle"
                        color="gray"
                        aria-label={`Actions for ${task.id}`}
                      >
                        <IconDots size={16} />
                      </ActionIcon>
                    </Menu.Target>
                    <Menu.Dropdown>
                      <Menu.Item leftSection={<IconPencil size={16} />}>Edit</Menu.Item>
                      <Menu.Item color="red" leftSection={<IconTrash size={16} />}>
                        Delete
                      </Menu.Item>
                    </Menu.Dropdown>
                  </Menu>
                </Table.Td>
              </Table.Tr>
            ))}
            {visible.length === 0 && (
              <Table.Tr>
                <Table.Td colSpan={6}>No matching tasks</Table.Td>
              </Table.Tr>
            )}
          </Table.Tbody>
        </Table>
      </Table.ScrollContainer>

      <Group justify="space-between" p="md">
        <Text size="sm">
          {filtered.length
            ? `Showing ${start + 1}–${start + visible.length} of ${filtered.length}`
            : 'Showing 0 tasks'}
        </Text>
        <Pagination total={pages} value={activePage} onChange={setPage} size="sm" />
      </Group>
    </Paper>
  );
}

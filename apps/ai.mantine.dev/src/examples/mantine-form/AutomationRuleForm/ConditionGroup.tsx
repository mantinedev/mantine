import { Button, Group, Input, Paper, Select, Stack, Text } from '@mantine/core';
import { ConditionRow } from './ConditionRow';
import { makeCondition, makeGroup } from './data';
import { isGroup, type ConditionGroup as GroupValue, type RuleForm } from './types';

export function ConditionGroup({
  form,
  path,
  depth,
  remove,
}: {
  form: RuleForm;
  path: string;
  depth: number;
  remove?: () => void;
}) {
  const group = form.useWatchValue(path) as GroupValue;
  const items = group.items;
  const content = (
    <Stack gap="sm">
      <Group justify="space-between" align="center">
        <Group gap="xs">
          <Text size="sm">Match</Text>
          <Select
            aria-label={`Group level ${depth + 1} match mode`}
            placeholder="All or any"
            data={[
              { value: 'and', label: 'All' },
              { value: 'or', label: 'Any' },
            ]}
            w={95}
            allowDeselect={false}
            {...form.getInputProps(`${path}.combinator`)}
          />
          <Text size="sm">of the following</Text>
        </Group>
        {remove && (
          <Button variant="default" onClick={remove}>
            Remove group
          </Button>
        )}
      </Group>
      {items.map((item, index) => {
        const itemPath = `${path}.items.${index}`;
        const removeItem = () => form.removeListItem(`${path}.items`, index);
        return isGroup(item) ? (
          <ConditionGroup
            key={item.id}
            form={form}
            path={itemPath}
            depth={depth + 1}
            remove={removeItem}
          />
        ) : (
          <ConditionRow
            key={item.id}
            form={form}
            path={itemPath}
            index={index}
            remove={removeItem}
          />
        );
      })}
      {form.errors[`${path}.items`] && <Input.Error>{form.errors[`${path}.items`]}</Input.Error>}
      <Group gap="xs">
        <Button
          variant="default"
          data-add-condition={path}
          onClick={() => form.insertListItem(`${path}.items`, makeCondition())}
        >
          Add condition
        </Button>
        {depth < 2 && (
          <Button
            variant="default"
            onClick={() => form.insertListItem(`${path}.items`, makeGroup())}
          >
            Add group
          </Button>
        )}
      </Group>
    </Stack>
  );
  return depth ? (
    <Paper withBorder p="md" radius="md" style={{ background: 'var(--mantine-color-sunken)' }}>
      {content}
    </Paper>
  ) : (
    content
  );
}

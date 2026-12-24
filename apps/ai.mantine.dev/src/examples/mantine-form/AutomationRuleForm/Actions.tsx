import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';
import {
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { IconGripVertical, IconTrash } from '@tabler/icons-react';
import { ActionIcon, Button, Group, Input, Select, Stack, Text } from '@mantine/core';
import { AddLabels } from './action-fields/AddLabels';
import { AssignMember } from './action-fields/AssignMember';
import { MoveStatus } from './action-fields/MoveStatus';
import { PostComment } from './action-fields/PostComment';
import { SendSlack } from './action-fields/SendSlack';
import { SetDueDate } from './action-fields/SetDueDate';
import { SetPriority } from './action-fields/SetPriority';
import { ACTION_TYPES, makeAction } from './data';
import type { Action, RuleForm } from './types';

const PARAMETER_FIELDS = {
  assign_member: AssignMember,
  set_priority: SetPriority,
  add_labels: AddLabels,
  move_status: MoveStatus,
  post_comment: PostComment,
  send_slack: SendSlack,
  set_due_date: SetDueDate,
};

export function Actions({ form }: { form: RuleForm }) {
  const actions = form.useWatchValue('actions');
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );
  function onDragEnd({ active, over }: DragEndEvent) {
    if (over && active.id !== over.id) {
      form.reorderListItem('actions', {
        from: actions.findIndex((item) => item.id === active.id),
        to: actions.findIndex((item) => item.id === over.id),
      });
    }
  }
  return (
    <Stack gap="sm">
      <DndContext
        id="automation-actions"
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={onDragEnd}
      >
        <SortableContext
          items={actions.map((action) => action.id)}
          strategy={verticalListSortingStrategy}
        >
          {actions.map((action, index) => (
            <ActionRow
              key={action.id}
              action={action}
              index={index}
              actions={actions}
              form={form}
            />
          ))}
        </SortableContext>
      </DndContext>
      {form.errors.actions && <Input.Error>{form.errors.actions}</Input.Error>}
      <Button
        variant="default"
        data-add-action
        onClick={() => form.insertListItem('actions', makeAction())}
        disabled={actions.length >= 5}
        style={{ alignSelf: 'flex-start' }}
      >
        Add action
      </Button>
    </Stack>
  );
}

function ActionRow({
  form,
  action,
  actions,
  index,
}: {
  form: RuleForm;
  action: Action;
  actions: Action[];
  index: number;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: action.id });
  const path = `actions.${index}`;
  const typeProps = form.getInputProps(`${path}.type`);
  const taken = new Set(
    actions
      .filter(
        (item) =>
          item.id !== action.id && item.type && !['add_labels', 'post_comment'].includes(item.type)
      )
      .map((item) => item.type)
  );
  return (
    <div
      ref={setNodeRef}
      style={{
        transform: CSS.Transform.toString(transform),
        transition,
        position: 'relative',
        zIndex: isDragging ? 1 : undefined,
      }}
    >
      <Stack
        gap="sm"
        p="md"
        style={{
          border: '1px solid var(--mantine-color-default-border)',
          borderRadius: 'var(--mantine-radius-md)',
          background: 'var(--mantine-color-body)',
        }}
      >
        <Group justify="space-between" align="center">
          <Group gap="xs">
            <ActionIcon
              variant="default"
              size="input-sm"
              ref={setActivatorNodeRef}
              aria-label={`Reorder action ${index + 1}`}
              style={{ cursor: isDragging ? 'grabbing' : 'grab', touchAction: 'none' }}
              {...attributes}
              {...listeners}
            >
              <IconGripVertical size={16} />
            </ActionIcon>
            <Text size="sm" fw={600}>
              Action {index + 1}
            </Text>
          </Group>
          <ActionIcon
            variant="default"
            size="input-sm"
            aria-label={`Remove action ${index + 1}`}
            onClick={() => form.removeListItem('actions', index)}
          >
            <IconTrash size={16} color="var(--mantine-color-red-text)" />
          </ActionIcon>
        </Group>
        <Select
          label={`Action ${index + 1} type`}
          placeholder="Choose action"
          data={ACTION_TYPES.filter((option) => !taken.has(option.value))}
          {...typeProps}
          onChange={(value) => {
            typeProps.onChange(value);
            form.setFieldValue(`${path}.params`, makeAction().params);
          }}
        />
        <ActionParameters form={form} path={`${path}.params`} type={action.type} />
      </Stack>
    </div>
  );
}

function ActionParameters({
  form,
  path,
  type,
}: {
  form: RuleForm;
  path: string;
  type: string | null;
}) {
  const Component = type ? PARAMETER_FIELDS[type as keyof typeof PARAMETER_FIELDS] : null;
  return Component ? <Component form={form} path={path} /> : null;
}

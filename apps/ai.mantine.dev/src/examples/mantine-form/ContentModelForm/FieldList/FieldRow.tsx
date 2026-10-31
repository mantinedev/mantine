import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { DotsSixVerticalIcon, PencilSimpleIcon, TrashIcon } from '@phosphor-icons/react';
import { ActionIcon, Group, Surface, Text, ThemeIcon } from '@mantine/core';
import { FIELD_TYPES } from '../fieldTypes';
import type { ModelField } from '../types';
import classes from './FieldRow.module.css';

export function FieldRow({
  field,
  onEdit,
  onRemove,
}: {
  field: ModelField;
  onEdit: () => void;
  onRemove: () => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: field.id,
  });
  const meta = FIELD_TYPES.find((item) => item.type === field.type)!;
  const Icon = meta.icon;

  return (
    <div
      ref={setNodeRef}
      className={classes.row}
      style={{
        transform: CSS.Transform.toString(transform),
        transition,
        zIndex: isDragging ? 1 : undefined,
      }}
    >
      <Surface withBorder p="sm">
        <Group gap="sm" wrap="nowrap">
          <ActionIcon
            type="button"
            variant="default"
            size="lg"
            className={classes.handle}
            data-dragging={isDragging || undefined}
            aria-label={`Reorder field ${field.label}`}
            {...attributes}
            {...listeners}
          >
            <DotsSixVerticalIcon size={18} />
          </ActionIcon>
          <ThemeIcon variant="default" size="lg" aria-hidden="true">
            <Icon size={18} color={`var(--mantine-color-${meta.color}-text)`} />
          </ThemeIcon>
          <div className={classes.details}>
            <Text size="sm" fw="var(--mantine-font-weight-medium)" c="var(--mantine-color-bright)">
              {field.label}
              {field.required && <span className={classes.required}>*</span>}
            </Text>
            <Text size="xs">{field.key}</Text>
          </div>
          <Group gap={6} wrap="nowrap">
            <ActionIcon
              type="button"
              variant="default"
              size="lg"
              aria-label={`Edit field ${field.label}`}
              onClick={onEdit}
            >
              <PencilSimpleIcon size={18} />
            </ActionIcon>
            <ActionIcon
              type="button"
              variant="default"
              size="lg"
              aria-label={`Remove field ${field.label}`}
              onClick={onRemove}
            >
              <TrashIcon size={18} color="var(--mantine-color-red-text)" />
            </ActionIcon>
          </Group>
        </Group>
      </Surface>
    </div>
  );
}

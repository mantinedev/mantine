import {
  closestCenter,
  DndContext,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';
import {
  SortableContext,
  useSortable,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { DotsSixVerticalIcon, PlusIcon, TrashIcon } from '@phosphor-icons/react';
import { ActionIcon, Button, Group, Input, Select, Stack, TextInput } from '@mantine/core';
import { randomId } from '@mantine/hooks';
import type { FieldForm, SelectOption } from '../types';
import classes from './SelectOptions.module.css';

function OptionRow({
  form,
  option,
  index,
}: {
  form: FieldForm;
  option: SelectOption;
  index: number;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: option.id,
  });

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
      <ActionIcon
        type="button"
        variant="default"
        size="input-sm"
        className={classes.handle}
        data-dragging={isDragging || undefined}
        aria-label={`Reorder option ${index + 1}`}
        {...attributes}
        {...listeners}
      >
        <DotsSixVerticalIcon size={16} />
      </ActionIcon>
      <div className={classes.valueCell}>
        <Input.Label labelElement="div" className={classes.mobileCaption}>
          Value
        </Input.Label>
        <TextInput
          aria-label={`Value ${index + 1}`}
          placeholder="value"
          {...form.getInputProps(`select.options.${index}.value`)}
        />
      </div>
      <div className={classes.labelCell}>
        <Input.Label labelElement="div" className={classes.mobileCaption}>
          Label
        </Input.Label>
        <TextInput
          aria-label={`Option label ${index + 1}`}
          placeholder="Label"
          {...form.getInputProps(`select.options.${index}.label`)}
        />
      </div>
      <ActionIcon
        type="button"
        variant="default"
        size="input-sm"
        aria-label={`Remove option ${index + 1}`}
        onClick={() => {
          if (form.getValues().select.defaultValue === option.value) {
            form.setFieldValue('select.defaultValue', null);
          }
          form.removeListItem('select.options', index);
        }}
      >
        <TrashIcon size={16} color="var(--mantine-color-red-text)" />
      </ActionIcon>
    </div>
  );
}

export function SelectOptions({ form }: { form: FieldForm }) {
  const options = form.useWatchValue('select.options');
  const ids = options.map((option) => option.id);
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );
  const onDragEnd = ({ active, over }: DragEndEvent) => {
    if (over && active.id !== over.id) {
      form.reorderListItem('select.options', {
        from: ids.indexOf(String(active.id)),
        to: ids.indexOf(String(over.id)),
      });
    }
  };

  return (
    <Stack gap="xs">
      <Input.Label labelElement="div">Options</Input.Label>
      {options.length > 0 && (
        <div className={classes.heading}>
          <Input.Label labelElement="div">Value</Input.Label>
          <Input.Label labelElement="div">Label</Input.Label>
        </div>
      )}
      <DndContext
        id="field-options"
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={onDragEnd}
      >
        <SortableContext items={ids} strategy={verticalListSortingStrategy}>
          {options.map((option, index) => (
            <OptionRow key={option.id} form={form} option={option} index={index} />
          ))}
        </SortableContext>
      </DndContext>
      {form.errors['select.options'] && <Input.Error>{form.errors['select.options']}</Input.Error>}
      <Group>
        <Button
          id="add-option"
          type="button"
          variant="default"
          leftSection={<PlusIcon size={16} />}
          onClick={() =>
            form.insertListItem('select.options', { id: randomId(), value: '', label: '' })
          }
        >
          Add option
        </Button>
      </Group>
      <Select
        label="Default option"
        placeholder="No default"
        clearable
        data={options
          .filter(
            (option, index) =>
              option.value.trim() &&
              options.findIndex((item) => item.value === option.value) === index
          )
          .map((option) => ({ value: option.value, label: option.label || option.value }))}
        {...form.getInputProps('select.defaultValue')}
      />
    </Stack>
  );
}

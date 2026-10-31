import { useRef, useState } from 'react';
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
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import {
  Alert,
  Button,
  Code,
  Fieldset,
  Group,
  Input,
  Stack,
  Textarea,
  TextInput,
  Title,
  useModal,
} from '@mantine/core';
import { useForm } from '@mantine/form';
import { notifications } from '@mantine/notifications';
import { FieldEditor } from './FieldEditor/FieldEditor';
import { FieldRow } from './FieldList/FieldRow';
import type { ContentModelValues, ModelField } from './types';
import { modelPayload, slug } from './validation';
import classes from './ContentModelForm.module.css';

export function ContentModelForm() {
  const keyEdited = useRef(false);
  const addRef = useRef<HTMLButtonElement>(null);
  const [showSummary, setShowSummary] = useState(false);
  const [submitted, setSubmitted] = useState<ReturnType<typeof modelPayload> | null>(null);
  const form = useForm<ContentModelValues>({
    name: 'content-model',
    initialValues: { name: '', key: '', description: '', fields: [] },
    validate: {
      name: (value) =>
        value.trim().length >= 2 && value.trim().length <= 60
          ? null
          : 'Enter a name of 2 to 60 characters',
      key: (value) =>
        /^[a-z0-9_]+$/.test(value) ? null : 'Use lowercase letters, digits and underscores',
      fields: (value) => (value.length ? null : 'Add at least one field'),
    },
  });
  const fields = form.useWatchValue('fields');
  const modal = useModal({ size: 'lg', fullScreenBelow: 'sm', closeOnClickOutside: false });
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );
  const ids = fields.map((field) => field.id);

  const saveField = (field: ModelField) => {
    const index = form.getValues().fields.findIndex((item) => item.id === field.id);
    if (index < 0) {
      form.insertListItem('fields', field);
    } else {
      form.replaceListItem('fields', index, field);
    }
    form.clearFieldError('fields');
    modal.close();
  };

  const openEditor = (field: ModelField | null) => {
    modal.open({
      title: field ? 'Edit field' : 'Add field',
      children: (
        <FieldEditor
          field={field}
          otherKeys={form
            .getValues()
            .fields.filter((item) => item.id !== field?.id)
            .map((item) => item.key)}
          onSave={saveField}
        />
      ),
    });
  };

  const handleDragEnd = ({ active, over }: DragEndEvent) => {
    if (over && active.id !== over.id) {
      form.reorderListItem('fields', {
        from: ids.indexOf(String(active.id)),
        to: ids.indexOf(String(over.id)),
      });
    }
  };

  const submit = (values: ContentModelValues) => {
    const model = modelPayload(values);
    setSubmitted(model);
    notifications.show({
      title: 'Content model created',
      message: `${model.key} · ${model.fields.length} ${model.fields.length === 1 ? 'field' : 'fields'}`,
    });
    setShowSummary(false);
  };

  return (
    <div className={classes.page}>
      <Title order={2} c="var(--mantine-color-bright)" mb="xs">
        Create content model
      </Title>
      <form
        onSubmit={form.onSubmit(submit, (errors) => {
          setShowSummary(true);
          const first = Object.keys(errors)[0];
          if (!form.getValues().fields.length) {
            addRef.current?.focus();
          } else {
            form.getInputNode(first)?.focus();
          }
        })}
      >
        <Stack gap="lg">
          {showSummary && Object.keys(form.errors).length > 0 && (
            <Alert color="red" title="There is a problem">
              {Object.values(form.errors).join(' · ')}
            </Alert>
          )}
          <TextInput
            label="Model name"
            placeholder="Blog post"
            withAsterisk
            maxLength={60}
            {...form.getInputProps('name')}
            onChange={(event) => {
              form.getInputProps('name').onChange(event);
              if (!keyEdited.current) {
                form.setFieldValue('key', slug(event.currentTarget.value));
              }
            }}
          />
          <TextInput
            label="Model key"
            placeholder="blog_post"
            withAsterisk
            {...form.getInputProps('key')}
            onChange={(event) => {
              keyEdited.current = true;
              form.getInputProps('key').onChange(event);
            }}
          />
          <Textarea
            label="Description"
            placeholder="What will this model contain?"
            autosize
            minRows={2}
            maxRows={6}
            maxLength={200}
            {...form.getInputProps('description')}
          />
          <Fieldset legend="Fields">
            <Stack gap="sm">
              <DndContext
                id="model-fields"
                sensors={sensors}
                collisionDetection={closestCenter}
                onDragEnd={handleDragEnd}
              >
                <SortableContext items={ids} strategy={verticalListSortingStrategy}>
                  {fields.map((field) => (
                    <FieldRow
                      key={field.id}
                      field={field}
                      onEdit={() => openEditor(field)}
                      onRemove={() =>
                        form.removeListItem(
                          'fields',
                          form.getValues().fields.findIndex((item) => item.id === field.id)
                        )
                      }
                    />
                  ))}
                </SortableContext>
              </DndContext>
              {form.errors.fields && <Input.Error>{form.errors.fields}</Input.Error>}
              <Group>
                <Button
                  ref={addRef}
                  type="button"
                  variant="default"
                  onClick={() => openEditor(null)}
                >
                  Add field
                </Button>
              </Group>
            </Stack>
          </Fieldset>
          <Group justify="flex-end">
            <Button type="submit" loading={form.submitting}>
              Create model
            </Button>
          </Group>
        </Stack>
      </form>
      {submitted && (
        <Stack gap="xs" mt="lg">
          <Input.Label labelElement="div">Model JSON</Input.Label>
          <Code block className={classes.json} aria-label="Model JSON">
            {JSON.stringify(submitted, null, 2)}
          </Code>
        </Stack>
      )}
    </div>
  );
}

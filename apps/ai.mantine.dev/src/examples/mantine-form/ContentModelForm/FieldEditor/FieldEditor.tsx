import { useEffect, useRef, useState } from 'react';
import { ArrowLeftIcon } from '@phosphor-icons/react';
import {
  Button,
  Checkbox,
  Group,
  SimpleGrid,
  Stack,
  Text,
  Textarea,
  TextInput,
  ThemeIcon,
  UnstyledButton,
  useModal,
  useModalCloseGuard,
} from '@mantine/core';
import { useForm } from '@mantine/form';
import { FIELD_TYPES } from '../fieldTypes';
import { BooleanOptions } from '../options/BooleanOptions';
import { JsonOptions } from '../options/JsonOptions';
import { ReferenceOptions } from '../options/ReferenceOptions';
import { TextOptions } from '../options/TextOptions';
import { SelectOptions } from '../SelectOptions/SelectOptions';
import type { FieldForm, FieldType, ModelField } from '../types';
import { createField, slug, validateField } from '../validation';
import classes from './FieldEditor.module.css';

const OPTIONS: Partial<Record<FieldType, (props: { form: FieldForm }) => React.ReactNode>> = {
  text: TextOptions,
  boolean: BooleanOptions,
  json: JsonOptions,
  select: SelectOptions,
  reference: ReferenceOptions,
};

export function FieldEditor({
  field,
  otherKeys,
  onSave,
}: {
  field: ModelField | null;
  otherKeys: string[];
  onSave: (value: ModelField) => void;
}) {
  const [type, setType] = useState<FieldType | null>(field?.type ?? null);
  const keyEdited = useRef(field?.keyEdited ?? Boolean(field && field.key !== slug(field.label)));
  const labelRef = useRef<HTMLInputElement>(null);
  const pickerRef = useRef<HTMLButtonElement>(null);
  const selectedType = useRef<FieldType | null>(field?.type ?? null);
  const form = useForm<ModelField>({
    name: 'content-field',
    initialValues: field ?? createField('text'),
    validate: (value) => validateField(value, otherKeys),
  });
  const confirmModal = useModal({
    size: 'sm',
    closeOnClickOutside: false,
    closeOnEscape: false,
    withCloseButton: false,
  });
  const close = useModalCloseGuard(() => {
    if (form.submitting) {
      return false;
    }
    if (!form.isDirty()) {
      return true;
    }
    return new Promise<boolean>((resolve) => {
      const answer = (discard: boolean) => {
        confirmModal.close();
        resolve(discard);
      };
      confirmModal.open({
        title: 'Discard field changes?',
        children: (
          <Stack gap="md">
            <Text size="sm">The changes to this field have not been saved.</Text>
            <Group justify="flex-end">
              <Button variant="default" onClick={() => answer(false)}>
                Keep editing
              </Button>
              <Button color="red" onClick={() => answer(true)}>
                Discard changes
              </Button>
            </Group>
          </Stack>
        ),
      });
    });
  });
  const Options = type && OPTIONS[type];

  useEffect(() => {
    if (type) {
      labelRef.current?.focus();
    } else if (selectedType.current) {
      pickerRef.current?.focus();
    }
  }, [type]);

  const chooseType = (chosen: FieldType) => {
    const current = form.getValues();
    if (chosen !== current.type) {
      form.setValues({
        ...createField(chosen),
        label: current.label,
        key: current.key,
        keyEdited: current.keyEdited,
        description: current.description,
        required: current.required,
      });
    }
    selectedType.current = chosen;
    setType(chosen);
  };

  return type === null ? (
    <Stack gap="md">
      <Text size="sm">Choose the kind of content this field will hold.</Text>
      <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="sm">
        {FIELD_TYPES.map((item) => {
          const Icon = item.icon;
          return (
            <UnstyledButton
              key={item.type}
              ref={selectedType.current === item.type ? pickerRef : undefined}
              className={classes.typeCard}
              onClick={() => chooseType(item.type)}
              aria-labelledby={`type-${item.type}-label`}
              aria-describedby={`type-${item.type}-description`}
            >
              <ThemeIcon variant="default" size="lg" aria-hidden="true" className={classes.icon}>
                <Icon size={18} color={`var(--mantine-color-${item.color}-text)`} />
              </ThemeIcon>
              <span className={classes.typeDetails}>
                <Text
                  span
                  size="sm"
                  fw="var(--mantine-font-weight-medium)"
                  c="var(--mantine-color-bright)"
                  id={`type-${item.type}-label`}
                >
                  {item.name}
                </Text>
                <Text span size="xs" id={`type-${item.type}-description`}>
                  {item.description}
                </Text>
              </span>
            </UnstyledButton>
          );
        })}
      </SimpleGrid>
    </Stack>
  ) : (
    <form
      onSubmit={form.onSubmit(onSave, (errors) => {
        const first = Object.keys(errors)[0];
        const node = form.getInputNode(first);
        if (node) {
          form.focusInput(first);
        } else {
          document.getElementById('add-option')?.focus();
        }
      })}
    >
      <Stack gap="md">
        <TextInput
          ref={labelRef}
          label="Label"
          placeholder="Title"
          withAsterisk
          data-autofocus
          {...form.getInputProps('label')}
          onChange={(event) => {
            form.getInputProps('label').onChange(event);
            if (!keyEdited.current) {
              form.setFieldValue('key', slug(event.currentTarget.value));
            }
          }}
        />
        <TextInput
          label="Key"
          placeholder="title"
          withAsterisk
          {...form.getInputProps('key')}
          onChange={(event) => {
            keyEdited.current = true;
            form.getInputProps('key').onChange(event);
            form.setFieldValue('keyEdited', true);
          }}
        />
        <Checkbox label="Required" {...form.getInputProps('required', { type: 'checkbox' })} />
        {Options && <Options form={form} />}
        <Textarea
          label="Description"
          placeholder="Help editors understand this field"
          autosize
          minRows={2}
          maxRows={6}
          {...form.getInputProps('description')}
        />
        <Group justify="space-between" mt="sm">
          {!field ? (
            <Button
              type="button"
              variant="default"
              leftSection={<ArrowLeftIcon size={16} />}
              onClick={() => setType(null)}
            >
              Back
            </Button>
          ) : (
            <span />
          )}
          <Group gap="sm">
            <Button type="button" variant="default" onClick={close}>
              Cancel
            </Button>
            <Button type="submit" loading={form.submitting}>
              {field ? 'Save changes' : 'Save field'}
            </Button>
          </Group>
        </Group>
      </Stack>
    </form>
  );
}

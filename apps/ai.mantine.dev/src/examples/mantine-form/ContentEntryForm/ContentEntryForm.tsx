import { useState } from 'react';
import {
  Alert,
  Anchor,
  Button,
  Code,
  Group,
  Select,
  Stack,
  TagsInput,
  TextInput,
  Title,
} from '@mantine/core';
import { useForm, type FormErrors } from '@mantine/form';
import { notifications } from '@mantine/notifications';
import { BooleanField } from './fields/BooleanField';
import { FileField } from './fields/FileField/FileField';
import { JsonField } from './fields/JsonField';
import { ReferenceInput } from './fields/ReferenceInput';
import { RichTextField } from './fields/RichTextField';
import { SelectField } from './fields/SelectField';
import { TextField } from './fields/TextField';
import type { FieldProps } from './fields/types';
import { TAGS } from './models';
import type { ContentModel, EntryValues, FieldType } from './types';
import { entryPayload, initialValues, LANGUAGES, validateEntry } from './validation';
import classes from './ContentEntryForm.module.css';

const FIELD_INPUTS: Record<FieldType, React.ComponentType<FieldProps>> = {
  text: TextField,
  rich_text: RichTextField,
  boolean: BooleanField,
  json: JsonField,
  select: SelectField,
  image: FileField,
  file: FileField,
  reference: ReferenceInput,
};

export function ContentEntryForm({ model }: { model: ContentModel }) {
  return <EntryForm key={model.key} model={model} />;
}

function EntryForm({ model }: { model: ContentModel }) {
  const [submitted, setSubmitted] = useState<ReturnType<typeof entryPayload> | null>(null);
  const form = useForm<EntryValues>({
    name: 'content-entry',
    mode: 'controlled',
    initialValues: initialValues(model),
    validate: (values) => validateEntry(values, model),
  });

  function focusField(path: string) {
    const node = form.getInputNode(path);
    if (node) {
      node.focus();
      return;
    }
    const fallback = document.querySelector(`[data-path="content-entry-${path}"]`);
    if (fallback instanceof HTMLElement) {
      (
        (fallback.querySelector('[contenteditable], input, button') ?? fallback) as HTMLElement
      ).focus();
    }
  }

  function handleErrors(errors: FormErrors) {
    const first = Object.keys(errors)[0];
    if (first) {
      focusField(first);
    }
  }

  function submit(values: EntryValues) {
    setSubmitted(entryPayload(values, model));
    notifications.show({ title: 'Entry created', message: `${values.key} · ${model.name}` });
  }

  return (
    <Stack gap="lg">
      <form onSubmit={form.onSubmit(submit, handleErrors)} noValidate>
        <Stack gap="lg">
          <Title order={3}>{model.name}</Title>
          {Object.keys(form.errors).length > 0 && (
            <Alert color="red" title="There is a problem">
              <Stack gap={4}>
                {Object.entries(form.errors).map(([path, message]) => (
                  <Anchor
                    key={path}
                    c="red"
                    size="sm"
                    href={`#${path}`}
                    onClick={(event) => {
                      event.preventDefault();
                      focusField(path);
                    }}
                  >
                    {String(message)}
                  </Anchor>
                ))}
              </Stack>
            </Alert>
          )}
          <TextInput
            label="Content key"
            placeholder="my-first-entry"
            withAsterisk
            {...form.getInputProps('key')}
          />
          <Select
            label="Language"
            placeholder="Choose a language"
            withAsterisk
            data={LANGUAGES}
            {...form.getInputProps('language')}
          />
          <TagsInput
            label="Tags"
            placeholder="Add tags"
            data={TAGS}
            maxTags={10}
            allowDuplicates={false}
            {...form.getInputProps('tags')}
          />
          {model.fields.map((field) => {
            const Input = FIELD_INPUTS[field.type];
            return <Input key={field.key} field={field} form={form} path={`values.${field.key}`} />;
          })}
          <Group justify="flex-end">
            <Button type="submit">Create entry</Button>
          </Group>
        </Stack>
      </form>
      {submitted && (
        <Stack gap="xs">
          <Title order={4}>Entry JSON</Title>
          <Code block className={classes.json} aria-label="Entry JSON">
            {JSON.stringify(submitted, null, 2)}
          </Code>
        </Stack>
      )}
    </Stack>
  );
}

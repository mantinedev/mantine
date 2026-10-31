import { useRef, useState } from 'react';
import {
  Button,
  Checkbox,
  Combobox,
  Group,
  Input,
  InputBase,
  Modal,
  Pill,
  PillsInput,
  Radio,
  ScrollArea,
  Select,
  Stack,
  Text,
  TextInput,
} from '@mantine/core';
import { REFERENCES } from '../models';
import type { ModelField } from '../types';
import classes from './ReferenceField.module.css';

interface ReferenceFieldProps {
  field: ModelField;
  value: string[];
  onChange: (value: string[]) => void;
  error?: React.ReactNode;
  path: string;
}

export function ReferenceField({ field, value, onChange, error, path }: ReferenceFieldProps) {
  const [opened, setOpened] = useState(false);
  const [draft, setDraft] = useState<string[]>([]);
  const [search, setSearch] = useState('');
  const [modelFilter, setModelFilter] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const options = REFERENCES.filter(
    (entry) =>
      (!field.options.targetModel || entry.model === field.options.targetModel) &&
      (!modelFilter || entry.model === modelFilter) &&
      `${entry.key} ${entry.title}`.toLowerCase().includes(search.toLowerCase())
  );
  const multiple = Boolean(field.options.multiple);

  function open() {
    setDraft(value);
    setSearch('');
    setModelFilter(null);
    setOpened(true);
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'Enter' || event.key === ' ' || event.key === 'ArrowDown') {
      event.preventDefault();
      open();
    } else if (event.key === 'Backspace' && value.length > 0) {
      onChange(value.slice(0, -1));
    }
  }

  return (
    <>
      {multiple ? (
        <PillsInput
          label={field.label}
          description={field.description}
          withAsterisk={field.required}
          error={error}
          pointer
          onClick={open}
          rightSection={<Combobox.Chevron />}
          rightSectionPointerEvents="none"
        >
          <Pill.Group>
            {value.map((key) => (
              <Pill
                key={key}
                withRemoveButton
                removeButtonProps={{ 'aria-label': `Remove ${key}` }}
                onRemove={() => onChange(value.filter((item) => item !== key))}
              >
                {key}
              </Pill>
            ))}
            <PillsInput.Field
              ref={inputRef}
              readOnly
              pointer
              placeholder={value.length ? undefined : 'Select entries'}
              aria-label={field.label}
              aria-haspopup="dialog"
              data-path={path}
              onKeyDown={handleKeyDown}
            />
          </Pill.Group>
        </PillsInput>
      ) : (
        <InputBase
          ref={inputRef}
          label={field.label}
          description={field.description}
          withAsterisk={field.required}
          error={error}
          readOnly
          pointer
          placeholder="Select an entry"
          value={value[0] ?? ''}
          rightSection={
            value.length > 0 && !field.required ? (
              <Input.ClearButton
                aria-label={`Clear ${field.label}`}
                onClick={(event) => {
                  event.stopPropagation();
                  onChange([]);
                  inputRef.current?.focus();
                }}
              />
            ) : (
              <Combobox.Chevron />
            )
          }
          rightSectionPointerEvents={value.length > 0 && !field.required ? 'all' : 'none'}
          data-path={path}
          aria-haspopup="dialog"
          onClick={open}
          onKeyDown={handleKeyDown}
        />
      )}
      <Modal
        opened={opened}
        onClose={() => setOpened(false)}
        title={`Select ${field.label.toLowerCase()}`}
        size="lg"
        returnFocus
      >
        <Stack gap="sm">
          <TextInput
            label="Search entries"
            placeholder="Search by key or title"
            value={search}
            onChange={(event) => setSearch(event.currentTarget.value)}
          />
          {!field.options.targetModel && (
            <Select
              label="Filter by model"
              placeholder="All models"
              clearable
              data={[...new Set(REFERENCES.map((item) => item.model))]}
              value={modelFilter}
              onChange={(value) => setModelFilter(value == null ? null : String(value))}
            />
          )}
          <ScrollArea.Autosize mah={300}>
            {options.length === 0 && <Text size="sm">No entries found</Text>}
            {multiple ? (
              <Checkbox.Group value={draft} onChange={setDraft} aria-label="Entries">
                <Stack gap="xs">
                  {options.map((entry) => (
                    <Checkbox.Card
                      key={entry.key}
                      value={entry.key}
                      aria-label={`${entry.key} (${entry.title})`}
                      className={classes.card}
                    >
                      <Group wrap="nowrap" gap="sm">
                        <Checkbox.Indicator />
                        <div>
                          <Text size="sm" fw={500}>
                            {entry.key}
                          </Text>
                          <Text size="xs">
                            {entry.title} · {entry.model}
                          </Text>
                        </div>
                      </Group>
                    </Checkbox.Card>
                  ))}
                </Stack>
              </Checkbox.Group>
            ) : (
              <Radio.Group
                value={draft[0] ?? ''}
                onChange={(key) => setDraft([String(key)])}
                aria-label="Entries"
              >
                <Stack gap="xs">
                  {options.map((entry) => (
                    <Radio.Card
                      key={entry.key}
                      value={entry.key}
                      aria-label={`${entry.key} (${entry.title})`}
                      className={classes.card}
                    >
                      <Group wrap="nowrap" gap="sm">
                        <Radio.Indicator />
                        <div>
                          <Text size="sm" fw={500}>
                            {entry.key}
                          </Text>
                          <Text size="xs">
                            {entry.title} · {entry.model}
                          </Text>
                        </div>
                      </Group>
                    </Radio.Card>
                  ))}
                </Stack>
              </Radio.Group>
            )}
          </ScrollArea.Autosize>
          <Group justify="flex-end">
            <Button variant="default" onClick={() => setOpened(false)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                onChange(draft);
                setOpened(false);
                inputRef.current?.focus();
              }}
            >
              Select entries
            </Button>
          </Group>
        </Stack>
      </Modal>
    </>
  );
}

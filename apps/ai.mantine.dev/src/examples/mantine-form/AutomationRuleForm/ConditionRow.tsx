import {
  Group,
  Input,
  MultiSelect,
  NumberInput,
  Select,
  SimpleGrid,
  Stack,
  TextInput,
} from '@mantine/core';
import { MaskedDateInput } from '@mantine/dates';
import { FIELDS, emptyValue, OPERATORS, valueShape } from './data';
import type { RuleForm } from './types';

export function ConditionRow({
  form,
  path,
  index,
  remove,
}: {
  form: RuleForm;
  path: string;
  index: number;
  remove: () => void;
}) {
  const condition = form.useWatchValue(path) as { field: string | null; operator: string | null };
  const field = condition.field ? FIELDS[condition.field] : null;
  const operator = condition.operator;
  const valuePath = `${path}.value`;
  const fieldProps = form.getInputProps(`${path}.field`);
  const operatorProps = form.getInputProps(`${path}.operator`);

  return (
    <Stack gap="xs">
      <SimpleGrid cols={{ base: 1, sm: 3 }}>
        <Select
          label={`Condition ${index + 1} field`}
          placeholder="Choose field"
          data={Object.entries(FIELDS).map(([value, entry]) => ({ value, label: entry.label }))}
          rightSectionPointerEvents="all"
          rightSection={
            <Input.ClearButton
              aria-label={`Remove condition ${index + 1}`}
              onMouseDown={(event) => event.preventDefault()}
              onClick={(event) => {
                event.stopPropagation();
                remove();
              }}
            />
          }
          {...fieldProps}
          onChange={(value) => {
            fieldProps.onChange(value);
            form.setFieldValue(`${path}.operator`, null);
            form.setFieldValue(valuePath, null);
          }}
        />
        <Select
          label={`Condition ${index + 1} operator`}
          placeholder="Choose operator"
          data={field ? OPERATORS[field.type] : []}
          disabled={!field}
          {...operatorProps}
          onChange={(value) => {
            operatorProps.onChange(value);
            if (field && valueShape(field.type, operator) !== valueShape(field.type, value)) {
              form.setFieldValue(valuePath, emptyValue(field.type, value));
            }
          }}
        />
        <div>
          {field && operator && (
            <ConditionValue
              form={form}
              path={valuePath}
              type={field.type}
              operator={operator}
              options={field.options ?? []}
              index={index}
            />
          )}
        </div>
      </SimpleGrid>
    </Stack>
  );
}

function ConditionValue({
  form,
  path,
  type,
  operator,
  options,
  index,
}: {
  form: RuleForm;
  path: string;
  type: string;
  operator: string;
  options: { value: string; label: string }[];
  index: number;
}) {
  const label = `Condition ${index + 1} value`;
  if (['is_empty', 'is_true', 'is_false'].includes(operator)) {
    return null;
  }
  if (type === 'option') {
    return (
      <MultiSelect
        label={label}
        placeholder="Choose values"
        data={options}
        {...form.getInputProps(path)}
      />
    );
  }
  if (operator === 'between') {
    return (
      <Group grow align="flex-start">
        <NumberInput label="Minimum" placeholder="Minimum" {...form.getInputProps(`${path}.0`)} />
        <NumberInput label="Maximum" placeholder="Maximum" {...form.getInputProps(`${path}.1`)} />
      </Group>
    );
  }
  if (type === 'date' && operator !== 'within_next_days') {
    return <MaskedDateInput label={label} dayPlaceholder="DD" {...form.getInputProps(path)} />;
  }
  if (type === 'number' || operator === 'within_next_days') {
    return (
      <NumberInput
        label={operator === 'within_next_days' ? 'Days from now' : label}
        placeholder="Enter number"
        {...form.getInputProps(path)}
      />
    );
  }
  return <TextInput label={label} placeholder="Enter value" {...form.getInputProps(path)} />;
}

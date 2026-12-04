import { randomId } from '@mantine/hooks';
import type { ContentModelValues, FieldType, ModelField } from './types';

export function slug(value: string) {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
}

export function createField(type: FieldType): ModelField {
  return {
    id: randomId(),
    type,
    label: '',
    key: '',
    keyEdited: false,
    description: '',
    required: false,
    text: { display: 'input', maxLength: '', defaultValue: '' },
    boolean: { defaultValue: 'false' },
    json: { defaultValue: '' },
    select: { options: [], defaultValue: null },
    reference: { targetModel: null, multiple: false },
  };
}

export function validateField(field: ModelField, otherKeys: string[]) {
  const errors: Record<string, string> = {};
  if (!field.label.trim()) {
    errors.label = 'Enter a field label';
  }
  if (!/^[a-z0-9_]+$/.test(field.key)) {
    errors.key = 'Use lowercase letters, digits and underscores';
  } else if (otherKeys.includes(field.key)) {
    errors.key = 'Field key must be unique';
  }
  if (
    field.type === 'text' &&
    field.text.maxLength !== '' &&
    (!Number.isInteger(Number(field.text.maxLength)) ||
      Number(field.text.maxLength) < 1 ||
      Number(field.text.maxLength) > 100000)
  ) {
    errors['text.maxLength'] = 'Enter a number from 1 to 100000';
  }
  if (
    field.type === 'text' &&
    field.text.maxLength !== '' &&
    field.text.defaultValue.length > Number(field.text.maxLength)
  ) {
    errors['text.defaultValue'] = 'Default value exceeds the character limit';
  }
  if (field.type === 'json' && field.json.defaultValue.trim()) {
    try {
      JSON.parse(field.json.defaultValue);
    } catch {
      errors['json.defaultValue'] = 'Enter valid JSON';
    }
  }
  if (field.type === 'select') {
    if (field.select.options.length < 2) {
      errors['select.options'] = 'Add at least two options';
    }
    const seen = new Set<string>();
    field.select.options.forEach((option, index) => {
      if (!option.value.trim()) {
        errors[`select.options.${index}.value`] = 'Enter a value';
      } else if (seen.has(option.value.trim())) {
        errors[`select.options.${index}.value`] = 'Values must be unique';
      }
      if (!option.label.trim()) {
        errors[`select.options.${index}.label`] = 'Enter a label';
      }
      seen.add(option.value.trim());
    });
    if (
      field.select.defaultValue &&
      !field.select.options.some((option) => option.value === field.select.defaultValue)
    ) {
      errors['select.defaultValue'] = 'Choose one of the current options';
    }
  }
  if (field.type === 'reference' && !field.reference.targetModel) {
    errors['reference.targetModel'] = 'Choose a model';
  }
  return errors;
}

export function modelPayload(values: ContentModelValues) {
  return {
    name: values.name,
    key: values.key,
    description: values.description,
    fields: values.fields.map((field) => {
      const common = {
        type: field.type,
        label: field.label,
        key: field.key,
        description: field.description,
        required: field.required,
      };
      if (field.type === 'text') {
        return { ...common, options: field.text };
      }
      if (field.type === 'boolean') {
        return { ...common, options: { defaultValue: field.boolean.defaultValue === 'true' } };
      }
      if (field.type === 'json') {
        return { ...common, options: field.json };
      }
      if (field.type === 'select') {
        return { ...common, options: field.select };
      }
      if (field.type === 'reference') {
        return { ...common, options: field.reference };
      }
      return { ...common, options: {} };
    }),
  };
}

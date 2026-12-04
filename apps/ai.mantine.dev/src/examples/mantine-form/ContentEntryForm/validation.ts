import { REFERENCES } from './models';
import type { ContentModel, EntryValues, FieldType, FieldValue, ModelField } from './types';

type FieldRule = (value: FieldValue, field: ModelField) => string | null;

function requiredText(value: FieldValue, field: ModelField) {
  return field.required && !String(value ?? '').trim() ? `${field.label} is required` : null;
}

function textRule(value: FieldValue, field: ModelField) {
  const text = String(value ?? '');
  const limit = Number(field.options.maxLength);
  return (
    requiredText(value, field) ||
    (limit > 0 && text.length > limit ? `${field.label} must be ${limit} characters or less` : null)
  );
}

function richTextRule(value: FieldValue, field: ModelField) {
  if (!field.required) {
    return null;
  }
  const { body } = new DOMParser().parseFromString(String(value ?? ''), 'text/html');
  body.querySelectorAll('script, style').forEach((element) => element.remove());
  return body.textContent.trim() ? null : `${field.label} is required`;
}

function booleanRule(value: FieldValue, field: ModelField) {
  return field.required && value !== true ? `${field.label} is required` : null;
}

function jsonRule(value: FieldValue, field: ModelField) {
  const missing = requiredText(value, field);
  if (missing || !String(value ?? '').trim()) {
    return missing;
  }
  try {
    JSON.parse(String(value));
    return null;
  } catch {
    return `${field.label} must contain valid JSON`;
  }
}

function selectRule(value: FieldValue, field: ModelField) {
  return (
    requiredText(value, field) ||
    (value && !field.options.options?.some((option) => option.value === value)
      ? `${field.label} has an invalid option`
      : null)
  );
}

function imageRule(value: FieldValue, field: ModelField) {
  return (
    fileRule(value, field) ||
    (value instanceof File && !value.type.startsWith('image/')
      ? `${field.label} must be an image`
      : null)
  );
}

function fileRule(value: FieldValue, field: ModelField) {
  return field.required && !(value instanceof File) ? `${field.label} is required` : null;
}

function referenceRule(value: FieldValue, field: ModelField) {
  const selected = Array.isArray(value) ? value : [];
  if (field.required && selected.length === 0) {
    return `${field.label} is required`;
  }
  if (
    selected.length > (field.options.multiple ? Infinity : 1) ||
    new Set(selected).size !== selected.length ||
    selected.some(
      (key) =>
        !REFERENCES.some(
          (item) =>
            item.key === key &&
            (!field.options.targetModel || item.model === field.options.targetModel)
        )
    )
  ) {
    return `${field.label} has an invalid selection`;
  }
  return null;
}

export const FIELD_RULES: Record<FieldType, FieldRule> = {
  text: textRule,
  rich_text: richTextRule,
  boolean: booleanRule,
  json: jsonRule,
  select: selectRule,
  image: imageRule,
  file: fileRule,
  reference: referenceRule,
};

export const LANGUAGES = ['en-US', 'de-DE', 'fr-FR', 'es-ES'];

export function initialValues(model: ContentModel): EntryValues {
  return {
    key: '',
    language: 'en-US',
    tags: [],
    values: Object.fromEntries(
      model.fields.map((field) => [
        field.key,
        field.type === 'reference'
          ? field.options.defaultValue
            ? [String(field.options.defaultValue)]
            : []
          : field.type === 'image' || field.type === 'file'
            ? null
            : field.type === 'boolean'
              ? field.options.defaultValue === true || field.options.defaultValue === 'true'
              : String(field.options.defaultValue ?? ''),
      ])
    ),
  };
}

export function validateEntry(values: EntryValues, model: ContentModel) {
  const errors: Record<string, string> = {};
  if (!/^(?=.*[a-z0-9])[a-z0-9-]+$/.test(values.key)) {
    errors.key = 'Use lowercase letters, digits and dashes';
  }
  if (!values.language || !LANGUAGES.includes(values.language)) {
    errors.language = 'Choose a language';
  }
  if (
    values.tags.length > 10 ||
    new Set(values.tags.map((tag) => tag.toLowerCase())).size !== values.tags.length
  ) {
    errors.tags = 'Choose up to 10 unique tags';
  }
  for (const field of model.fields) {
    const error = FIELD_RULES[field.type](values.values[field.key], field);
    if (error) {
      errors[`values.${field.key}`] = error;
    }
  }
  return errors;
}

export function entryPayload(values: EntryValues, model: ContentModel) {
  return {
    key: values.key,
    language: values.language,
    tags: values.tags,
    model: model.key,
    values: Object.fromEntries(
      model.fields.map((field) => {
        const value = values.values[field.key];
        return [
          field.key,
          field.type === 'json'
            ? String(value ?? '').trim()
              ? JSON.parse(String(value))
              : null
            : field.type === 'reference' && !field.options.multiple
              ? ((Array.isArray(value) ? value[0] : null) ?? null)
              : value instanceof File
                ? { name: value.name, size: value.size, type: value.type }
                : value,
        ];
      })
    ),
  };
}

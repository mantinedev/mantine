import type { UseFormReturnType } from '@mantine/form';

export type FieldType =
  | 'text'
  | 'rich_text'
  | 'boolean'
  | 'json'
  | 'select'
  | 'image'
  | 'file'
  | 'reference';

export interface ModelField {
  type: FieldType;
  key: string;
  label: string;
  description?: string;
  required?: boolean;
  options: {
    display?: 'input' | 'textarea';
    maxLength?: number | string;
    defaultValue?: string | boolean;
    options?: { value: string; label: string }[];
    targetModel?: string | null;
    multiple?: boolean;
  };
}

export interface ContentModel {
  name: string;
  key: string;
  fields: ModelField[];
}

export interface EntryReference {
  key: string;
  title: string;
  model: string;
}

export type FieldValue = string | boolean | string[] | File | null;

export interface EntryValues {
  key: string;
  language: string | null;
  tags: string[];
  values: Record<string, FieldValue>;
}

export type EntryFormType = UseFormReturnType<EntryValues>;

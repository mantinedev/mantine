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

export interface SelectOption {
  id: string;
  value: string;
  label: string;
}

export interface ModelField {
  id: string;
  type: FieldType;
  label: string;
  key: string;
  keyEdited: boolean;
  description: string;
  required: boolean;
  text: { display: 'input' | 'textarea'; maxLength: number | ''; defaultValue: string };
  boolean: { defaultValue: 'true' | 'false' };
  json: { defaultValue: string };
  select: { options: SelectOption[]; defaultValue: string | null };
  reference: { targetModel: string | null; multiple: boolean };
}

export interface ContentModelValues {
  name: string;
  key: string;
  description: string;
  fields: ModelField[];
}

export type ModelForm = UseFormReturnType<ContentModelValues>;
export type FieldForm = UseFormReturnType<ModelField>;

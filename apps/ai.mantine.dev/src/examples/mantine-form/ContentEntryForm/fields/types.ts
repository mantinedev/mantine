import type { EntryFormType, ModelField } from '../types';

export interface FieldProps {
  field: ModelField;
  form: EntryFormType;
  path: string;
}

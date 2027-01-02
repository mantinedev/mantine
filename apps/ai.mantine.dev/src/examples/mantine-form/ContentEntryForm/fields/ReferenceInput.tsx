import { ReferenceField } from '../ReferenceField/ReferenceField';
import type { FieldProps } from './types';

export function ReferenceInput({ field, form, path }: FieldProps) {
  const value = form.useWatchValue(path) as string[];

  return (
    <ReferenceField
      field={field}
      value={value}
      onChange={(keys) => form.setFieldValue(path, keys)}
      error={form.errors[path]}
      path={`content-entry-${path}`}
    />
  );
}

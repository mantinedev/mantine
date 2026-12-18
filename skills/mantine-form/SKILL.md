---
name: mantine-form
description: >
  Build forms using @mantine/form. Use this skill when: (1) setting up a form with useForm,
  (2) adding validation rules, schema validation (zod, valibot, arktype) or async validation,
  (3) working with nested object or array fields, (4) reading values, dirty or touched state
  during render (useWatchValue, useDirty, useTouched), (5) splitting a form into components or
  reusing field components across forms (createFormContext, getField), (6) building custom
  inputs that work with getInputProps (useFormField), (7) using the standalone useField hook, or
  (8) any task involving useForm, getInputProps, onSubmit, insertListItem, or form validation.
---

# Build a form with Mantine 10

`useForm` is uncontrolled by default. Name the form in kebab-case for `data-path` and external actions. Initialize every input and bind each path to one input.

```tsx
import { Alert, Button, Checkbox, TextInput } from '@mantine/core';
import { isEmail, isNotEmpty, useForm, when } from '@mantine/form';

interface ProfileValues {
  email: string;
  business: boolean;
  company: string;
}

type ProfilePayload = { email: string; company?: string };

export function ProfileForm({ save }: { save: (values: ProfilePayload) => Promise<void> }) {
  const form = useForm<ProfileValues, ProfilePayload>({
    name: 'profile',
    initialValues: { email: '', business: false, company: '' },
    validate: {
      email: isEmail('Invalid email'),
      company: when((values) => values.business, isNotEmpty('Enter your company')),
    },
    transformValues: ({ email, business, company }) => business ? { email, company } : { email },
  });
  const business = form.useWatchValue('business');

  form.watch('business', ({ value }) => {
    if (!value) form.clearFieldError('company');
  });

  const submit = async (payload: ProfilePayload) => {
    try {
      await save(payload);
    } catch {
      form.setFieldError('submit', 'Could not save your profile. Try again.');
    }
  };

  return (
    <form onSubmit={form.onSubmit(submit, (errors) => form.focusInput(Object.keys(errors)[0]))}>
      {form.errors.submit && <Alert color="red">{form.errors.submit}</Alert>}
      <TextInput label="Email" placeholder="ada@example.com" withAsterisk {...form.getInputProps('email')} />
      <Checkbox label="Business" {...form.getInputProps('business', { type: 'checkbox' })} />
      {business && <TextInput label="Company" placeholder="Acme" withAsterisk {...form.getInputProps('company')} />}
      <Button type="submit" loading={form.submitting}>Save</Button>
    </form>
  );
}
```

## Bind values and subscribe selectively

- `NumberInput`: `number | string`, empty `''`. String `Select` and single dates: `string | null`. Multiple values: `[]`. Use `{ type: 'checkbox' }` for boolean checkboxes and switches, not groups.
- For controls without an error message prop (`Slider`, `Rating`, `SegmentedControl`, `Chip.Group`, `PinInput`), pass `{ withError: false }` and render the label and `form.errors[path]` through `Input.Wrapper`.
- Typing in a subscribed Mantine input need not rerender the parent. In render use `form.useWatchValue(path)`, `form.useDirty(path?)` and `form.useTouched(path?)`. In handlers use `getValues()`, `isDirty()` and `isTouched()`. Never mutate returned values. `errors`, `submitting`, `validating` and `isValidating(path)` are safe in render.
- [List handlers](references/patterns.md#list-fields) rerender the form: map `form.getValues().items` with stable item IDs as keys and current indexes in field paths. Subscribe inside each row for [live totals](references/patterns.md#derived-values-and-totals). Reorder and remove a row; check values and errors stay with their items.
- For [custom inputs](references/patterns.md#custom-inputs) use `useFormField`. Reset internal drafts on `onExternalWrite`. For a field outside a form see [useField](references/patterns.md#standalone-usefield).

## Validate and submit

1. **Default to submit.** Partial numbers, dates, lengths and unit changes must not show premature errors. Use counters for length. Reserve blur for complete, single-value formats. Check a blur error cannot move the submit button out from under a click. See [validation triggers](references/patterns.md#validation-triggers-per-field-type).
2. **Choose rules or a schema.** Rules receive `(value, values, path, signal)`. Use `when` for [conditional fields](references/patterns.md#conditional-fields). Hiding an input keeps its value: omit irrelevant payload fields with `transformValues`.
3. **Standard Schema:** Use built-in [schemaResolver](references/api.md#schemaresolver) for Zod 4, Valibot or ArkType. Pass `{ sync: true }` only for synchronous schemas. Validation does not submit parsed output. Zod may skip object refinements on type errors: accept the empty field type (e.g. `null`), then check requiredness in the refinement or use rules.
4. **[Async availability](references/patterns.md#async-validation-with-loading-and-success-states):** Limit `validateInputOnChange` to those paths, set `validateDebounce` and honor cancellation. Test a slow response after a newer value.
5. **Failure:** [Focus the first invalid field](references/patterns.md#focusing-the-first-invalid-field). Order rules deliberately; schema errors follow initial values. Return the save promise so `form.submitting` spans validation and saving. Catch [server errors](references/patterns.md#server-errors-after-submission), preserve edits and show field or form feedback. Check the submitted payload and successful reset separately.

## Grow the form

Keep `useForm`, navigation and submission in `<Name>Form.tsx`, rules in `validation.ts` and types in `types.ts`. Preserve the transformed payload: `ProfileFormType = UseFormReturnType<ProfileValues, ProfilePayload>`. [Split sections, steps and rows](references/patterns.md#splitting-a-form-into-components) into named components. Colocate each component with its CSS module and tests. Dispatch schema-generated inputs and validators through maps keyed by field type.

Read the matching [pattern](references/patterns.md) for record loading, autosave, unsaved changes, [modal forms with useModal](references/patterns.md#form-in-a-modal), `createFormContext` or [reusable fields](references/patterns.md#reusable-fields-across-forms). When installed, use `mantine-ui` for visual decisions and `mantine-testing` for interaction tests.

For other methods check the [API](references/api.md), Mantine MCP `search_docs` and `get_item_doc`, or [the docs index](https://mantine.dev/llms.txt).

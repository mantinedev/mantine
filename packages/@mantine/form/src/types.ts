import { FormArrayElement, FormPathValue, LooseKeys, Path, PathValue } from './paths.types';
import type { UseFieldReturnType } from './use-field';
import type { FormSubscriptionSource } from './use-form-subscriptions';
import type { formRootRule } from './validate/validate-values';

export type GetInputPropsType = 'input' | 'checkbox' | 'radio';
export type FormMode = 'controlled' | 'uncontrolled';

export type FormStatus = Record<string, boolean>;

export interface FormFieldValidationResult {
  hasError: boolean;
  error: React.ReactNode;
}

export interface FormValidationResult {
  hasErrors: boolean;
  errors: FormErrors;
}

export type FormErrors = Record<string, React.ReactNode>;

export interface ReorderPayload {
  from: number;
  to: number;
}

type Rule<Value, Values> = (
  value: Value,
  values: Values,
  path: string,
  signal?: AbortSignal
) => React.ReactNode | Promise<React.ReactNode>;

type SetSubmitting = React.Dispatch<React.SetStateAction<boolean>>;

export type FormRule<Value, Values> =
  NonNullable<Value> extends ReadonlyArray<infer ListValue>
    ? | Partial<
          {
            [Key in keyof ListValue]: ListValue[Key] extends ReadonlyArray<infer NestedListItem>
              ? | (Partial<{
                    [NestedKey in keyof NestedListItem]: FormRule<
                      NestedListItem[NestedKey],
                      Values
                    >;
                  }> & { [formRootRule]?: Rule<ListValue[Key], Values> })
                | Rule<ListValue[Key], Values>
              : FormRulesRecord<ListValue[Key], Values> | Rule<ListValue[Key], Values>;
          } & { [formRootRule]?: Rule<Value, Values> }
        >
      | Rule<Value, Values>
    : NonNullable<Value> extends Record<string, any>
      ? FormRulesRecord<Value, Values> | Rule<Value, Values>
      : Rule<Value, Values>;

export type FormRulesRecord<Values, InitValues = Values> = Partial<{
  [Key in keyof Values]: FormRule<Values[Key], InitValues>;
}> & { [formRootRule]?: Rule<Values, InitValues> };

export type FormValidateInput<Values> =
  | FormRulesRecord<Values>
  | ((values: Values) => FormErrors | Promise<FormErrors>);

export type SetValues<out Values> = <TValues extends Values>(
  value: Partial<TValues> | ((prevState: Partial<TValues>) => Partial<TValues>)
) => void;
export type SetInitialValues<out Values> = <TValues extends Values>(values: TValues) => void;
export type SetErrors = React.Dispatch<React.SetStateAction<FormErrors>>;
export type SetFormStatus = React.Dispatch<React.SetStateAction<FormStatus>>;

export type OnSubmit<Values, TransformedValues = Values> = (
  handleSubmit: (
    values: TransformedValues,
    event: React.SyntheticEvent<HTMLFormElement> | undefined
  ) => void | Promise<any>,
  handleValidationFailure?: (
    errors: FormErrors,
    values: Values,
    event: React.SyntheticEvent<HTMLFormElement> | undefined
  ) => void
) => (event?: React.SyntheticEvent<HTMLFormElement>) => void;

export type GetTransformedValues<out Values, TransformedValues = Values> = <TValues extends Values>(
  values?: TValues
) => TransformedValues;

export type OnReset = (event: React.SyntheticEvent<HTMLFormElement>) => void;

export interface GetInputPropsOptions {
  type?: GetInputPropsType;
  withError?: boolean;
  withFocus?: boolean;

  [key: string]: any;
}

export interface GetInputPropsReturnType {
  onChange: any;
  value?: any;
  checked?: any;
  error?: any;
  onFocus?: any;
  onBlur?: any;
}

export type GetInputProps<Values> = <Field extends LooseKeys<Values>>(
  path: Field,
  options?: GetInputPropsOptions
) => GetInputPropsReturnType;

export type SetFieldValue<out Values> = <TValues extends Values, Field extends LooseKeys<TValues>>(
  path: Field,
  value:
    | FormPathValue<TValues, Field>
    | ((prevValue: FormPathValue<TValues, Field>) => FormPathValue<TValues, Field>),
  options?: { forceUpdate: boolean }
) => void;

export type ClearFieldError<Values = unknown> = <Field extends LooseKeys<Values>>(
  path: Field
) => void;
export type ClearErrors = () => void;
export type Reset = () => void;

type AsyncFlag<R> = R extends Promise<unknown> ? true : false;

type RuleDepth = [never, 0, 1, 2, 3, 4, 5, 6];

type RuleReturns<Rules, Depth extends number = 7> = 0 extends 1 & Rules
  ? any
  : Rules extends (...args: any[]) => infer R
    ? R
    : Rules extends object
      ? Depth extends 0
        ? any
        : RuleReturns<Rules[keyof Rules], RuleDepth[Depth]>
      : never;

type AsyncRuleKeys<Rules> = string extends keyof Rules
  ? never
  : {
      [K in keyof Rules]-?: Rules[K] extends (...args: any[]) => Promise<unknown> ? K : never;
    }[Extract<keyof Rules, string>];

export type HasAsyncRules<Rules> = unknown extends Rules
  ? boolean
  : Rules extends (...args: any[]) => infer R
    ? AsyncFlag<R>
    : Rules extends object
      ? [AsyncRuleKeys<Rules>] extends [never]
        ? true extends AsyncFlag<RuleReturns<Rules>>
          ? boolean
          : false
        : true
      : false;

type ValidationReturn<Result, Async> = Async extends true ? Promise<Result> : Result;

type RuleAtPath<Values, Rules, Field> = Field extends `${infer Head}.${infer Tail}`
  ? NonNullable<Values> extends readonly (infer Item)[]
    ? RuleAtPath<Item, Rules, Tail>
    : Head extends keyof Rules
      ? RuleAtPath<NonNullable<Values>[Head & keyof NonNullable<Values>], Rules[Head], Tail>
      : undefined
  : Field extends keyof Rules
    ? Rules[Field] extends { [formRootRule]: infer Root }
      ? Root
      : Rules[Field]
    : Field extends `${number}`
      ? Rules extends (...args: any[]) => any
        ? undefined
        : Omit<Rules, typeof formRootRule>
      : undefined;

type AsyncAtPath<Rule> = Rule extends (...args: any[]) => infer R
  ? AsyncFlag<R>
  : true extends AsyncFlag<RuleReturns<Rule>>
    ? boolean
    : false;

type FieldAsync<Values, Rules, Field> = unknown extends Rules
  ? boolean
  : Rules extends (...args: any[]) => infer R
    ? AsyncFlag<R>
    : string extends Field
      ? true extends HasAsyncRules<Rules>
        ? boolean
        : false
      : AsyncAtPath<RuleAtPath<Values, Rules, Field>>;

export type Validate<Rules = any> = () => ValidationReturn<
  FormValidationResult,
  HasAsyncRules<Rules>
>;

export type ValidateField<Values, Rules = any> = <Field extends LooseKeys<Values>>(
  path: Field
) => ValidationReturn<FormFieldValidationResult, FieldAsync<Values, Rules, Field>>;

export type SetFieldError<Values> = <Field extends LooseKeys<Values>>(
  path: Field,
  error: React.ReactNode
) => void;

export type ReorderListItem<out Values> = <Field extends LooseKeys<Values>>(
  path: Field,
  payload: ReorderPayload
) => void;

export type InsertListItem<out Values> = <
  Field extends LooseKeys<Values>,
  Element extends FormArrayElement<Values, Field>,
>(
  path: Field,
  item: Element,
  index?: number
) => void;

export type ReplaceListItem<out Values> = <
  Field extends LooseKeys<Values>,
  Element extends FormArrayElement<Values, Field>,
>(
  path: Field,
  index: number,
  item: Element
) => void;

export type RemoveListItem<out Values> = <Field extends LooseKeys<Values>>(
  path: Field,
  index: number
) => void;

export type GetFieldStatus<Values> = <Field extends LooseKeys<Values>>(path?: Field) => boolean;
export type ResetStatus = () => void;
export type GetStatus = () => FormStatus;

export type ResetDirty<out Values> = <TValues extends Values>(values?: TValues) => void;
export type IsValid<Values, Rules = any> = {
  (): ValidationReturn<boolean, HasAsyncRules<Rules>>;
  <Field extends LooseKeys<Values> | undefined>(
    path: Field
  ): ValidationReturn<
    boolean,
    Field extends undefined | '' ? HasAsyncRules<Rules> : FieldAsync<Values, Rules, Field>
  >;
};
export type IsValidating<Values> = <Field extends LooseKeys<Values>>(path?: Field) => boolean;
export type Initialize<out Values> = <TValues extends Values>(values: TValues) => void;

export type FormFieldSubscriber<out Values, out Field extends LooseKeys<Values>> = <
  TValues extends Values,
>(input: {
  previousValue: FormPathValue<TValues, Field>;
  value: FormPathValue<TValues, Field>;
  touched: boolean;
  dirty: boolean;
}) => void;

export type Watch<out Values, out Field extends LooseKeys<Values> = LooseKeys<Values>> = <
  TValues extends Values,
  TField extends Field,
>(
  path: TField,
  subscriber: FormFieldSubscriber<TValues, TField>
) => void;

export type UseWatchValue<out Values, out Field extends LooseKeys<Values> = LooseKeys<Values>> = <
  TValues extends Values,
  TField extends Field,
>(
  path: TField
) => FormPathValue<TValues, TField>;

export type UseFormStatus<out Values, out Field extends LooseKeys<Values> = LooseKeys<Values>> = <
  TField extends Field,
>(
  path?: TField
) => boolean;

export type FormPath<Values, Value = any> = {
  [Field in Path<Values>]: PathValue<Values, Field> extends Value ? Field : never;
}[Path<Values>];

export interface GetFieldOptions<FieldType extends GetInputPropsType = 'input'> {
  /** Input type passed to `getInputProps`, `'input'` by default */
  type?: FieldType;
}

export type GetField<out Values> = <
  TValues extends Values,
  Field extends Path<TValues>,
  FieldType extends GetInputPropsType = 'input',
>(
  path: Field,
  options?: GetFieldOptions<FieldType>
) => UseFieldReturnType<FormPathValue<TValues, Field>, NoInfer<FieldType>>;

export type GetInputNode<Values> = <NodeType extends HTMLElement, Field extends LooseKeys<Values>>(
  path: Field
) => NodeType | null;

export type FocusInput<Values> = <Field extends LooseKeys<Values>>(
  path: Field,
  options?: FocusOptions
) => void;

export interface UseFormInput<Values, TransformedValues = Values> {
  name?: string;

  /** Form mode @default 'uncontrolled' */
  mode?: FormMode;
  initialValues?: Values;
  initialErrors?: FormErrors;
  initialTouched?: FormStatus;
  initialDirty?: FormStatus;
  transformValues?: (values: Values) => TransformedValues;
  validate?: FormValidateInput<Values>;
  clearInputErrorOnChange?: boolean;
  validateInputOnChange?: boolean | LooseKeys<Values>[];
  validateInputOnBlur?: boolean | LooseKeys<Values>[];
  onValuesChange?: (values: Values, previous: Values) => void;
  enhanceGetInputProps?: (payload: {
    inputProps: GetInputPropsReturnType;
    field: LooseKeys<Values>;
    options: GetInputPropsOptions;
    form: UseFormReturnType<Values, TransformedValues>;
  }) => Record<string, any> | undefined | void;
  onSubmitPreventDefault?: 'always' | 'never' | 'validation-failed';
  touchTrigger?: 'focus' | 'change';
  cascadeUpdates?: boolean;
  validateDebounce?: number;
  resolveValidationError?: (error: unknown) => React.ReactNode;
}

interface _UseFormReturnType<
  out Values,
  out TransformedValues = Values,
  Rules = any,
> extends FormSubscriptionSource<Values> {
  values: Values;
  submitting: boolean;
  initialized: boolean;
  errors: FormErrors;
  setSubmitting: SetSubmitting;
  initialize: Initialize<Values>;
  setValues: SetValues<Values>;
  setInitialValues: SetInitialValues<Values>;
  setErrors: SetErrors;
  setFieldValue: SetFieldValue<Values>;
  setFieldError: SetFieldError<Values>;
  clearFieldError: ClearFieldError<Values>;
  clearErrors: ClearErrors;
  reset: Reset;
  validate: Validate<Rules>;
  validateField: ValidateField<Values, Rules>;
  reorderListItem: ReorderListItem<Values>;
  removeListItem: RemoveListItem<Values>;
  replaceListItem: ReplaceListItem<Values>;
  insertListItem: InsertListItem<Values>;
  getInputProps: GetInputProps<Values>;
  onSubmit: OnSubmit<Values, TransformedValues>;
  onReset: OnReset;
  isDirty: GetFieldStatus<Values>;
  isTouched: GetFieldStatus<Values>;
  setTouched: SetFormStatus;
  setDirty: SetFormStatus;
  resetTouched: ResetStatus;
  resetDirty: ResetDirty<Values>;
  isValid: IsValid<Values, Rules>;
  validating: boolean;
  isValidating: IsValidating<Values>;
  getTransformedValues: GetTransformedValues<Values, TransformedValues>;
  getValues: () => Values;
  getInitialValues: () => Values;
  getTouched: GetStatus;
  getDirty: GetStatus;
  watch: Watch<Values>;
  useWatchValue: UseWatchValue<Values>;
  useDirty: UseFormStatus<Values>;
  useTouched: UseFormStatus<Values>;
  getInputNode: GetInputNode<Values>;
  /** Focuses a field's input, or a focusable child when its `data-path` is on a wrapper. */
  focusInput: FocusInput<Values>;
  getField: GetField<Values>;
  resetField: <Field extends LooseKeys<Values>>(path: Field) => void;
}

export type UseFormReturnType<Values, TransformedValues = Values, Rules = any> = _UseFormReturnType<
  Values,
  TransformedValues,
  Rules
>;

export type UseForm<Values = Record<string, unknown>, TransformedValues = Values, Rules = any> = (
  input?: UseFormInput<Values, TransformedValues>
) => UseFormReturnType<Values, TransformedValues, Rules>;

export type TransformedValues<Form extends UseFormReturnType<any, any, any>> = Parameters<
  Parameters<Form['onSubmit']>[0]
>[0];

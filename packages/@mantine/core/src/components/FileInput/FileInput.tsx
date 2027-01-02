import { use, useEffect, useId, useRef } from 'react';
import { useDidUpdate, useMergedRef, useUncontrolled } from '@mantine/hooks';
import {
  BoxProps,
  ElementProps,
  Factory,
  genericFactory,
  PlaceholderPolymorphicProps,
  StylesApiProps,
  useProps,
  useResolvedStylesApi,
} from '../../core';
import { CloseButton } from '../CloseButton';
import { FileButton } from '../FileButton';
import {
  __BaseInputProps,
  __InputStylesNames,
  ClearSectionMode,
  Input,
  InputVariant,
  InputWrapperContext,
} from '../Input';
import { InputBase } from '../InputBase/InputBase';

export interface FileInputProps<Multiple = false>
  extends
    BoxProps,
    __BaseInputProps,
    StylesApiProps<FileInputFactory>,
    ElementProps<'button', 'value' | 'defaultValue' | 'onChange' | 'placeholder'> {
  /** Element or component rendered as the input, the input acts as a button that opens the file picker @default 'button' */
  component?: any;

  /** Called when value changes @category state */
  onChange?: (payload: Multiple extends true ? File[] : File | null) => void;

  /** Controlled component value @category state */
  value?: Multiple extends true ? File[] : File | null;

  /** Uncontrolled component default value @category state */
  defaultValue?: Multiple extends true ? File[] : File | null;

  /** If set, user can pick more than one file @default false @category state */
  multiple?: Multiple;

  /** File input accept attribute, for example, `"image/png,image/jpeg"` @category behavior */
  accept?: string;

  /** Input name attribute */
  name?: string;

  /** Input form attribute */
  form?: string;

  /** Value renderer. By default, displays file name. @category appearance */
  valueComponent?: React.FC<{ value: null | File | File[] }>;

  /** If set, the clear button is displayed in the right section @default false @category behavior */
  clearable?: boolean;

  /** Determines how the clear button and rightSection are rendered @default 'both' @category appearance */
  clearSectionMode?: ClearSectionMode;

  /** Props passed down to the clear button */
  clearButtonProps?: React.ComponentProps<'button'>;

  /** If set, the input value cannot be changed @default false @category behavior */
  readOnly?: boolean;

  /** Specifies that, optionally, a new file should be captured, and which device should be used to capture that new media of a type defined by the accept attribute. @category behavior */
  capture?: boolean | 'user' | 'environment';

  /** Props passed down to the hidden `input[type="file"]` */
  fileInputProps?: React.ComponentProps<'input'>;

  /** Input placeholder @category appearance */
  placeholder?: React.ReactNode;

  /** Reference of the function that should be called when value changes to null or empty array */
  resetRef?: React.Ref<() => void>;
}

export type FileInputFactory = Factory<{
  props: FileInputProps;
  ref: HTMLButtonElement;
  stylesNames: __InputStylesNames | 'placeholder';
  variant: InputVariant;
  signature: <Multiple extends boolean = false>(
    props: FileInputProps<Multiple>
  ) => React.JSX.Element;
}>;

const DefaultValue = ({ id, value }: { id?: string; value: File | File[] | null }) => (
  <div id={id} style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
    {Array.isArray(value) ? value.map((file) => file.name).join(', ') : value?.name}
  </div>
);

function FileInputButton({
  inputComponent: Component,
  renderButton,
  fileValue,
  valueComponent: ValueComponent,
  descriptionIds,
  wrapperIds,
  children,
  ...others
}: React.ComponentProps<'button'> & {
  inputComponent: React.ElementType;
  renderButton?: PlaceholderPolymorphicProps['renderRoot'];
  fileValue: File | File[] | null;
  valueComponent: NonNullable<FileInputProps['valueComponent']>;
  descriptionIds?: string;
  wrapperIds: (string | undefined)[];
}) {
  const { inputId, labelId, describedBy } = use(InputWrapperContext);
  const fallbackId = useId();
  const defaultValueId = `${inputId}-value`;
  const hasConflict =
    labelId === defaultValueId ||
    wrapperIds.includes(defaultValueId) ||
    describedBy?.split(/\s+/).includes(defaultValueId);
  const generatedValueId = hasConflict ? `${fallbackId}-value` : defaultValueId;
  const valueId =
    fileValue && (labelId || others['aria-label'] || others['aria-labelledby'])
      ? generatedValueId
      : undefined;
  const ids = [valueId, describedBy, others['aria-describedby'], descriptionIds]
    .join(' ')
    .split(/\s+/)
    .filter(Boolean);

  let content = children;
  if (fileValue && ValueComponent === DefaultValue) {
    content = <DefaultValue id={valueId} value={fileValue} />;
  } else if (fileValue) {
    content = <ValueComponent value={fileValue} />;
    if (valueId) {
      content = (
        <div id={valueId} style={{ display: 'contents' }}>
          {content}
        </div>
      );
    }
  }

  const buttonProps = {
    ...others,
    'aria-describedby': Array.from(new Set(ids)).join(' ') || undefined,
    children: content,
  };
  return renderButton ? renderButton(buttonProps) : <Component {...buttonProps} />;
}

const defaultProps = {
  valueComponent: DefaultValue,
  size: 'sm',
} satisfies Partial<FileInputProps>;

export const FileInput = genericFactory<FileInputFactory>((_props) => {
  const props = useProps(['Input', 'InputWrapper', 'FileInput'], defaultProps, _props);
  const {
    unstyled,
    vars,
    onChange,
    value,
    defaultValue,
    multiple,
    accept,
    name,
    form,
    valueComponent: ValueComponent,
    clearable,
    clearSectionMode,
    clearButtonProps,
    readOnly,
    disabled,
    capture,
    fileInputProps,
    rightSection,
    size,
    placeholder,
    component,
    renderRoot,
    ref,
    resetRef: resetRefProp,
    classNames,
    styles,
    attributes,
    ...others
  }: typeof props & PlaceholderPolymorphicProps = props;

  const resetRef = useRef<() => void>(null);
  const inputRef = useRef<HTMLButtonElement>(null);
  const mergedInputRef = useMergedRef(inputRef, ref);
  const pendingClearRef = useRef<HTMLButtonElement>(null);
  const { resolvedClassNames, resolvedStyles } = useResolvedStylesApi<FileInputFactory>({
    classNames,
    styles,
    props,
  });

  const [_value, setValue] = useUncontrolled<null | File | File[]>({
    value,
    defaultValue,
    onChange: onChange as any,
    finalValue: multiple ? [] : null,
  });

  const hasValue = Array.isArray(_value) ? _value.length !== 0 : _value !== null;

  const clearButton = (
    <CloseButton
      __defaultLabel="Clear value"
      {...clearButtonProps}
      {...(disabled && { 'aria-disabled': true, tabIndex: -1 })}
      variant="subtle"
      onBlur={(event) => {
        pendingClearRef.current = null;
        clearButtonProps?.onBlur?.(event);
      }}
      onClick={(event) => {
        if (disabled) {
          event.preventDefault();
          return;
        }

        const button = event.currentTarget;
        pendingClearRef.current =
          event.detail === 0 && button.ownerDocument.activeElement === button ? button : null;
        setValue(multiple ? [] : null);
      }}
      size={size}
      unstyled={unstyled}
    />
  );

  const _clearable = clearable && hasValue && !readOnly;

  useEffect(() => {
    if ((Array.isArray(_value) && _value.length === 0) || _value === null) {
      resetRef.current?.();
    }
  }, [_value]);

  useDidUpdate(() => {
    const button = pendingClearRef.current;
    pendingClearRef.current = null;
    if (
      button &&
      !hasValue &&
      !disabled &&
      !readOnly &&
      !button.isConnected &&
      button.ownerDocument.activeElement === button.ownerDocument.body
    ) {
      inputRef.current?.focus({ preventScroll: true });
    }
  }, [hasValue, clearable, clearSectionMode, disabled, readOnly]);

  return (
    <FileButton
      onChange={setValue}
      multiple={multiple}
      accept={accept}
      name={name}
      form={form}
      resetRef={useMergedRef(resetRef, resetRefProp)}
      disabled={readOnly || disabled}
      capture={capture}
      inputProps={fileInputProps}
    >
      {(fileButtonProps) => (
        <InputBase
          component={FileInputButton}
          inputComponent={component || 'button'}
          renderButton={renderRoot}
          fileValue={hasValue ? _value : null}
          valueComponent={ValueComponent}
          descriptionIds={others['aria-describedby']}
          wrapperIds={[
            others.labelProps?.id,
            others.descriptionProps?.id,
            others.errorProps?.id,
            others.warningProps?.id,
            others.successProps?.id,
          ]}
          aria-disabled={readOnly || undefined}
          disabled={disabled}
          ref={mergedInputRef}
          rightSection={rightSection}
          __clearSection={clearButton}
          __clearable={_clearable}
          __clearSectionMode={clearSectionMode}
          {...fileButtonProps}
          {...others}
          __staticSelector="FileInput"
          multiline
          type="button"
          pointer
          __stylesApiProps={props}
          unstyled={unstyled}
          size={size}
          classNames={classNames}
          styles={styles}
          attributes={attributes}
        >
          <Input.Placeholder
            __staticSelector="FileInput"
            classNames={resolvedClassNames}
            styles={resolvedStyles}
            attributes={attributes}
          >
            {placeholder}
          </Input.Placeholder>
        </InputBase>
      )}
    </FileButton>
  );
});

FileInput.classes = InputBase.classes;
FileInput.displayName = '@mantine/core/FileInput';

export namespace FileInput {
  export type Props<Multiple extends boolean = false> = FileInputProps<Multiple>;
  export type Factory = FileInputFactory;
}

import { use, useCallback, useId as useReactId, useRef, useState } from 'react';
import {
  BoxProps,
  createVarsResolver,
  ElementProps,
  extractStyleProps,
  factory,
  Factory,
  Input,
  InputVariant,
  InputWrapperContext,
  PlaceholderPolymorphicProps,
  Popover,
  PopoverProps,
  StylesApiProps,
  useDropdownPress,
  useProps,
  useResolvedStylesApi,
  useStyles,
  InputBase,
  InputClearButtonProps,
  __BaseInputProps,
  __InputStylesNames,
} from '@mantine/core';
import { useId, useMergedRef, useUncontrolled } from '@mantine/hooks';
import { EmojiPickerEmoji } from '../../types';
import { EmojiPicker, EmojiPickerProps } from '../EmojiPicker';
import classes from './EmojiPickerInput.module.css';

export type EmojiPickerInputStylesNames =
  | 'dropdown'
  | 'inputEmoji'
  | 'inputEmojiName'
  | 'inputValue'
  | __InputStylesNames;

export type EmojiPickerInputCssVariables = {
  root: never;
};

export interface EmojiPickerInputProps
  extends
    BoxProps,
    __BaseInputProps,
    StylesApiProps<EmojiPickerInputFactory>,
    ElementProps<'button', 'size' | 'onChange' | 'value' | 'defaultValue'> {
  /** Controlled emoji id value @category state */
  value?: string | null;

  /** Default emoji id value for uncontrolled state @category state */
  defaultValue?: string | null;

  /** Called when value changes @category state */
  onChange?: (value: string | null) => void;

  /** Input placeholder displayed when no emoji is selected @category appearance */
  placeholder?: string;

  /** Determines whether the clear button is displayed @default false @category behavior */
  clearable?: boolean;

  /** Props passed down to the clear button */
  clearButtonProps?: InputClearButtonProps;

  /** Props passed to the `Popover` component, use `opened`, `defaultOpened` and `onOpenedChange` props to control opened state */
  popoverProps?: Omit<PopoverProps, 'children' | 'opened' | 'defaultOpened' | 'onChange'>;

  /** Controlled popover opened state @category state */
  opened?: boolean;

  /** Default popover opened state for uncontrolled mode @category state */
  defaultOpened?: boolean;

  /** Called when popover opened state changes @category state */
  onOpenedChange?: (opened: boolean) => void;

  /** Determines whether the popover closes after emoji is selected @default true @category behavior */
  closeOnSelect?: boolean;

  /** Emoji data object, use `emojiMartAdapter` or `emojibaseAdapter` to convert data @category appearance */
  data: EmojiPickerProps['data'];

  /** Called when an emoji is selected @category behavior */
  onEmojiSelect?: EmojiPickerProps['onEmojiSelect'];

  /** Props passed to the `EmojiPicker` component inside the dropdown */
  pickerProps?: Omit<EmojiPickerProps, 'data' | 'onEmojiSelect'>;

  /** Determines whether the input is in read-only mode @category behavior */
  readOnly?: boolean;

  /** Determines whether the input is disabled @category behavior */
  disabled?: boolean;
}

export type EmojiPickerInputFactory = Factory<{
  props: EmojiPickerInputProps;
  ref: HTMLButtonElement;
  stylesNames: EmojiPickerInputStylesNames;
  vars: EmojiPickerInputCssVariables;
  variant: InputVariant;
}>;

const defaultProps = {
  closeOnSelect: true,
  clearable: false,
  size: 'sm',
} satisfies Partial<EmojiPickerInputProps>;

const varsResolver = createVarsResolver<EmojiPickerInputFactory>(() => ({
  root: {},
}));

function EmojiPickerInputButton({
  valueId,
  descriptionIds,
  inputComponent: Component,
  renderButton,
  ...others
}: React.ComponentProps<'button'> & {
  valueId?: string;
  descriptionIds?: string;
  inputComponent: React.ElementType;
  renderButton?: PlaceholderPolymorphicProps['renderRoot'];
}) {
  const { labelId, describedBy } = use(InputWrapperContext);
  const hasLabel = labelId || others['aria-label'] || others['aria-labelledby'];
  const ids = [
    hasLabel ? valueId : undefined,
    describedBy,
    others['aria-describedby'],
    descriptionIds,
  ]
    .join(' ')
    .split(/\s+/)
    .filter(Boolean);

  const buttonProps = {
    ...others,
    'aria-describedby': Array.from(new Set(ids)).join(' ') || undefined,
  };
  return renderButton ? renderButton(buttonProps) : <Component {...buttonProps} />;
}

export const EmojiPickerInput = factory<EmojiPickerInputFactory>((_props) => {
  const props = useProps('EmojiPickerInput', defaultProps, _props);
  const {
    classNames,
    styles,
    unstyled,
    vars,
    value: valueProp,
    defaultValue,
    onChange,
    placeholder,
    clearable,
    clearButtonProps,
    popoverProps,
    opened: openedProp,
    defaultOpened,
    onOpenedChange,
    closeOnSelect,
    data,
    onEmojiSelect,
    pickerProps,
    readOnly,
    disabled,
    label,
    description,
    error,
    warning,
    success,
    required,
    className,
    style,
    id,
    size,
    variant,
    errorProps,
    warningProps,
    successProps,
    labelProps,
    descriptionProps,
    wrapperProps: _wrapperProps,
    inputContainer,
    inputWrapperOrder,
    withAsterisk,
    mod,
    attributes,
    rightSection,
    component,
    renderRoot,
    ref,
    ...others
  }: typeof props & PlaceholderPolymorphicProps = props;

  const { styleProps, rest } = extractStyleProps(others);
  const inputRef = useRef<HTMLButtonElement>(null);
  const mergedRef = useMergedRef(inputRef, ref);

  const getStyles = useStyles<EmojiPickerInputFactory>({
    name: 'EmojiPickerInput',
    props,
    classes,
    classNames,
    styles,
    unstyled,
    vars,
    varsResolver,
  });

  const { resolvedClassNames, resolvedStyles } = useResolvedStylesApi<EmojiPickerInputFactory>({
    classNames,
    styles,
    props,
  });

  const [value, setValue] = useUncontrolled({
    value: valueProp,
    defaultValue: defaultValue ?? null,
    onChange,
  });

  const [opened, setOpened] = useUncontrolled({
    value: openedProp,
    defaultValue: defaultOpened,
    finalValue: false,
    onChange: onOpenedChange,
  });

  const [skinTone, setSkinTone] = useUncontrolled({
    value: pickerProps?.skinTone,
    defaultValue: pickerProps?.defaultSkinTone,
    finalValue: 0,
    onChange: pickerProps?.onSkinToneChange,
  });

  const selectedEmoji = value ? data.emojis[value] : null;
  const [tonedEmoji, setTonedEmoji] = useState<{ id: string; emoji: string } | null>(null);
  const [prevValue, setPrevValue] = useState(value);
  if (prevValue !== value) {
    setPrevValue(value);
    if (tonedEmoji && tonedEmoji.id !== value) {
      setTonedEmoji(null);
    }
  }
  const displayedEmoji =
    tonedEmoji && tonedEmoji.id === value ? tonedEmoji.emoji : selectedEmoji?.emoji;

  const handleEmojiSelect = useCallback(
    (emoji: EmojiPickerEmoji) => {
      setValue(emoji.id);
      setTonedEmoji({ id: emoji.id, emoji: emoji.emoji });
      onEmojiSelect?.(emoji);
      if (closeOnSelect) {
        setOpened(false);
      }
    },
    [setValue, onEmojiSelect, closeOnSelect, setOpened]
  );

  const handleClear = () => {
    setValue(null);
    setTonedEmoji(null);
    inputRef.current?.focus();
  };

  const pressProps = useDropdownPress<HTMLButtonElement>({
    onPress: () => setOpened(!opened),
    withOverlay: popoverProps?.withOverlay,
    targetType: 'button',
    disabled: disabled || readOnly,
    handlers: rest,
  });

  const _id = useId(id);
  const clearButton =
    clearable && selectedEmoji && !readOnly && !disabled ? (
      <Input.ClearButton
        aria-label="Clear emoji"
        {...clearButtonProps}
        data-clear
        onClick={(event: React.MouseEvent<HTMLButtonElement>) => {
          event.stopPropagation();
          handleClear();
          clearButtonProps?.onClick?.(event);
        }}
      />
    ) : undefined;

  const wrapperProps = useProps('InputWrapper', null, {
    label,
    description,
    error,
    warning,
    success,
    required,
    classNames: resolvedClassNames,
    className,
    __staticSelector: 'EmojiPickerInput',
    __stylesApiProps: props,
    errorProps,
    warningProps,
    successProps,
    labelProps,
    descriptionProps,
    unstyled,
    styles: resolvedStyles,
    size,
    style,
    inputContainer,
    inputWrapperOrder,
    withAsterisk,
    variant,
    mod,
    attributes,
    ..._wrapperProps,
    ...styleProps,
    id: _id,
  });

  const fallbackId = useReactId();
  const defaultValueId = `${_id}-value`;
  const wrapperIds = [
    wrapperProps.labelProps?.id,
    wrapperProps.descriptionProps?.id,
    wrapperProps.errorProps?.id,
    wrapperProps.warningProps?.id,
    wrapperProps.successProps?.id,
  ];
  const generatedValueId = wrapperIds.includes(defaultValueId)
    ? `${fallbackId}-value`
    : defaultValueId;
  const valueId = selectedEmoji
    ? attributes?.inputValue?.id || generatedValueId
    : placeholder
      ? generatedValueId
      : undefined;
  const inputContent = selectedEmoji ? (
    <span {...getStyles('inputValue')} id={valueId}>
      <span {...getStyles('inputEmoji')}>{displayedEmoji}</span>
      <span {...getStyles('inputEmojiName')}>{selectedEmoji.name}</span>
    </span>
  ) : (
    <Input.Placeholder id={valueId}>{placeholder}</Input.Placeholder>
  );

  return (
    <Input.Wrapper {...wrapperProps}>
      <Popover
        __staticSelector="EmojiPickerInput"
        position="bottom-start"
        offset={5}
        trapFocus
        returnFocus
        {...popoverProps}
        id={_id}
        opened={opened}
        onChange={setOpened}
        classNames={resolvedClassNames}
        styles={resolvedStyles}
        unstyled={unstyled}
        disabled={readOnly || disabled}
      >
        <Popover.Target toggleOnPress={false}>
          <Input
            component={EmojiPickerInputButton}
            inputComponent={component || 'button'}
            renderButton={renderRoot}
            valueId={valueId}
            descriptionIds={rest['aria-describedby']}
            aria-disabled={readOnly || undefined}
            type="button"
            pointer
            {...rest}
            ref={mergedRef}
            classNames={resolvedClassNames}
            styles={resolvedStyles}
            __staticSelector="EmojiPickerInput"
            {...pressProps}
            rightSection={rightSection || clearButton}
            disabled={disabled}
            error={error}
            warning={warning}
            success={success}
            size={size}
            variant={variant}
            unstyled={unstyled}
            id={_id}
            attributes={attributes}
            aria-expanded={opened}
          >
            {inputContent}
          </Input>
        </Popover.Target>

        <Popover.Dropdown {...getStyles('dropdown')}>
          <EmojiPicker
            {...pickerProps}
            skinTone={skinTone}
            onSkinToneChange={setSkinTone}
            data={data}
            onEmojiSelect={handleEmojiSelect}
            autoFocus
          />
        </Popover.Dropdown>
      </Popover>
    </Input.Wrapper>
  );
});

EmojiPickerInput.classes = { ...InputBase.classes, ...classes };
EmojiPickerInput.displayName = '@mantine/emoji/EmojiPickerInput';

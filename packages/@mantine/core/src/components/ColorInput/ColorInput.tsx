import { useEffect, useRef, useState } from 'react';
import {
  useDidUpdate,
  useEyeDropper,
  useIsomorphicEffect,
  useMergedRef,
  useUncontrolled,
} from '@mantine/hooks';
import {
  BoxProps,
  createVarsResolver,
  ElementProps,
  factory,
  Factory,
  getSize,
  StylesApiProps,
  useMantineTheme,
  useProps,
  useResolvedStylesApi,
  useStyles,
} from '../../core';
import { ActionIcon } from '../ActionIcon';
import {
  __ColorPickerProps,
  ColorPicker,
  ColorPickerStylesNames,
  convertHsvaTo,
  isColorValid,
  parseColor,
} from '../ColorPicker';
import { ColorSwatch } from '../ColorSwatch';
import { __BaseInputProps, __InputStylesNames, Input, InputVariant } from '../Input';
import { splitInputProps } from '../Input/use-input-props';
import { InputBase } from '../InputBase';
import { Popover, PopoverProps, useDropdownPress, usePopoverContext } from '../Popover';
import { EyeDropperIcon } from './EyeDropperIcon';
import classes from './ColorInput.module.css';

export type ColorInputStylesNames =
  | 'dropdown'
  | 'eyeDropperButton'
  | 'eyeDropperIcon'
  | 'colorPreview'
  | ColorPickerStylesNames
  | __InputStylesNames;

export type ColorInputCssVariables = {
  eyeDropperIcon: '--ci-eye-dropper-icon-size';
  eyeDropperButton: '--ci-button-size';
  colorPreview: '--ci-preview-size';
};

export interface ColorInputProps
  extends
    BoxProps,
    __BaseInputProps,
    __ColorPickerProps,
    StylesApiProps<ColorInputFactory>,
    ElementProps<'input', 'size' | 'onChange' | 'value' | 'defaultValue'> {
  /** If input is not allowed, the user can only pick value with color picker and swatches @category behavior */
  disallowInput?: boolean;

  /** If set, the input value resets to the last known valid value when the input loses focus @default true @category behavior */
  fixOnBlur?: boolean;

  /** Props passed down to the `Popover` component */
  popoverProps?: PopoverProps;

  /** If set, the preview color swatch is displayed in the left section of the input @default true @category appearance */
  withPreview?: boolean;

  /** If set, the eye dropper button is displayed in the right section @default true @category appearance */
  withEyeDropper?: boolean;

  /** An icon to replace the default eye dropper icon @category appearance */
  eyeDropperIcon?: React.ReactNode;

  /** If set, the dropdown is closed when one of the color swatches is clicked @default false @category behavior */
  closeOnColorSwatchClick?: boolean;

  /** Props passed down to the eye dropper button */
  eyeDropperButtonProps?: Record<string, any>;
}

export type ColorInputFactory = Factory<{
  props: ColorInputProps;
  ref: HTMLInputElement;
  stylesNames: ColorInputStylesNames;
  vars: ColorInputCssVariables;
  variant: InputVariant;
}>;

const defaultProps = {
  format: 'hex',
  fixOnBlur: true,
  withPreview: true,
  swatchesPerRow: 10,
  withPicker: true,
  popoverProps: { transitionProps: { transition: 'fade', duration: 0 } },
  withEyeDropper: true,
  size: 'sm',
  leftSectionPointerEvents: 'none',
} satisfies Partial<ColorInputProps>;

const varsResolver = createVarsResolver<ColorInputFactory>((_, { size }) => ({
  eyeDropperIcon: {
    '--ci-eye-dropper-icon-size': getSize(size, 'ci-eye-dropper-icon-size'),
  },

  eyeDropperButton: {
    '--ci-button-size': getSize(size, 'ci-button-size'),
  },

  colorPreview: {
    '--ci-preview-size': getSize(size, 'ci-preview-size'),
  },
}));

function isPickerControlAvailable(control: Element) {
  return (
    !control.matches(':disabled') &&
    !control.closest('[hidden], [inert], [aria-hidden="true"], [aria-disabled="true"]') &&
    control.checkVisibility?.({ visibilityProperty: true }) !== false
  );
}

function getPickerControls(dropdown: HTMLDivElement | null) {
  if (!dropdown || dropdown.style.display === 'none' || dropdown.style.visibility === 'hidden') {
    return [];
  }

  return Array.from(
    dropdown.querySelectorAll<HTMLElement>('[role="slider"], button[data-swatch]')
  ).filter(isPickerControlAvailable);
}

function isPickerFocusTarget(dropdown: HTMLDivElement, target: EventTarget | null) {
  const controls = getPickerControls(dropdown);
  return target === dropdown
    ? dropdown.tabIndex < 0 && controls.length > 0
    : controls.some((control) => control === target);
}

function hasPickerIdConflict(dropdown: HTMLDivElement, id: string) {
  const root = dropdown.getRootNode() as Document | ShadowRoot;
  const existing = root.getElementById(id);
  if (existing !== dropdown) {
    return !!existing;
  }

  const escapedId = globalThis.CSS?.escape?.(id);
  return escapedId
    ? root.querySelectorAll(`#${escapedId}`).length !== 1
    : Array.from(root.querySelectorAll('[id]')).some((node) => node !== dropdown && node.id === id);
}

function getPickerId(input: HTMLInputElement | null, dropdown: HTMLDivElement) {
  if (
    !input?.isConnected ||
    !input.readOnly ||
    !input.matches('input:not([type]), input[type="text"]') ||
    input.hasAttribute('role') ||
    input.hasAttribute('list') ||
    !isPickerControlAvailable(input) ||
    !dropdown.isConnected ||
    !dropdown.id ||
    /\s/.test(dropdown.id) ||
    input.getRootNode() !== dropdown.getRootNode() ||
    getPickerControls(dropdown).length === 0
  ) {
    return undefined;
  }

  return dropdown.id;
}

function ColorInputPopover({
  inputRef,
  dropdownRef,
  canNavigate,
  renderInput,
  id,
  ...others
}: Popover.DropdownProps & {
  inputRef: React.RefObject<HTMLInputElement | null>;
  dropdownRef: React.RefObject<HTMLDivElement | null>;
  canNavigate: boolean | undefined;
  renderInput: (
    controlsId: string | undefined,
    targetProps: Record<string, any>
  ) => React.ReactElement;
}) {
  const ctx = usePopoverContext();
  const [dropdown, setDropdown] = useState<HTMLDivElement | null>(null);
  const [fallbackId, setFallbackId] = useState<string>();
  const [controlsId, setControlsId] = useState<string>();
  const ref = useMergedRef(dropdownRef, setDropdown);
  const active =
    canNavigate && ctx.opened && !ctx.disabled && !ctx.trapFocus && !ctx.referenceHidden;
  const candidateId = active && id === undefined ? ctx.getDropdownId() : undefined;
  const dropdownId = candidateId && candidateId === fallbackId ? candidateId : id;

  useIsomorphicEffect(() => {
    setFallbackId(
      candidateId &&
        !/\s/.test(candidateId) &&
        dropdown?.isConnected &&
        (dropdown.id === candidateId || !hasPickerIdConflict(dropdown, candidateId))
        ? candidateId
        : undefined
    );
  }, [candidateId, ctx, dropdown]);

  useIsomorphicEffect(() => {
    if (!active || !dropdown?.isConnected) {
      setControlsId(undefined);
      return;
    }

    const sync = () => {
      const conflict =
        dropdown.isConnected && dropdown.id && hasPickerIdConflict(dropdown, dropdown.id);
      if (conflict && dropdown.id === candidateId) {
        setFallbackId(undefined);
      }
      setControlsId(conflict ? undefined : getPickerId(inputRef.current, dropdown));
    };
    sync();
    const observer = new MutationObserver(sync);
    const attributeFilter = [
      'hidden',
      'inert',
      'aria-hidden',
      'aria-disabled',
      'disabled',
      'style',
      'class',
    ];
    observer.observe(dropdown, {
      attributeFilter: [...attributeFilter, 'id', 'role', 'data-swatch'],
      subtree: true,
      childList: true,
    });
    for (const element of [inputRef.current, dropdown.parentElement]) {
      for (let node = element; node; node = node.parentElement) {
        observer.observe(node, { attributeFilter });
      }
    }
    return () => observer.disconnect();
  }, [active, candidateId, ctx, dropdown, dropdownId, inputRef]);

  return (
    <>
      <Popover.Target ref={inputRef} toggleOnPress={false}>
        {renderInput(active ? controlsId : undefined, ctx.targetProps)}
      </Popover.Target>
      <Popover.Dropdown {...others} id={dropdownId} ref={ref} />
    </>
  );
}

function getActiveElement(element: Element) {
  return (element.getRootNode() as Document | ShadowRoot).activeElement;
}

function canMoveFocus(event: React.KeyboardEvent) {
  return (
    !event.defaultPrevented &&
    !event.nativeEvent.isComposing &&
    !event.altKey &&
    !event.ctrlKey &&
    !event.metaKey &&
    getActiveElement(event.target as HTMLElement) === event.target
  );
}

function allowsHexFeedback(props: Record<string, any>) {
  return (
    !props.component &&
    !props.renderRoot &&
    !props.role &&
    (!props.type || props.type === 'text') &&
    !props.list &&
    !props.disabled &&
    !props.readOnly &&
    !props.hidden &&
    !props.inert &&
    props.withAria !== false &&
    props.error == null &&
    props.warning == null &&
    props.success == null &&
    !('aria-invalid' in props) &&
    !('aria-errormessage' in props) &&
    !['aria-disabled', 'aria-readonly', 'aria-hidden'].some(
      (key) => props[key] === 'true' || props[key] === true
    )
  );
}

export const ColorInput = factory<ColorInputFactory>((_props) => {
  const theme = useMantineTheme();
  const props = useProps(['Input', 'InputWrapper', 'ColorInput'], defaultProps, _props);
  const {
    classNames,
    styles,
    unstyled,
    disallowInput,
    fixOnBlur,
    popoverProps,
    withPreview,
    withEyeDropper,
    eyeDropperIcon,
    closeOnColorSwatchClick,
    eyeDropperButtonProps,
    value,
    defaultValue,
    onChange,
    onChangeEnd,
    onCompositionEnd,
    onFocus,
    onBlur,
    onKeyDown,
    inputProps,
    format = 'hex',
    wrapperProps,
    readOnly,
    withPicker,
    swatches,
    disabled,
    leftSection,
    rightSection,
    swatchesPerRow,
    fullWidth,
    ...others
  } = splitInputProps(props);

  const getStyles = useStyles<ColorInputFactory>({
    name: 'ColorInput',
    props,
    classes,
    classNames,
    styles,
    unstyled,
    rootSelector: 'wrapper',
    vars: props.vars,
    varsResolver,
  });

  const { resolvedClassNames, resolvedStyles } = useResolvedStylesApi<ColorInputFactory>({
    classNames,
    styles,
    props,
  });

  const [dropdownOpened, setDropdownOpened] = useState(false);
  const [returnAfterSelection, setReturnAfterSelection] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const movingFocus = useRef(false);
  const pickerFocused = useRef(false);
  const outsidePress = useRef(false);
  const { trapFocus, onDismiss } = useProps('Popover', null, {
    trapFocus: popoverProps?.trapFocus,
    onDismiss: popoverProps?.onDismiss,
  });
  const pickerDisabled =
    disabled ||
    readOnly ||
    (withPicker === false && (!Array.isArray(swatches) || swatches.length === 0));
  const opened = popoverProps?.opened ?? dropdownOpened;
  const canManagePickerFocus = !pickerDisabled && !trapFocus && opened;
  const canNavigate = disallowInput && canManagePickerFocus;
  const dropdownProps = useProps<Popover.DropdownProps, null>('PopoverDropdown', null, {});
  const [lastValidValue, setLastValidValue] = useState('');
  const [rejectedHex, setRejectedHex] = useState<string | null>(null);
  const composing = useRef(false);
  const [_value, setValue, controlled] = useUncontrolled({
    value,
    defaultValue,
    finalValue: '',
    onChange,
  });

  const inputAttributes = inputProps.attributes?.input ?? {};
  const canReportHexError =
    fixOnBlur &&
    !controlled &&
    !disallowInput &&
    !theme.components.PopoverTarget?.defaultProps &&
    !('aria-invalid' in _props) &&
    allowsHexFeedback(props) &&
    wrapperProps.error == null &&
    wrapperProps.warning == null &&
    wrapperProps.success == null &&
    allowsHexFeedback(inputAttributes) &&
    !['value', 'onChange', 'onBlur'].some((key) => key in inputAttributes);

  const canReportOnTarget = (targetProps: Record<string, any>) =>
    canReportHexError &&
    allowsHexFeedback(targetProps) &&
    !['attributes', 'value', 'onChange', 'onBlur'].some((key) => key in targetProps);

  const checkHexEdit = (text: string, targetProps: Record<string, any>) => {
    setRejectedHex(
      !composing.current &&
        text.startsWith('#') &&
        !/^#[0-9a-f]{0,8}$/i.test(text) &&
        canReportOnTarget(targetProps)
        ? text
        : null
    );
  };

  useEffect(() => {
    if (rejectedHex !== null && (!canReportHexError || rejectedHex !== _value)) {
      setRejectedHex(null);
    }
  }, [canReportHexError, rejectedHex, _value]);

  const { supported: eyeDropperSupported, open: openEyeDropper } = useEyeDropper();

  const eyeDropper = (
    <ActionIcon
      aria-label="Pick color with eye dropper"
      {...eyeDropperButtonProps}
      {...getStyles('eyeDropperButton', {
        className: eyeDropperButtonProps?.className,
        style: eyeDropperButtonProps?.style,
      })}
      variant="subtle"
      color="gray"
      unstyled={unstyled}
      onClick={() =>
        openEyeDropper()
          .then((payload) => {
            if (payload?.sRGBHex) {
              const color = convertHsvaTo(format, parseColor(payload.sRGBHex));
              setValue(color);
              onChangeEnd?.(color);
            }
          })
          .catch(() => {})
      }
    >
      {eyeDropperIcon || <EyeDropperIcon {...getStyles('eyeDropperIcon')} />}
    </ActionIcon>
  );

  const moveFocus = (target: HTMLElement | null | undefined) => {
    if (!target) {
      return false;
    }

    movingFocus.current = true;
    try {
      target.focus();
      return getActiveElement(target) === target;
    } finally {
      movingFocus.current = false;
    }
  };

  const returnToInput = () => {
    const dropdown = dropdownRef.current;
    if (pickerFocused.current && dropdown?.contains(getActiveElement(dropdown))) {
      moveFocus(inputRef.current);
    }
  };

  const handleControlledDismiss: NonNullable<PopoverProps['onDismiss']> = (reason) => {
    outsidePress.current = reason === 'outside-press';
    onDismiss?.(reason);
    if (reason === 'escape-key') {
      returnToInput();
    }
  };

  const handleInputKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    onKeyDown?.(event);
    if (
      (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') ||
      event.shiftKey ||
      event.repeat ||
      !event.currentTarget.readOnly ||
      !canMoveFocus(event)
    ) {
      return;
    }

    const controls = getPickerControls(dropdownRef.current);
    if (moveFocus(controls[event.key === 'ArrowDown' ? 0 : controls.length - 1])) {
      event.preventDefault();
    }
  };

  const handleDropdownKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    dropdownProps.onKeyDown?.(event);
    if (event.key !== 'Tab' || !pickerFocused.current || !canMoveFocus(event)) {
      return;
    }

    const controls = getPickerControls(event.currentTarget);
    const index = controls.indexOf(event.target as HTMLElement);
    const next = controls[index + (event.shiftKey ? -1 : 1)] ?? inputRef.current;
    if (index !== -1 && moveFocus(next)) {
      event.preventDefault();
    }
  };

  const handleDropdownBlur = (event: React.FocusEvent<HTMLDivElement>) => {
    dropdownProps.onBlur?.(event);
    if (
      pickerFocused.current &&
      !movingFocus.current &&
      (event.relatedTarget || !event.target.matches(':disabled')) &&
      event.relatedTarget !== inputRef.current &&
      !event.currentTarget.contains(event.relatedTarget)
    ) {
      pickerFocused.current = false;
      setDropdownOpened(false);
    }
  };

  useIsomorphicEffect(() => {
    const dismissed = outsidePress.current;
    outsidePress.current = false;
    if (returnAfterSelection) {
      setReturnAfterSelection(false);
    }

    if (!pickerFocused.current) {
      return;
    }

    if (disabled) {
      pickerFocused.current = false;
      setDropdownOpened(false);
      return;
    }

    const input = inputRef.current;
    if (
      !input ||
      trapFocus ||
      (!opened && !returnAfterSelection && (dismissed || popoverProps?.opened !== false))
    ) {
      return;
    }

    const dropdown = dropdownRef.current;
    const active = getActiveElement(dropdown ?? input) ?? input.ownerDocument.activeElement;
    if (
      !active ||
      active === input.ownerDocument.body ||
      (dropdown?.contains(active) &&
        (returnAfterSelection || !canManagePickerFocus || !isPickerControlAvailable(active)))
    ) {
      moveFocus(input);
    }
  });

  useDidUpdate(() => {
    if (!canManagePickerFocus) {
      pickerFocused.current = false;
    }
  }, [canManagePickerFocus]);

  const openDropdown = () => setDropdownOpened(true);
  const pressProps = useDropdownPress<HTMLInputElement>({
    onPress: openDropdown,
    withOverlay: popoverProps?.withOverlay,
    openOnFocus: openDropdown,
    shouldOpenOnFocus: () => !pickerFocused.current,
    disabled: pickerDisabled,
    handlers: {
      ...others,
      onFocus: (event) => {
        pickerFocused.current = false;
        onFocus?.(event);
      },
    },
  });

  const handleInputBlur = (event: React.FocusEvent<HTMLInputElement>) => {
    composing.current = false;
    setRejectedHex(null);
    const dropdown = dropdownRef.current;
    const enteringPicker =
      canManagePickerFocus &&
      ((disallowInput && movingFocus.current) ||
        (dropdown?.contains(event.relatedTarget) &&
          (disallowInput || isPickerFocusTarget(dropdown, event.relatedTarget))));
    pickerFocused.current = !!enteringPicker;
    if (fixOnBlur && (!enteringPicker || (_value.trim() && !isColorValid(_value)))) {
      setValue(lastValidValue);
    }
    onBlur?.(event);
    if (!enteringPicker) {
      setDropdownOpened(false);
    }
  };

  useEffect(() => {
    if (isColorValid(_value) || _value.trim() === '') {
      setLastValidValue(_value);
    }
  }, [_value]);

  useDidUpdate(() => {
    if (isColorValid(_value)) {
      setValue(convertHsvaTo(format, parseColor(_value)));
    }
  }, [format]);

  return (
    <Input.Wrapper
      {...wrapperProps}
      classNames={resolvedClassNames}
      styles={resolvedStyles}
      __staticSelector="ColorInput"
    >
      <Popover
        __staticSelector="ColorInput"
        position="bottom-start"
        offset={5}
        opened={dropdownOpened}
        width={fullWidth ? 'target' : undefined}
        {...popoverProps}
        onChange={(opened) => {
          setDropdownOpened(opened);
          popoverProps?.onChange?.(opened);
        }}
        onDismiss={
          canManagePickerFocus && popoverProps?.opened
            ? handleControlledDismiss
            : popoverProps?.onDismiss
        }
        classNames={resolvedClassNames}
        styles={resolvedStyles}
        unstyled={unstyled}
        withRoles={false}
        disabled={pickerDisabled}
      >
        <ColorInputPopover
          inputRef={inputRef}
          dropdownRef={dropdownRef}
          canNavigate={canNavigate}
          id={dropdownProps.id}
          renderInput={(controlsId, targetProps) => (
            <Input<'input'>
              autoComplete="off"
              aria-controls={controlsId}
              {...others}
              {...inputProps}
              {...(rejectedHex === _value &&
                canReportOnTarget(targetProps) && {
                  attributes: {
                    ...inputProps.attributes,
                    input: { 'aria-invalid': true, ...inputProps.attributes?.input },
                  },
                })}
              classNames={resolvedClassNames}
              styles={resolvedStyles}
              disabled={disabled}
              __staticSelector="ColorInput"
              {...pressProps}
              onBlur={handleInputBlur}
              onKeyDown={canNavigate ? handleInputKeyDown : onKeyDown}
              spellCheck={false}
              value={_value}
              onCompositionEnd={(event) => {
                if (composing.current) {
                  composing.current = false;
                  checkHexEdit(event.currentTarget.value, targetProps);
                }
                onCompositionEnd?.(event);
              }}
              onChange={(event) => {
                const inputValue = event.currentTarget.value;
                setValue(inputValue);
                composing.current = (event.nativeEvent as InputEvent).isComposing;
                checkHexEdit(inputValue, targetProps);
                if (isColorValid(inputValue)) {
                  onChangeEnd?.(convertHsvaTo(format, parseColor(inputValue)));
                }
              }}
              leftSection={
                leftSection ||
                (withPreview ? (
                  <ColorSwatch
                    color={isColorValid(_value) ? _value : '#fff'}
                    size="var(--ci-preview-size)"
                    {...getStyles('colorPreview')}
                  />
                ) : null)
              }
              readOnly={disallowInput || readOnly}
              pointer={disallowInput}
              unstyled={unstyled}
              rightSection={
                rightSection ||
                (withEyeDropper && !disabled && !readOnly && eyeDropperSupported
                  ? eyeDropper
                  : null)
              }
            />
          )}
          onKeyDown={canManagePickerFocus ? handleDropdownKeyDown : undefined}
          onBlur={canManagePickerFocus ? handleDropdownBlur : undefined}
          onMouseDown={(event) => event.preventDefault()}
          className={classes.dropdown}
        >
          <ColorPicker
            __staticSelector="ColorInput"
            value={_value}
            onChange={setValue}
            onChangeEnd={onChangeEnd}
            format={format}
            swatches={swatches}
            swatchesPerRow={swatchesPerRow}
            withPicker={withPicker}
            size={inputProps.size}
            focusable={false}
            unstyled={unstyled}
            styles={resolvedStyles}
            classNames={resolvedClassNames}
            onColorSwatchClick={() => {
              if (closeOnColorSwatchClick) {
                if (pickerFocused.current) {
                  setReturnAfterSelection(true);
                }
                setDropdownOpened(false);
              }
            }}
            attributes={wrapperProps.attributes}
            fullWidth={fullWidth}
          />
        </ColorInputPopover>
      </Popover>
    </Input.Wrapper>
  );
});

ColorInput.classes = InputBase.classes;
ColorInput.varsResolver = varsResolver;
ColorInput.displayName = '@mantine/core/ColorInput';

export namespace ColorInput {
  export type Props = ColorInputProps;
  export type StylesNames = ColorInputStylesNames;
  export type CssVariables = ColorInputCssVariables;
  export type Factory = ColorInputFactory;
}

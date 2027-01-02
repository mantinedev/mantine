import { use, useId as useReactId, useRef, useState } from 'react';
import cx from 'clsx';
import {
  __BaseInputProps,
  __InputStylesNames,
  BoxProps,
  Button,
  ButtonProps,
  ClearSectionMode,
  Drawer,
  DrawerProps,
  ElementProps,
  factory,
  Factory,
  Input,
  InputVariant,
  InputWrapperContext,
  MantineSize,
  Modal,
  ModalProps,
  Pill,
  PillsInput,
  PlaceholderPolymorphicProps,
  Popover,
  PopoverProps,
  StylesApiProps,
  useDropdownPress,
  useInputProps,
  useMantineTheme,
  usePopoverContext,
  useProps,
  useStyles,
} from '@mantine/core';
import { useDidUpdate, useDisclosure, useId, useMergedRef } from '@mantine/hooks';
import { DatePickerType } from '../../types';
import { DateFormatter } from '../../utils';
import { useDatesContext } from '../DatesProvider';
import { HiddenDatesInput, HiddenDatesInputValue } from '../HiddenDatesInput';
import { DatesDropdownProvider } from './DatesDropdown.context';
import { getDatesPopoverMiddlewares } from './get-dates-popover-middlewares/get-dates-popover-middlewares';
import { getSheetPickerProps } from './get-sheet-picker-props/get-sheet-picker-props';
import {
  PickerDropdownType,
  ResponsivePickerDropdownType,
} from './use-resolved-dropdown-type/use-resolved-dropdown-type';
import classes from './PickerInputBase.module.css';

export type PickerInputPillsStylesNames = 'pill' | 'pillsList' | 'inputField';

export type PickerInputBaseStylesNames =
  | __InputStylesNames
  | 'submitButton'
  | PickerInputPillsStylesNames;

export type PickerInputValueDisplay = 'text' | 'pills';

export interface DateInputSharedProps
  extends
    Omit<__BaseInputProps, 'size'>,
    ElementProps<'button', 'defaultValue' | 'value' | 'onChange' | 'type'> {
  /** Determines whether the dropdown is closed when date is selected, not applicable with `type="multiple"`. Ignored in `modal` and `drawer` dropdown types while `applyOnSubmit` is enabled @default true @category behavior */
  closeOnChange?: boolean;

  /** Type of the dropdown: `'popover'`, `'modal'`, `'drawer'` or an object with breakpoints, for example `{ base: 'drawer', sm: 'popover' }`. Object keys can be `theme.breakpoints` keys or custom values in px, for example `{ base: 'drawer', 600: 'popover' }` @default { base: 'drawer', sm: 'popover' } @category appearance */
  dropdownType?: ResponsivePickerDropdownType;

  /** Props passed down to `Popover` component. `opened` and `onChange` control the dropdown opened state with every `dropdownType` */
  popoverProps?: Partial<Omit<PopoverProps, 'children'>>;

  /** Props passed down to `Modal` component */
  modalProps?: Partial<Omit<ModalProps, 'children'>>;

  /** Props passed down to `Drawer` component */
  drawerProps?: Partial<Omit<DrawerProps, 'children'>>;

  /** Determines whether the selected value is applied only when the submit button is pressed when the dropdown is rendered in `modal` or `drawer`. If set to `false`, the value is applied on selection, same as with `dropdownType="popover"` @default true @category behavior */
  applyOnSubmit?: boolean;

  /** Label of the submit button, overrides `submitButtonLabel` from `DatesProvider` settings @default 'Save' @category appearance */
  submitButtonLabel?: string;

  /** Props passed down to the submit button */
  submitButtonProps?: ButtonProps & ElementProps<'button'>;

  /** If set, clear button is displayed in the `rightSection` when the component has value. Ignored if `rightSection` prop is set. @default false @category behavior */
  clearable?: boolean;

  /** Determines how the clear button and rightSection are rendered @default 'both' @category appearance */
  clearSectionMode?: ClearSectionMode;

  /** Props passed down to the clear button */
  clearButtonProps?: React.ComponentProps<'button'>;

  /** If set, the component value cannot be changed by the user @category behavior */
  readOnly?: boolean;

  /** Determines whether dates values should be sorted before `onChange` call, only applicable with type="multiple" @default true @category state */
  sortDates?: boolean;

  /** Separator between range value @category appearance */
  labelSeparator?: string;

  /** Input placeholder @category appearance */
  placeholder?: string;

  /** A function to format selected dates values into a string. By default, date is formatted based on the input type. @category appearance */
  valueFormatter?: DateFormatter;

  /** How the value is displayed with `type="multiple"`: `'text'` joins the dates into one string, `'pills'` renders a removable pill per date, like `MultiSelect`. Ignored with other types. @default 'text' @category appearance */
  valueDisplay?: PickerInputValueDisplay;

  /** Called when the dropdown is closed @category behavior */
  onDropdownClose?: () => void;
}

export interface PickerInputBaseProps
  extends
    BoxProps,
    Omit<DateInputSharedProps, 'dropdownType' | 'applyOnSubmit'>,
    Omit<StylesApiProps<PickerInputBaseFactory>, 'classNames' | 'styles'> {
  classNames?: Partial<Record<string, string>>;
  styles?: Partial<Record<string, React.CSSProperties>>;
  __staticSelector?: string;
  /** Resolved dropdown type @category appearance */
  dropdownType?: PickerDropdownType;
  /** @category appearance */
  children: React.ReactNode;
  /** @category state */
  formattedValue: string | null | undefined;
  /** @category state */
  dropdownHandlers: ReturnType<typeof useDisclosure>[1];
  /** @category state */
  dropdownOpened: boolean;
  /** @category behavior */
  onClear: () => void;
  /** @category appearance */
  shouldClear: boolean;
  /** @category state */
  value: HiddenDatesInputValue;
  /** @category state */
  type: DatePickerType;
  /** @category appearance */
  size?: MantineSize;
  /** @category state */
  withTime?: boolean;

  /** Set when the dropdown content includes presets, reduces dropdown start padding @category appearance */
  withPresets?: boolean;

  /** Called when the submit button is pressed, the button is rendered in `modal` and `drawer` dropdown types only when this handler is set @category behavior */
  onDropdownSubmit?: () => void;

  /** Labels of the pills rendered with `valueDisplay="pills"`, one per selected date @category state */
  pillsLabels?: string[];

  /** Called with the index of the pill to remove with `valueDisplay="pills"` @category behavior */
  onRemovePill?: (index: number) => void;

  /** Disables the submit button @category behavior */
  submitDisabled?: boolean;

  /** Determines whether the drawer sheet container receives initial focus, set to `false` when the dropdown content requests focus itself @default true @category behavior */
  sheetAutofocus?: boolean;
}

export type PickerInputBaseFactory = Factory<{
  props: PickerInputBaseProps;
  ref: HTMLButtonElement;
  stylesNames: PickerInputBaseStylesNames;
  variant: InputVariant;
}>;

function PickerInputButton({
  valueId,
  ariaProps,
  rootProps: { component: Component = 'button', renderRoot },
  ...others
}: React.ComponentProps<'button'> & {
  valueId?: string;
  ariaProps: React.AriaAttributes;
  rootProps: PlaceholderPolymorphicProps;
}) {
  const { describedBy } = use(InputWrapperContext);
  const descriptionIds = [
    valueId,
    describedBy,
    others['aria-describedby'],
    ariaProps['aria-describedby'],
  ]
    .join(' ')
    .split(/\s+/)
    .filter(Boolean);

  const props = {
    ...others,
    ...ariaProps,
    'aria-describedby': Array.from(new Set(descriptionIds)).join(' ') || undefined,
  };

  return renderRoot ? renderRoot(props) : <Component {...props} />;
}

const pillPresentationProps = new Set([
  'lang',
  'dir',
  'className',
  'classNames',
  'style',
  'styles',
  'color',
  'radius',
  'size',
  'variant',
  'unstyled',
]);

function hasOnlyPillMetadata(props: unknown, allowed: string[] = []) {
  return (
    props === undefined ||
    (props !== null &&
      typeof props === 'object' &&
      Object.keys(props).every(
        (key) => key.startsWith('data-') || pillPresentationProps.has(key) || allowed.includes(key)
      ))
  );
}

function useReadOnlyPillIds(
  inputId: string,
  labels: string[] | undefined,
  pillId: string | undefined,
  canDescribeByLabel: boolean
) {
  const labelId = useReactId();
  const text = labels?.every((label) => typeof label === 'string') ? labels : undefined;
  const fixedId = pillId && pillId !== inputId && !/\s/.test(pillId) ? pillId : undefined;
  const singleId = text?.length === 1 && canDescribeByLabel ? fixedId : undefined;
  const [previous, setPrevious] = useState({ text, singleId, revision: 0 });
  if (text?.length !== previous.text?.length || singleId !== previous.singleId) {
    setPrevious({ text, singleId, revision: 0 });
  } else if (text?.some((label, index) => label !== previous.text?.[index])) {
    setPrevious({ text, singleId, revision: previous.revision + 1 });
  }

  const pillLabelId = singleId && previous.revision ? `${labelId}-${previous.revision}` : undefined;
  const pillIds = labels?.map((_, index) => {
    if (index === 0 && fixedId) {
      return fixedId;
    }

    const suffix = previous.revision && index === labels.length - 1 ? `-r${previous.revision}` : '';
    const id = `${inputId}-pill-${index}${suffix}`;
    return id === pillId ? `${id}-value` : id;
  });

  return { pillIds, pillLabelId };
}

function PickerPillsTarget({
  inputId,
  children,
  'aria-haspopup': hasPopup,
  'aria-controls': controls,
  ...others
}: Omit<React.ComponentProps<typeof PillsInput>, 'children'> & {
  inputId: string;
  children: (props: React.AriaAttributes) => React.ReactNode;
}) {
  return (
    <PillsInput {...others} id={inputId} aria-expanded={undefined}>
      {children({ 'aria-haspopup': hasPopup, 'aria-controls': controls })}
    </PillsInput>
  );
}

function PickerInputDropdown({
  labelProps,
  ...others
}: React.ComponentProps<typeof Popover.Dropdown> & { labelProps: React.AriaAttributes }) {
  const ctx = usePopoverContext();
  return (
    <Popover.Dropdown
      {...others}
      inert={!ctx.opened || undefined}
      aria-modal={(ctx.opened && ctx.withRoles && ctx.trapFocus) || undefined}
      renderRoot={(props) => {
        if (!ctx.withRoles || props['aria-labelledby'] !== ctx.getTargetId()) {
          return <div {...props} />;
        }

        return (
          <div {...props} aria-labelledby={undefined} {...(!props['aria-label'] && labelProps)} />
        );
      }}
    />
  );
}

export const PickerInputBase = factory<PickerInputBaseFactory>((_props) => {
  const {
    inputProps,
    wrapperProps,
    placeholder,
    classNames,
    styles,
    unstyled,
    popoverProps,
    modalProps,
    drawerProps,
    dropdownType = 'popover',
    submitButtonLabel,
    submitButtonProps,
    onDropdownSubmit,
    submitDisabled,
    sheetAutofocus,
    children,
    formattedValue,
    dropdownHandlers,
    dropdownOpened,
    onClick,
    clearable,
    clearSectionMode,
    onClear,
    clearButtonProps,
    rightSection,
    shouldClear,
    readOnly,
    disabled,
    value,
    name,
    form,
    type,
    onDropdownClose,
    withTime,
    withPresets,
    valueDisplay,
    pillsLabels,
    onRemovePill,
    ref,
    component,
    renderRoot,
    ...others
  } = useInputProps(
    'PickerInputBase',
    { size: 'sm' },
    _props as typeof _props & PlaceholderPolymorphicProps
  );

  const inputRef = useRef<HTMLButtonElement>(null);
  const fieldRef = useRef<HTMLInputElement>(null);
  const mergedInputRef = useMergedRef(inputRef, ref);
  const mergedFieldRef = useMergedRef(fieldRef, ref as unknown as React.Ref<HTMLInputElement>);
  const withPills = valueDisplay === 'pills' && type === 'multiple';
  const inputId = useId(inputProps.id);
  const overlayId = `${inputId}-dropdown`;
  const dropdownRef = useRef<HTMLDivElement>(null);
  const keyboardInteractionRef = useRef(false);
  const pendingClearRef = useRef<HTMLButtonElement>(null);

  const getStyles = useStyles<PickerInputBaseFactory>({
    name: inputProps.__staticSelector ?? 'PickerInputBase',
    classes,
    props: _props,
    classNames,
    styles,
    unstyled,
    attributes: inputProps.attributes,
  });

  useDidUpdate(() => {
    if (dropdownOpened) {
      keyboardInteractionRef.current = false;
      return;
    }

    if (keyboardInteractionRef.current) {
      const activeElement = document.activeElement;
      const focusLost =
        !activeElement ||
        activeElement === document.body ||
        !!dropdownRef.current?.contains(activeElement);

      if (focusLost) {
        (inputRef.current ?? fieldRef.current)?.focus({ preventScroll: true });
      }
    }

    onDropdownClose?.();
  }, [dropdownOpened]);

  useDidUpdate(() => {
    const button = pendingClearRef.current;
    pendingClearRef.current = null;
    if (
      button &&
      !shouldClear &&
      !disabled &&
      !readOnly &&
      !button.isConnected &&
      button.ownerDocument.activeElement === button.ownerDocument.body
    ) {
      (inputRef.current ?? fieldRef.current)?.focus({ preventScroll: true });
    }
  }, [shouldClear, clearable, disabled, readOnly]);

  const clearButton = (
    <Input.ClearButton
      unstyled={unstyled}
      {...clearButtonProps}
      onBlur={(event) => {
        pendingClearRef.current = null;
        clearButtonProps?.onBlur?.(event);
      }}
      onClick={(event) => {
        const button = event.currentTarget;
        pendingClearRef.current =
          event.detail === 0 && button.ownerDocument.activeElement === button ? button : null;
        if (clearButtonProps?.onClick) {
          clearButtonProps.onClick(event);
        } else if (!event.defaultPrevented) {
          onClear();
        }

        if (event.defaultPrevented) {
          pendingClearRef.current = null;
        }
      }}
    />
  );

  const handleClose = () => {
    dropdownHandlers.close();
  };

  const isPopover = dropdownType === 'popover';
  const isModal = dropdownType === 'modal';
  const isSheet = dropdownType === 'drawer';
  const popoverDisabled = disabled || popoverProps?.disabled || !isPopover || readOnly;
  const ctx = useDatesContext();
  const pressProps = useDropdownPress<HTMLElement>({
    onPress: () => dropdownHandlers.toggle(),
    onClickPrevented: dropdownOpened ? dropdownHandlers.open : dropdownHandlers.close,
    withOverlay: !isPopover || popoverProps?.withOverlay,
    targetType: withPills ? 'input' : 'button',
    fieldRef: withPills ? fieldRef : undefined,
    disabled: disabled || readOnly || (isPopover && popoverProps?.disabled),
    handlers: others,
  });

  const handleClick = (event: React.MouseEvent<HTMLElement>) => {
    onClick?.(event as React.MouseEvent<HTMLButtonElement>);
    pressProps.onClick(event);
  };

  const submitButton =
    !isPopover && onDropdownSubmit ? (
      <Button
        size={isSheet ? getSheetPickerProps(inputProps.size).size : inputProps.size}
        fullWidth
        variant="default"
        unstyled={unstyled}
        {...submitButtonProps}
        disabled={submitDisabled || submitButtonProps?.disabled}
        {...getStyles('submitButton', {
          className: submitButtonProps?.className,
          style: submitButtonProps?.style,
        })}
        onClick={(event) => {
          submitButtonProps?.onClick?.(event);
          onDropdownSubmit();
        }}
      >
        {ctx.getSubmitButtonLabel(submitButtonLabel)}
      </Button>
    ) : null;

  const content = (
    <DatesDropdownProvider
      value={{
        preventFocus: false,
        stopPropagation: isPopover,
        layout: isSheet ? 'sheet' : 'default',
      }}
    >
      {children}
      {submitButton}
    </DatesDropdownProvider>
  );

  const overlayProps = isModal ? modalProps : drawerProps;
  const overlayClosed = !isPopover && !(overlayProps?.opened ?? dropdownOpened);
  const overlayName = isModal ? 'Modal' : 'Drawer';
  const { attributes: overlayAttributes } = useProps(
    overlayClosed && !overlayProps?.attributes ? [`${overlayName}Root`, overlayName] : [],
    null,
    { attributes: overlayProps?.attributes }
  );
  const exitProps = overlayClosed
    ? { attributes: { ...overlayAttributes, inner: { ...overlayAttributes?.inner, inert: true } } }
    : undefined;
  const targetAriaProps: React.AriaAttributes =
    !isPopover && !readOnly && !disabled
      ? {
          'aria-haspopup': 'dialog',
          'aria-expanded': withPills ? undefined : dropdownOpened,
          'aria-controls': dropdownOpened ? `${overlayProps?.id || overlayId}-body` : undefined,
        }
      : {};
  const ariaProps: React.AriaAttributes & Record<string, unknown> = {};
  const targetProps: Record<string, unknown> = {};
  for (const [key, prop] of Object.entries(others)) {
    const props = key.startsWith('aria-') ? ariaProps : targetProps;
    props[key] = prop;
  }

  const labelId =
    wrapperProps.label && wrapperProps.inputWrapperOrder?.includes('label') !== false
      ? wrapperProps.labelProps?.id || `${inputId}-label`
      : undefined;
  const fieldAttributes = inputProps.attributes?.[withPills ? 'inputField' : 'input'];
  const fieldDescription =
    (fieldAttributes?.['aria-description'] ?? ariaProps['aria-description']) ||
    fieldAttributes?.title;
  const { components } = useMantineTheme();
  const pill = inputProps.attributes?.pill;
  const pillAttributes = pill?.attributes;
  const wrapperIds = [
    labelId,
    wrapperProps.descriptionProps?.id,
    wrapperProps.errorProps?.id,
    wrapperProps.warningProps?.id,
    wrapperProps.successProps?.id,
  ];
  const canDescribeByLabel =
    pillsLabels?.length === 1 &&
    typeof pill?.id === 'string' &&
    !component &&
    !renderRoot &&
    !wrapperProps.inputContainer &&
    hasOnlyPillMetadata(components.Pill?.defaultProps) &&
    hasOnlyPillMetadata(components.PillsInputField?.defaultProps) &&
    hasOnlyPillMetadata(pill, ['id', 'attributes']) &&
    hasOnlyPillMetadata(pillAttributes, ['root', 'label']) &&
    hasOnlyPillMetadata(pillAttributes?.root) &&
    hasOnlyPillMetadata(pillAttributes?.label) &&
    ![
      ...wrapperIds,
      ariaProps['aria-labelledby'],
      fieldAttributes?.['aria-labelledby'],
      ariaProps['aria-describedby'],
      fieldAttributes?.['aria-describedby'],
    ]
      .join(' ')
      .split(/\s+/)
      .includes(pill.id);
  const { pillIds, pillLabelId } = useReadOnlyPillIds(
    inputId,
    withPills && readOnly && !disabled && !fieldDescription ? (pillsLabels ?? []) : undefined,
    pill?.id,
    canDescribeByLabel
  );
  const pillDescriptionProps = pillIds && {
    'aria-describedby':
      [
        pillLabelId ?? pillIds.join(' '),
        fieldAttributes?.['aria-describedby'],
        ariaProps['aria-describedby'],
      ]
        .filter(Boolean)
        .join(' ') || undefined,
  };
  const labelledBy = ariaProps['aria-labelledby'] ?? fieldAttributes?.['aria-labelledby'];
  const ariaLabel = ariaProps['aria-label'] ?? fieldAttributes?.['aria-label'];
  const fallbackId = useReactId();
  const defaultValueId = `${inputId}-value`;
  const generatedValueId = wrapperIds.includes(defaultValueId)
    ? `${fallbackId}-value`
    : defaultValueId;
  const valueId =
    (labelId || labelledBy || ariaLabel) && (formattedValue || placeholder)
      ? generatedValueId
      : undefined;

  const dialogLabelProps: React.AriaAttributes =
    withPills && ariaLabel && !labelledBy
      ? { 'aria-label': ariaLabel }
      : { 'aria-labelledby': labelledBy || (withPills && labelId) || inputId };
  const contentAttributes = overlayProps?.attributes?.content;
  const overlayLabelProps =
    overlayProps?.title || overlayProps?.['aria-label'] || overlayProps?.['aria-labelledby']
      ? undefined
      : contentAttributes?.['aria-label'] || contentAttributes?.['aria-labelledby']
        ? {
            'aria-label': contentAttributes['aria-label'],
            'aria-labelledby': contentAttributes['aria-labelledby'],
          }
        : dialogLabelProps;

  const clearSectionProps = {
    __clearSection: clearButton,
    __clearable: clearable && shouldClear && !readOnly && !disabled,
    __clearSectionMode: clearSectionMode,
  };

  const inputClassNames = {
    ...classNames,
    input: cx(classes.input, (classNames as any)?.input),
  };

  const handleFieldKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (readOnly || disabled || event.defaultPrevented) {
      return;
    }

    if (event.key === 'Backspace' && pillsLabels && pillsLabels.length > 0) {
      event.preventDefault();
      onRemovePill?.(pillsLabels.length - 1);
      return;
    }

    if (event.key === 'Enter' || event.key === ' ' || event.key === 'ArrowDown') {
      event.preventDefault();
      keyboardInteractionRef.current = true;
      dropdownHandlers.open();
    }
  };

  const target = withPills ? (
    <PickerPillsTarget
      component={component ?? 'div'}
      renderRoot={renderRoot}
      data-dates-input
      data-read-only={readOnly || undefined}
      disabled={disabled}
      pointer={!readOnly}
      {...targetAriaProps}
      {...clearSectionProps}
      rightSection={rightSection}
      {...wrapperProps}
      {...inputProps}
      inputId={inputId}
      classNames={inputClassNames}
      {...targetProps}
      {...pressProps}
      onClick={handleClick}
    >
      {(popupProps) => (
        <Pill.Group disabled={disabled} unstyled={unstyled} {...getStyles('pillsList')}>
          {pillsLabels?.map((label, index) => (
            <Pill
              key={`${label}-${index}`}
              withRemoveButton={!readOnly && !disabled}
              disabled={disabled}
              unstyled={unstyled}
              removeButtonProps={{ 'aria-label': `Remove ${label}` }}
              onRemove={() => onRemovePill?.(index)}
              {...getStyles('pill')}
              {...(pillIds && { id: pillIds[index] })}
              {...(pillLabelId && {
                attributes: {
                  ...pillAttributes,
                  label: { ...pillAttributes?.label, id: pillLabelId },
                },
              })}
            >
              {label}
            </Pill>
          ))}
          <PillsInput.Field
            {...popupProps}
            {...ariaProps}
            readOnly
            pointer={!readOnly}
            disabled={disabled}
            placeholder={placeholder}
            unstyled={unstyled}
            onKeyDown={handleFieldKeyDown}
            {...getStyles('inputField')}
            {...pillDescriptionProps}
            aria-expanded={undefined}
            ref={mergedFieldRef}
          />
        </Pill.Group>
      )}
    </PickerPillsTarget>
  ) : (
    <Input
      data-dates-input
      data-read-only={readOnly || undefined}
      aria-disabled={readOnly || undefined}
      {...targetAriaProps}
      disabled={disabled}
      component={PickerInputButton}
      rootProps={{ component, renderRoot }}
      valueId={valueId}
      ariaProps={ariaProps}
      type="button"
      multiline
      {...clearSectionProps}
      rightSection={rightSection}
      {...inputProps}
      id={inputId}
      classNames={inputClassNames}
      {...targetProps}
      {...pressProps}
      onClick={handleClick}
      ref={mergedInputRef}
    >
      {formattedValue ? (
        valueId ? (
          <span id={valueId}>{formattedValue}</span>
        ) : (
          formattedValue
        )
      ) : (
        <Input.Placeholder
          id={valueId}
          error={inputProps.error}
          unstyled={unstyled}
          classNames={classNames}
          styles={styles}
          __staticSelector={inputProps.__staticSelector}
        >
          {placeholder}
        </Input.Placeholder>
      )}
    </Input>
  );

  const popover = (
    <Popover
      id={inputId}
      position="bottom-start"
      opened={dropdownOpened}
      trapFocus
      returnFocus={false}
      unstyled={unstyled}
      {...popoverProps}
      middlewares={getDatesPopoverMiddlewares(popoverProps?.middlewares)}
      disabled={popoverDisabled}
      withRoles={popoverDisabled ? false : popoverProps?.withRoles}
      onChange={(_opened) => {
        if (!_opened) {
          handleClose();
        }
      }}
    >
      <Popover.Target toggleOnPress={false}>{target}</Popover.Target>

      <PickerInputDropdown
        data-dates-dropdown
        labelProps={dialogLabelProps}
        data-with-presets={withPresets || undefined}
        className={unstyled ? undefined : classes.dropdown}
        ref={dropdownRef}
        onKeyDown={() => {
          keyboardInteractionRef.current = true;
        }}
        onClickCapture={(event) => {
          if (event.detail === 0) {
            keyboardInteractionRef.current = true;
          }
        }}
        onPointerDown={() => {
          keyboardInteractionRef.current = false;
        }}
      >
        <div className={unstyled ? undefined : classes.dropdownContent}>{content}</div>
      </PickerInputDropdown>
    </Popover>
  );

  return (
    <>
      {isModal && !readOnly && !disabled && (
        <Modal
          opened={dropdownOpened}
          withCloseButton={false}
          size="auto"
          data-dates-modal
          unstyled={unstyled}
          id={overlayId}
          {...overlayLabelProps}
          {...modalProps}
          {...exitProps}
          onClose={() => {
            modalProps?.onClose?.();
            handleClose();
          }}
        >
          {content}
        </Modal>
      )}

      {isSheet && !readOnly && !disabled && (
        <Drawer
          opened={dropdownOpened}
          position="bottom"
          size="auto"
          offset={5}
          radius="lg"
          withCloseButton={false}
          withHandle
          data-dates-drawer
          unstyled={unstyled}
          id={overlayId}
          {...overlayLabelProps}
          {...drawerProps}
          {...exitProps}
          onClose={() => {
            drawerProps?.onClose?.();
            handleClose();
          }}
        >
          <div
            className={unstyled ? undefined : classes.sheet}
            tabIndex={-1}
            data-autofocus={sheetAutofocus !== false || undefined}
          >
            {content}
          </div>
        </Drawer>
      )}

      {withPills ? (
        popover
      ) : (
        <Input.Wrapper {...wrapperProps} id={inputId}>
          {popover}
        </Input.Wrapper>
      )}
      <HiddenDatesInput value={value} name={name} form={form} type={type} withTime={withTime} />
    </>
  );
});

PickerInputBase.classes = classes;
PickerInputBase.displayName = '@mantine/dates/PickerInputBase';

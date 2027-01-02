import dayjs from 'dayjs';
import { Fragment, use, useEffect, useRef, useState } from 'react';
import {
  __BaseInputProps,
  __InputStylesNames,
  BoxProps,
  ClearSectionMode,
  CloseButton,
  CloseButtonProps,
  DataAttributes,
  ElementProps,
  factory,
  Factory,
  Input,
  InputBase,
  InputVariant,
  InputWrapperContext,
  MantineSize,
  Popover,
  PopoverProps,
  StylesApiProps,
  useController,
  useProps,
  useResolvedStylesApi,
  useStyles,
} from '@mantine/core';
import { useDidUpdate, useId, useMergedRef } from '@mantine/hooks';
import { useUncontrolledDates } from '../../hooks';
import { useFieldFeedbackProps } from '../../hooks/use-field-feedback-props/use-field-feedback-props';
import { useFieldGroupPress } from '../../hooks/use-field-group-press/use-field-group-press';
import { useInputLabel } from '../../hooks/use-input-label/use-input-label';
import { DateStringValue, DateTimeStringValue } from '../../types';
import {
  Calendar,
  CalendarBaseProps,
  CalendarStylesNames,
  DecadeLevelSettings,
  MonthLevelSettings,
  pickCalendarProps,
  YearLevelSettings,
} from '../Calendar';
import { getPresetsClasses, Presets } from '../Calendar/Presets/Presets';
import type { DatePickerPreset } from '../DatePicker';
import { useDatesContext } from '../DatesProvider';
import { isSameMonth } from '../Month';
import {
  DatesDropdownContextValue,
  DatesDropdownProvider,
} from '../PickerInputBase/DatesDropdown.context';
import { getDatesPopoverMiddlewares } from '../PickerInputBase/get-dates-popover-middlewares/get-dates-popover-middlewares';
import { SpinInput } from '../SpinInput';
import { AmPmInput } from '../TimePicker/AmPmInput/AmPmInput';
import { TimePickerProvider } from '../TimePicker/TimePicker.context';
import { buildDateString } from './build-date-string/build-date-string';
import { getDaysInMonth } from './get-days-in-month/get-days-in-month';
import { MaskedDateInputDropdown, PresetControls } from './MaskedDateInputDropdown';
import {
  MaskedDateInputAmPmLabels,
  MaskedDateInputController,
  MaskedDateInputField,
  MaskedDateInputFormat,
  MaskedDateInputPasteSplit,
  useMaskedDateInput,
} from './use-masked-date-input';
import timeFieldsClasses from '../TimePicker/TimeFields.module.css';
import moduleClasses from './MaskedDateInput.module.css';

const classes = { ...timeFieldsClasses, ...moduleClasses, ...getPresetsClasses('presetsRoot') };
const DROPDOWN_CONTEXT: DatesDropdownContextValue = {
  preventFocus: true,
  stopPropagation: false,
  layout: 'default',
};

export type MaskedDateInputStylesNames =
  | 'fieldsRoot'
  | 'fieldsGroup'
  | 'field'
  | 'fieldSizer'
  | 'dateSeparator'
  | 'timeSeparator'
  | 'dropdown'
  | 'presetsRoot'
  | 'presetsList'
  | 'presetButton'
  | CalendarStylesNames
  | __InputStylesNames;

export interface MaskedDateInputProps
  extends
    BoxProps,
    Omit<__BaseInputProps, 'size'>,
    CalendarBaseProps,
    DecadeLevelSettings,
    YearLevelSettings,
    MonthLevelSettings,
    StylesApiProps<MaskedDateInputFactory>,
    ElementProps<'div', 'onChange' | 'defaultValue' | 'size'> {
  /** Controlled component value. YYYY-MM-DD format when withTime=false, YYYY-MM-DD HH:mm:ss when withTime=true. @category state */
  value?: DateStringValue | DateTimeStringValue | null;

  /** Uncontrolled component default value @category state */
  defaultValue?: DateStringValue | DateTimeStringValue | null;

  /** Called when value changes. Value is null when fields are incomplete. Format depends on withTime prop. @category state */
  onChange?: (value: DateStringValue | DateTimeStringValue | null) => void;

  /** Order of date fields @default ['day', 'month', 'year'] @category appearance */
  fieldsOrder?: ('day' | 'month' | 'year')[];

  /** Separator displayed between date fields @default '/' @category appearance */
  dateSeparator?: string;

  /** Separator displayed between time fields @default ':' @category appearance */
  timeSeparator?: string;

  /** Determines whether time fields (hours, minutes) are displayed @default false @category state */
  withTime?: boolean;

  /** Determines whether seconds field is displayed (requires withTime) @default false @category appearance */
  withSeconds?: boolean;

  /** Time format, 24h or 12h @default '24h' @category appearance */
  format?: MaskedDateInputFormat;

  /** Labels used for am/pm values @default { am: 'AM', pm: 'PM' } @category appearance */
  amPmLabels?: MaskedDateInputAmPmLabels;

  /** Number by which hours are incremented/decremented @default 1 @category behavior */
  hoursStep?: number;

  /** Number by which minutes are incremented/decremented @default 1 @category behavior */
  minutesStep?: number;

  /** Number by which seconds are incremented/decremented @default 1 @category behavior */
  secondsStep?: number;

  /** Determines whether the calendar dropdown is displayed when input is focused @default true @category behavior */
  withDropdown?: boolean;

  /** Predefined values to pick from in the calendar dropdown @category appearance */
  presets?: DatePickerPreset<'default'>[];

  /** Props passed down to Popover component */
  popoverProps?: PopoverProps;

  /** Determines whether the clear button should be displayed @default false @category behavior */
  clearable?: boolean;

  /** Determines how the clear button and rightSection are rendered @default 'both' @category appearance */
  clearSectionMode?: ClearSectionMode;

  /** If set, the value can be deselected by clicking the selected date in the calendar dropdown @category behavior */
  allowDeselect?: boolean;

  /** If set, the value cannot be updated @category behavior */
  readOnly?: boolean;

  /** If set, the component becomes disabled @category behavior */
  disabled?: boolean;

  /** `name` prop passed down to the hidden input */
  name?: string;

  /** `form` prop passed down to the hidden input */
  form?: string;

  /** `aria-label` of day input @default 'Day' @category accessibility */
  dayInputLabel?: string;

  /** `aria-label` of month input @default 'Month' @category accessibility */
  monthInputLabel?: string;

  /** `aria-label` of year input @default 'Year' @category accessibility */
  yearInputLabel?: string;

  /** `aria-label` of hours input @default 'Hours' @category accessibility */
  hoursInputLabel?: string;

  /** `aria-label` of minutes input @default 'Minutes' @category accessibility */
  minutesInputLabel?: string;

  /** `aria-label` of seconds input @default 'Seconds' @category accessibility */
  secondsInputLabel?: string;

  /** `aria-label` of am/pm input @default 'AM/PM' @category accessibility */
  amPmInputLabel?: string;

  /** Props passed to day input */
  dayInputProps?: React.ComponentProps<'input'> & DataAttributes;

  /** Props passed to month input */
  monthInputProps?: React.ComponentProps<'input'> & DataAttributes;

  /** Props passed to year input */
  yearInputProps?: React.ComponentProps<'input'> & DataAttributes;

  /** Props passed to hours input */
  hoursInputProps?: React.ComponentProps<'input'> & DataAttributes;

  /** Props passed to minutes input */
  minutesInputProps?: React.ComponentProps<'input'> & DataAttributes;

  /** Props passed to seconds input */
  secondsInputProps?: React.ComponentProps<'input'> & DataAttributes;

  /** Props passed to am/pm select */
  amPmSelectProps?: React.ComponentProps<'select'> & DataAttributes;

  /** Props passed to clear button */
  clearButtonProps?: CloseButtonProps & ElementProps<'button'> & DataAttributes;

  /** Props passed to hidden input */
  hiddenInputProps?: React.ComponentProps<'input'> & DataAttributes;

  /** Day input placeholder @default '--' @category appearance */
  dayPlaceholder?: string;

  /** Month input placeholder @default '--' @category appearance */
  monthPlaceholder?: string;

  /** Year input placeholder @default '----' @category appearance */
  yearPlaceholder?: string;

  /** Hours input placeholder @default '--' @category appearance */
  hoursPlaceholder?: string;

  /** Minutes input placeholder @default '--' @category appearance */
  minutesPlaceholder?: string;

  /** Seconds input placeholder @default '--' @category appearance */
  secondsPlaceholder?: string;

  /** Ref to day input element */
  dayRef?: React.Ref<HTMLInputElement>;

  /** Ref to month input element */
  monthRef?: React.Ref<HTMLInputElement>;

  /** Ref to year input element */
  yearRef?: React.Ref<HTMLInputElement>;

  /** Ref to hours input element */
  hoursRef?: React.Ref<HTMLInputElement>;

  /** Ref to minutes input element */
  minutesRef?: React.Ref<HTMLInputElement>;

  /** Ref to seconds input element */
  secondsRef?: React.Ref<HTMLInputElement>;

  /** Ref to am/pm select element */
  amPmRef?: React.Ref<HTMLSelectElement>;

  /** Called once when one of the inputs is focused @category behavior */
  onFocus?: (event: React.FocusEvent<HTMLInputElement>) => void;

  /** Called once when focus leaves all inputs @category behavior */
  onBlur?: (event: React.FocusEvent<HTMLDivElement>) => void;

  /** A function to transform pasted values @category behavior */
  pasteSplit?: MaskedDateInputPasteSplit;

  /** Controller returned by the `useMaskedDateInput` hook. When provided, the state is owned by the controller and `value`, `defaultValue`, `onChange`, `withTime`, `withSeconds`, `format`, `amPmLabels`, `minDate`, `maxDate` and `pasteSplit` props are ignored @category state */
  controller?: MaskedDateInputController;
}

export type MaskedDateInputFactory = Factory<{
  props: MaskedDateInputProps;
  ref: HTMLDivElement;
  stylesNames: MaskedDateInputStylesNames;
  variant: InputVariant;
}>;

const defaultProps = {
  fieldsOrder: ['day', 'month', 'year'] as ('day' | 'month' | 'year')[],
  dateSeparator: '/',
  timeSeparator: ':',
  format: '24h' as const,
  amPmLabels: { am: 'AM', pm: 'PM' },
  withDropdown: true,
  hoursStep: 1,
  minutesStep: 1,
  secondsStep: 1,
  dayPlaceholder: '--',
  monthPlaceholder: '--',
  yearPlaceholder: '----',
  hoursPlaceholder: '--',
  minutesPlaceholder: '--',
  secondsPlaceholder: '--',
} satisfies Partial<MaskedDateInputProps>;

function getOutOfRangeField(
  date: string,
  { minDate, maxDate, year, month }: MaskedDateInputController,
  props: MaskedDateInputProps
) {
  if (minDate && maxDate && minDate > maxDate) {
    return undefined;
  }

  const limit = minDate && date < minDate ? minDate : maxDate;
  if (!limit || !/^\d{4}-\d{2}-\d{2}$/.test(limit)) {
    return undefined;
  }

  const [limitYear, limitMonth] = limit.split('-').map(Number);
  const field = year !== limitYear ? 'year' : month !== limitMonth ? 'month' : 'day';
  const input = { ...props[`${field}InputProps`], ...props.attributes?.field };
  if (
    (input.role && input.role !== 'spinbutton') ||
    (input.type && input.type !== 'text') ||
    input.list ||
    input.hidden ||
    input.inert ||
    input['aria-readonly'] === true ||
    input['aria-readonly'] === 'true' ||
    input['aria-disabled'] === true ||
    input['aria-disabled'] === 'true' ||
    ['aria-invalid', 'aria-valuemin', 'aria-valuemax', 'aria-valuenow', 'aria-valuetext'].some(
      (key) => key in input
    )
  ) {
    return undefined;
  }

  return field;
}

function MaskedDateInputGroup({
  describedBy,
  ...props
}: React.ComponentProps<'div'> & { describedBy: (string | undefined)[] }) {
  const ctx = use(InputWrapperContext);
  const descriptionIds = [...describedBy, props['aria-describedby'], ctx.describedBy]
    .join(' ')
    .split(/\s+/)
    .filter(Boolean);

  return (
    <div
      {...props}
      role="group"
      aria-labelledby={props['aria-labelledby'] ?? (props['aria-label'] ? undefined : ctx.labelId)}
      aria-describedby={Array.from(new Set(descriptionIds)).join(' ') || undefined}
    />
  );
}

export const MaskedDateInput = factory<MaskedDateInputFactory>((_props) => {
  const props = useProps('MaskedDateInput', defaultProps, _props);
  const {
    classNames,
    className,
    style,
    styles,
    unstyled,
    vars,
    value,
    defaultValue,
    onChange,
    fieldsOrder,
    dateSeparator,
    timeSeparator,
    withTime,
    withSeconds,
    format: _format,
    amPmLabels,
    hoursStep,
    minutesStep,
    secondsStep,
    withDropdown,
    presets,
    popoverProps,
    clearable,
    clearSectionMode,
    allowDeselect,
    readOnly,
    disabled,
    name,
    form,
    dayInputLabel,
    monthInputLabel,
    yearInputLabel,
    hoursInputLabel,
    minutesInputLabel,
    secondsInputLabel,
    amPmInputLabel,
    dayInputProps,
    monthInputProps,
    yearInputProps,
    hoursInputProps,
    minutesInputProps,
    secondsInputProps,
    amPmSelectProps,
    clearButtonProps,
    hiddenInputProps,
    dayPlaceholder,
    monthPlaceholder,
    yearPlaceholder,
    hoursPlaceholder,
    minutesPlaceholder,
    secondsPlaceholder,
    dayRef,
    monthRef,
    yearRef,
    hoursRef,
    minutesRef,
    secondsRef,
    amPmRef,
    onFocus,
    onBlur,
    onBlurCapture,
    rightSection,
    size,
    id,
    label,
    labelProps,
    'aria-label': ariaLabel,
    'aria-labelledby': ariaLabelledBy,
    'aria-describedby': ariaDescribedBy,
    'aria-invalid': ariaInvalid,
    pasteSplit,
    locale,
    attributes,
    getDayProps,
    getMonthControlProps,
    getYearControlProps,
    controller: controllerProp,
    ref,
    ...others
  } = props;

  const _allowDeselect = allowDeselect !== undefined ? allowDeselect : clearable;
  const ctx = useDatesContext();

  const { resolvedClassNames, resolvedStyles } = useResolvedStylesApi<MaskedDateInputFactory>({
    classNames,
    styles,
    props,
  });

  const getStyles = useStyles<MaskedDateInputFactory>({
    name: 'MaskedDateInput',
    classes,
    props,
    className,
    style,
    classNames,
    styles,
    unstyled,
    attributes,
    vars,
  });

  const { calendarProps, others: restProps } = pickCalendarProps(others);

  const controller = useController(useMaskedDateInput, controllerProp, {
    value,
    defaultValue,
    onChange,
    withTime,
    withSeconds,
    format: _format,
    amPmLabels,
    minDate: calendarProps.minDate,
    maxDate: calendarProps.maxDate,
    pasteSplit,
  });

  useEffect(
    () => controller.registerFieldsOrder(fieldsOrder!, dateSeparator, timeSeparator),
    [controller.registerFieldsOrder, fieldsOrder, dateSeparator, timeSeparator]
  );

  const format = controller.format;
  const isClearable = clearable && !readOnly && !disabled && controller.hasValue();

  const _dayRef = useMergedRef(controller.refs.day, dayRef);
  const _monthRef = useMergedRef(controller.refs.month, monthRef);
  const _yearRef = useMergedRef(controller.refs.year, yearRef);
  const _hoursRef = useMergedRef(controller.refs.hours, hoursRef);
  const _minutesRef = useMergedRef(controller.refs.minutes, minutesRef);
  const _secondsRef = useMergedRef(controller.refs.seconds, secondsRef);
  const _amPmRef = useMergedRef(controller.refs.amPm, amPmRef);

  const inputId = useId(others.wrapperProps?.id ?? id);
  const labelId =
    label && others.inputWrapperOrder?.includes('label') !== false
      ? labelProps?.id || `${inputId}-label`
      : undefined;
  const {
    id: rootId = inputId,
    'aria-label': groupLabel = ariaLabel,
    'aria-labelledby': groupLabelledBy = ariaLabelledBy,
    'aria-describedby': groupDescribedBy,
    'aria-invalid': groupInvalid = ariaInvalid,
    ...inputAttributes
  } = attributes?.input ?? {};
  const groupId = attributes?.fieldsGroup?.id;

  const hasFocusRef = useRef(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const fieldsGroupRef = useRef<HTMLDivElement>(null);
  const focusedFieldRef = useRef<HTMLElement | null>(null);
  const [dropdownOpened, setDropdownOpened] = useState(false);
  const [presetControls, setPresetControls] = useState<PresetControls>({});
  const [fieldsGroup, setFieldsGroup] = useState<HTMLDivElement | null>(null);
  const [pendingDigit, setPendingDigit] = useState(false);

  const handleFocus = (event: React.FocusEvent<any>) => {
    focusedFieldRef.current = event.currentTarget;
    if (!hasFocusRef.current) {
      hasFocusRef.current = true;
      onFocus?.(event);
    }
  };

  const handleBlur = (event: React.FocusEvent<HTMLDivElement>) => {
    setPendingDigit(false);
    if (
      !fieldsGroupRef.current?.contains(event.relatedTarget) &&
      !dropdownRef.current?.contains(event.relatedTarget)
    ) {
      hasFocusRef.current = false;
      setDropdownOpened(false);
      if (!readOnly && !disabled) {
        controller.clampToRange();
      }
      onBlur?.(event);
    }
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (
      event.key.startsWith('Arrow') ||
      ['Home', 'End', 'Backspace', 'Delete'].includes(event.key)
    ) {
      setPendingDigit(false);
    }

    if (event.key === 'Escape' && dropdownOpened && popoverProps?.closeOnEscape !== false) {
      setDropdownOpened(false);
    }

    if (event.key === 'Tab' && !event.shiftKey && dropdownOpened && presets?.length) {
      const preset = dropdownRef.current?.querySelector<HTMLButtonElement>(
        '[data-preset][tabindex="0"]'
      );
      if (preset) {
        event.preventDefault();
        preset.focus();
      }
    }
  };

  const closeDropdown = () => {
    if (dropdownRef.current?.contains(document.activeElement)) {
      focusedFieldRef.current?.focus();
    }
    setDropdownOpened(false);
  };

  const availablePresets = presets?.filter(({ value }) => {
    if (value === null) {
      return true;
    }

    const date = value.split(' ')[0];
    return (
      (!controller.minDate || date >= controller.minDate) &&
      (!controller.maxDate || date <= controller.maxDate) &&
      !calendarProps.excludeDate?.(date) &&
      !getDayProps?.(date)?.disabled
    );
  });

  const canNavigatePresets = !!(withDropdown && availablePresets?.length && !disabled && !readOnly);
  const groupRef = useMergedRef(fieldsGroupRef, canNavigatePresets ? setFieldsGroup : undefined);
  const fieldsSequence: MaskedDateInputField[] = [...fieldsOrder!];
  if (controller.withTime) {
    fieldsSequence.push('hours', 'minutes');
    if (controller.withSeconds) {
      fieldsSequence.push('seconds');
    }
    if (format === '12h') {
      fieldsSequence.push('amPm');
    }
  }

  const getInputProps = (input?: React.AriaAttributes & { id?: string }) => ({
    id: input?.id,
    'aria-label': input?.['aria-label'] ?? attributes?.field?.['aria-label'],
    'aria-labelledby': input?.['aria-labelledby'] ?? attributes?.field?.['aria-labelledby'],
    'aria-invalid': input?.['aria-invalid'] ?? attributes?.field?.['aria-invalid'],
  });
  const inputs = {
    day: getInputProps(dayInputProps),
    month: getInputProps(monthInputProps),
    year: getInputProps(yearInputProps),
    hours: getInputProps(hoursInputProps),
    minutes: getInputProps(minutesInputProps),
    seconds: getInputProps(secondsInputProps),
    amPm: getInputProps(amPmSelectProps),
  };
  const firstField = fieldsOrder![0];
  const pressProps = useFieldGroupPress({
    fieldRef: controller.refs[firstField],
    dropdownRef,
    disabled: disabled || readOnly || !withDropdown || popoverProps?.disabled,
    withOverlay: popoverProps?.withOverlay,
    openDropdown: () => setDropdownOpened(true),
    handlers: props,
  });
  const firstFieldId = useId(inputs[firstField]?.id || attributes?.field?.id);
  const fieldIds: Partial<Record<MaskedDateInputField, string>> = {};
  const usedIds = new Set<string>();
  for (const field of fieldsSequence) {
    const fieldId = field === firstField ? firstFieldId : inputs[field].id;
    if (fieldId && !usedIds.has(fieldId)) {
      fieldIds[field] = fieldId;
      usedIds.add(fieldId);
    }
  }

  const feedbackProps = useFieldFeedbackProps(inputId, props, [
    ...usedIds,
    rootId,
    groupId,
    hiddenInputProps?.id,
  ]);

  const refs = controller.refs;
  const fieldLabels = {
    day: useInputLabel(refs.day, dayInputLabel, inputs.day, 'Day', labelId),
    month: useInputLabel(refs.month, monthInputLabel, inputs.month, 'Month', labelId),
    year: useInputLabel(refs.year, yearInputLabel, inputs.year, 'Year', labelId),
    hours: useInputLabel(refs.hours, hoursInputLabel, inputs.hours, 'Hours', labelId),
    minutes: useInputLabel(refs.minutes, minutesInputLabel, inputs.minutes, 'Minutes', labelId),
    seconds: useInputLabel(refs.seconds, secondsInputLabel, inputs.seconds, 'Seconds', labelId),
    amPm: useInputLabel(refs.amPm, amPmInputLabel, inputs.amPm, 'AM/PM', labelId),
  };

  const getNextField = (field: MaskedDateInputField) => {
    const idx = fieldsSequence.indexOf(field);
    return idx < fieldsSequence.length - 1 ? fieldsSequence[idx + 1] : undefined;
  };

  const getPrevField = (field: MaskedDateInputField) => {
    const idx = fieldsSequence.indexOf(field);
    return idx > 0 ? fieldsSequence[idx - 1] : undefined;
  };

  const focusNext = (field: MaskedDateInputField) => {
    const next = getNextField(field);
    if (next) {
      controller.focus(next);
    }
  };

  const focusPrev = (field: MaskedDateInputField) => {
    const prev = getPrevField(field);
    if (prev) {
      controller.focus(prev);
    }
  };

  const yearComplete = controller.year !== null && controller.year >= 1000;
  const dayMax = getDaysInMonth(controller.month, yearComplete ? controller.year : null);
  const outOfRange =
    !!(controller.minDate || controller.maxDate) &&
    !pendingDigit &&
    controller.value === null &&
    buildDateString(controller).valid;

  const currentDateValue =
    controller.day !== null &&
    controller.day > 0 &&
    controller.day <= dayMax &&
    controller.month !== null &&
    controller.month > 0 &&
    yearComplete
      ? `${String(controller.year).padStart(4, '0')}-${String(controller.month).padStart(2, '0')}-${String(controller.day).padStart(2, '0')}`
      : null;

  const outOfRangeField =
    outOfRange &&
    currentDateValue &&
    !readOnly &&
    !disabled &&
    groupInvalid === undefined &&
    !('aria-invalid' in (attributes?.fieldsGroup ?? {}))
      ? getOutOfRangeField(currentDateValue, controller, props)
      : undefined;

  const getFieldAttributes = (field: MaskedDateInputField) => ({
    ...inputs[field],
    id: fieldIds[field],
    'aria-label': fieldLabels[field],
    'aria-invalid':
      (field === 'day' && controller.day !== null && controller.day > dayMax) ||
      field === outOfRangeField ||
      inputs[field]['aria-invalid'],
  });

  const [calendarDate, setCalendarDate] = useUncontrolledDates({
    type: 'default',
    value: calendarProps.date,
    defaultValue: currentDateValue || calendarProps.defaultDate,
    onChange: calendarProps.onDateChange as any,
  });

  useDidUpdate(() => {
    if (currentDateValue !== null) {
      setCalendarDate(currentDateValue);
    }
  }, [currentDateValue]);

  const _getDayProps = (day: DateStringValue) => ({
    ...getDayProps?.(day),
    selected: currentDateValue !== null && dayjs(currentDateValue).isSame(day, 'day'),
    onClick: (event: any) => {
      getDayProps?.(day)?.onClick?.(event);
      if (
        _allowDeselect &&
        currentDateValue !== null &&
        dayjs(currentDateValue).isSame(day, 'day')
      ) {
        controller.clear();
      } else {
        controller.setValue(day);
      }
      closeDropdown();
    },
  });

  const dateFields: Record<string, React.ReactNode> = {
    day: (
      <SpinInput
        key="day"
        aria-controls={presetControls.day}
        {...dayInputProps}
        {...getStyles('field', {
          className: dayInputProps?.className,
          style: dayInputProps?.style,
        })}
        sizerProps={getStyles('fieldSizer')}
        value={controller.day}
        separator={dateSeparator}
        onChange={(day) => {
          setPendingDigit(/^[0-3]$/.test(refs.day.current?.value ?? ''));
          controller.setDay(day, { deferClamp: true });
        }}
        min={1}
        max={dayMax}
        typingMax={31}
        {...getFieldAttributes('day')}
        step={1}
        ref={_dayRef}
        tabIndex={firstField === 'day' ? undefined : -1}
        readOnly={readOnly}
        disabled={disabled}
        onPaste={controller.onPaste}
        placeholder={dayPlaceholder}
        allowTemporaryZero
        onNextInput={() => focusNext('day')}
        onPreviousInput={() => focusPrev('day')}
        onFocus={(event) => {
          handleFocus(event);
          dayInputProps?.onFocus?.(event);
        }}
      />
    ),
    month: (
      <SpinInput
        key="month"
        aria-controls={presetControls.month}
        {...monthInputProps}
        {...getStyles('field', {
          className: monthInputProps?.className,
          style: monthInputProps?.style,
        })}
        sizerProps={getStyles('fieldSizer')}
        value={controller.month}
        separator={dateSeparator}
        onChange={(month) => {
          setPendingDigit(/^[01]$/.test(refs.month.current?.value ?? ''));
          controller.setMonth(month);
        }}
        min={1}
        max={12}
        step={1}
        ref={_monthRef}
        {...getFieldAttributes('month')}
        tabIndex={firstField === 'month' ? undefined : -1}
        readOnly={readOnly}
        disabled={disabled}
        onPaste={controller.onPaste}
        placeholder={monthPlaceholder}
        allowTemporaryZero
        onNextInput={() => focusNext('month')}
        onPreviousInput={() => focusPrev('month')}
        onFocus={(event) => {
          handleFocus(event);
          monthInputProps?.onFocus?.(event);
        }}
      />
    ),
    year: (
      <SpinInput
        key="year"
        aria-controls={presetControls.year}
        {...yearInputProps}
        {...getStyles('field', {
          className: yearInputProps?.className,
          style: yearInputProps?.style,
        })}
        sizerProps={getStyles('fieldSizer')}
        value={controller.year}
        separator={dateSeparator}
        onChange={controller.setYear}
        min={1}
        max={9999}
        step={1}
        ref={_yearRef}
        {...getFieldAttributes('year')}
        tabIndex={firstField === 'year' ? undefined : -1}
        readOnly={readOnly}
        disabled={disabled}
        onPaste={controller.onPaste}
        placeholder={yearPlaceholder}
        disableAutoAdvance
        maxDigits={4}
        padValue={String}
        onNextInput={() => focusNext('year')}
        onPreviousInput={() => focusPrev('year')}
        onFocus={(event) => {
          handleFocus(event);
          yearInputProps?.onFocus?.(event);
        }}
      />
    ),
  };

  return (
    <Popover
      opened={dropdownOpened}
      trapFocus={false}
      position="bottom-start"
      disabled={disabled || readOnly || !withDropdown}
      withRoles={false}
      unstyled={unstyled}
      {...popoverProps}
      onChange={(opened) => {
        if (opened) {
          setDropdownOpened(true);
        } else {
          closeDropdown();
        }
        popoverProps?.onChange?.(opened);
      }}
      middlewares={getDatesPopoverMiddlewares(popoverProps?.middlewares)}
    >
      <Popover.Target toggleOnPress={false}>
        <InputBase
          component="div"
          id={inputId}
          withAria={false}
          aria-busy={others.loading || undefined}
          ref={ref}
          size={size}
          disabled={disabled}
          onBlurCapture={(event) => {
            if (
              !event.currentTarget.contains(event.relatedTarget) &&
              !dropdownRef.current?.contains(event.relatedTarget)
            ) {
              setDropdownOpened(false);
            }
            onBlurCapture?.(event);
          }}
          rightSection={rightSection}
          __clearSection={
            <CloseButton
              __defaultLabel="Clear value"
              {...clearButtonProps}
              size={clearButtonProps?.size ?? size ?? 'sm'}
              onClick={(event) => {
                controller.clear();
                clearButtonProps?.onClick?.(event);
              }}
              onMouseDown={(event) => {
                event.preventDefault();
                clearButtonProps?.onMouseDown?.(event);
              }}
            />
          }
          __clearable={isClearable}
          __clearSectionMode={clearSectionMode}
          label={label}
          labelProps={{ htmlFor: firstFieldId, ...labelProps }}
          style={style}
          className={className}
          classNames={resolvedClassNames}
          styles={resolvedStyles}
          attributes={{
            ...attributes,
            input: {
              ...inputAttributes,
              id: usedIds.has(rootId) || rootId === groupId ? undefined : rootId,
            },
          }}
          __staticSelector="MaskedDateInput"
          {...restProps}
          {...pressProps}
          {...feedbackProps}
        >
          <div {...getStyles('fieldsRoot')} dir="ltr">
            <TimePickerProvider
              value={{
                getStyles: getStyles as any,
                maxDropdownContentHeight: 0,
                scrollAreaProps: undefined,
              }}
            >
              <MaskedDateInputGroup
                ref={groupRef}
                aria-label={groupLabel}
                aria-labelledby={groupLabelledBy}
                aria-invalid={groupInvalid ?? (others.error || outOfRange ? true : undefined)}
                describedBy={[ariaDescribedBy, groupDescribedBy]}
                {...getStyles('fieldsGroup')}
                id={usedIds.has(groupId) ? undefined : groupId}
                onBlur={handleBlur}
                onKeyDown={handleKeyDown}
              >
                {fieldsOrder!.map((field, index) => (
                  <Fragment key={field}>
                    {index > 0 && <span {...getStyles('dateSeparator')}>{dateSeparator}</span>}
                    {dateFields[field]}
                  </Fragment>
                ))}

                {controller.withTime && (
                  <>
                    <span {...getStyles('dateSeparator')}>{'\u00A0'}</span>
                    <SpinInput
                      aria-controls={presetControls.hours}
                      {...hoursInputProps}
                      {...getStyles('field', {
                        className: hoursInputProps?.className,
                        style: hoursInputProps?.style,
                      })}
                      sizerProps={getStyles('fieldSizer')}
                      value={controller.hours}
                      separator={timeSeparator}
                      onChange={controller.setHours}
                      min={format === '12h' ? 1 : 0}
                      max={format === '12h' ? 12 : 23}
                      allowTemporaryZero={format === '12h'}
                      step={hoursStep}
                      ref={_hoursRef}
                      {...getFieldAttributes('hours')}
                      tabIndex={-1}
                      readOnly={readOnly}
                      disabled={disabled}
                      onPaste={controller.onPaste}
                      placeholder={hoursPlaceholder}
                      onNextInput={() => focusNext('hours')}
                      onPreviousInput={() => focusPrev('hours')}
                      onFocus={(event) => {
                        handleFocus(event);
                        hoursInputProps?.onFocus?.(event);
                      }}
                    />
                    <span {...getStyles('timeSeparator')}>{timeSeparator}</span>
                    <SpinInput
                      aria-controls={presetControls.minutes}
                      {...minutesInputProps}
                      {...getStyles('field', {
                        className: minutesInputProps?.className,
                        style: minutesInputProps?.style,
                      })}
                      sizerProps={getStyles('fieldSizer')}
                      value={controller.minutes}
                      separator={timeSeparator}
                      onChange={controller.setMinutes}
                      min={0}
                      max={59}
                      step={minutesStep}
                      ref={_minutesRef}
                      {...getFieldAttributes('minutes')}
                      tabIndex={-1}
                      readOnly={readOnly}
                      disabled={disabled}
                      onPaste={controller.onPaste}
                      placeholder={minutesPlaceholder}
                      onNextInput={() => focusNext('minutes')}
                      onPreviousInput={() => focusPrev('minutes')}
                      onFocus={(event) => {
                        handleFocus(event);
                        minutesInputProps?.onFocus?.(event);
                      }}
                    />

                    {controller.withSeconds && (
                      <>
                        <span {...getStyles('timeSeparator')}>{timeSeparator}</span>
                        <SpinInput
                          aria-controls={presetControls.seconds}
                          {...secondsInputProps}
                          {...getStyles('field', {
                            className: secondsInputProps?.className,
                            style: secondsInputProps?.style,
                          })}
                          sizerProps={getStyles('fieldSizer')}
                          value={controller.seconds}
                          onChange={controller.setSeconds}
                          min={0}
                          max={59}
                          step={secondsStep}
                          ref={_secondsRef}
                          {...getFieldAttributes('seconds')}
                          tabIndex={-1}
                          readOnly={readOnly}
                          disabled={disabled}
                          onPaste={controller.onPaste}
                          placeholder={secondsPlaceholder}
                          onNextInput={() => focusNext('seconds')}
                          onPreviousInput={() => focusPrev('seconds')}
                          onFocus={(event) => {
                            handleFocus(event);
                            secondsInputProps?.onFocus?.(event);
                          }}
                        />
                      </>
                    )}

                    {format === '12h' && (
                      <AmPmInput
                        {...amPmSelectProps}
                        inputType="select"
                        labels={controller.amPmLabels}
                        value={controller.amPm}
                        onChange={controller.setAmPm}
                        ref={_amPmRef}
                        {...getFieldAttributes('amPm')}
                        onPreviousInput={() => focusPrev('amPm')}
                        readOnly={readOnly}
                        disabled={disabled}
                        tabIndex={-1}
                        onPaste={controller.onPaste}
                        onFocus={(event) => {
                          handleFocus(event);
                          amPmSelectProps?.onFocus?.(event);
                        }}
                      />
                    )}
                  </>
                )}
              </MaskedDateInputGroup>
            </TimePickerProvider>
          </div>

          <input
            type="hidden"
            name={name}
            form={form}
            value={controller.value ?? ''}
            {...hiddenInputProps}
          />
        </InputBase>
      </Popover.Target>
      <MaskedDateInputDropdown
        {...getStyles('dropdown')}
        ref={dropdownRef}
        canNavigate={canNavigatePresets}
        contentClassName={unstyled ? undefined : classes.dropdownContent}
        group={fieldsGroup}
        fields={refs}
        setControls={setPresetControls}
        data-with-presets={!!availablePresets?.length || undefined}
        onMouseDown={(event) => event.preventDefault()}
        onBlur={handleBlur}
        onKeyDownCapture={(event) => {
          if (event.key === 'Escape' && popoverProps?.closeOnEscape !== false) {
            closeDropdown();
          } else if (event.key === 'Tab') {
            if (event.shiftKey) {
              event.preventDefault();
              focusedFieldRef.current?.focus();
            } else {
              closeDropdown();
            }
          }
        }}
      >
        <DatesDropdownProvider value={DROPDOWN_CONTEXT}>
          <Presets
            presets={availablePresets?.length ? availablePresets : undefined}
            onPresetSelect={(preset: DateStringValue | null) => {
              controller.setValue(preset);
              closeDropdown();
            }}
            getStyles={getStyles}
            rootSelector="presetsRoot"
            size={size as MantineSize}
          >
            <Calendar
              __staticSelector="MaskedDateInput"
              {...calendarProps}
              classNames={classNames as any}
              styles={styles as any}
              unstyled={unstyled}
              minDate={controller.minDate}
              maxDate={controller.maxDate}
              locale={calendarProps.locale || ctx.getLocale(locale)}
              getDayProps={_getDayProps}
              size={size as MantineSize}
              date={calendarDate || undefined}
              onDateChange={setCalendarDate}
              getMonthControlProps={(date) => ({
                selected: currentDateValue !== null ? isSameMonth(date, currentDateValue) : false,
                ...getMonthControlProps?.(date),
              })}
              getYearControlProps={(date) => ({
                selected:
                  currentDateValue !== null ? dayjs(date).isSame(currentDateValue, 'year') : false,
                ...getYearControlProps?.(date),
              })}
              attributes={attributes}
            />
          </Presets>
        </DatesDropdownProvider>
      </MaskedDateInputDropdown>
    </Popover>
  );
});

MaskedDateInput.displayName = '@mantine/dates/MaskedDateInput';
MaskedDateInput.classes = { ...Input.classes, ...Calendar.classes, ...classes };

export namespace MaskedDateInput {
  export type Props = MaskedDateInputProps;
  export type StylesNames = MaskedDateInputStylesNames;
  export type Factory = MaskedDateInputFactory;
}

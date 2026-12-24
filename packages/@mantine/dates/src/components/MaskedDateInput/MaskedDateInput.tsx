import dayjs from 'dayjs';
import { Fragment, useEffect, useRef, useState } from 'react';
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
import { getDaysInMonth } from './get-days-in-month/get-days-in-month';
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
  dayInputLabel: 'Day',
  monthInputLabel: 'Month',
  yearInputLabel: 'Year',
  hoursInputLabel: 'Hours',
  minutesInputLabel: 'Minutes',
  secondsInputLabel: 'Seconds',
  amPmInputLabel: 'AM/PM',
} satisfies Partial<MaskedDateInputProps>;

export const MaskedDateInput = factory<MaskedDateInputFactory>((_props) => {
  const props = useProps('MaskedDateInput', defaultProps, _props);
  const {
    classNames,
    className,
    style,
    styles,
    unstyled,
    vars,
    onClick,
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
    onMouseDown,
    onFocusCapture,
    onBlurCapture,
    rightSection,
    size,
    label,
    labelProps,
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

  const dayInputId = useId();
  const labelId = `${dayInputId}-label`;
  const hasFocusRef = useRef(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const fieldsGroupRef = useRef<HTMLDivElement>(null);
  const focusedFieldRef = useRef<HTMLElement | null>(null);
  const [dropdownOpened, setDropdownOpened] = useState(false);

  const handleFocus = (event: React.FocusEvent<any>) => {
    focusedFieldRef.current = event.currentTarget;
    if (!hasFocusRef.current) {
      hasFocusRef.current = true;
      onFocus?.(event);
    }
  };

  const handleBlur = (event: React.FocusEvent<HTMLDivElement>) => {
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

  const currentDateValue =
    controller.day !== null &&
    controller.day > 0 &&
    controller.day <= dayMax &&
    controller.month !== null &&
    controller.month > 0 &&
    yearComplete
      ? `${String(controller.year).padStart(4, '0')}-${String(controller.month).padStart(2, '0')}-${String(controller.day).padStart(2, '0')}`
      : null;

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
        id={fieldsOrder![0] === 'day' ? dayInputId : undefined}
        {...dayInputProps}
        {...getStyles('field', {
          className: dayInputProps?.className,
          style: dayInputProps?.style,
        })}
        sizerProps={getStyles('fieldSizer')}
        value={controller.day}
        separator={dateSeparator}
        onChange={(day) => controller.setDay(day, { deferClamp: true })}
        min={1}
        max={dayMax}
        typingMax={31}
        aria-invalid={
          (controller.day !== null && controller.day > dayMax) || dayInputProps?.['aria-invalid']
        }
        step={1}
        ref={_dayRef}
        aria-label={dayInputLabel}
        tabIndex={fieldsOrder![0] === 'day' ? undefined : -1}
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
        id={fieldsOrder![0] === 'month' ? dayInputId : undefined}
        {...monthInputProps}
        {...getStyles('field', {
          className: monthInputProps?.className,
          style: monthInputProps?.style,
        })}
        sizerProps={getStyles('fieldSizer')}
        value={controller.month}
        separator={dateSeparator}
        onChange={controller.setMonth}
        min={1}
        max={12}
        step={1}
        ref={_monthRef}
        aria-label={monthInputLabel}
        tabIndex={fieldsOrder![0] === 'month' ? undefined : -1}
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
        id={fieldsOrder![0] === 'year' ? dayInputId : undefined}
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
        aria-label={yearInputLabel}
        tabIndex={fieldsOrder![0] === 'year' ? undefined : -1}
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
      <Popover.Target>
        <InputBase
          component="div"
          ref={ref}
          size={size}
          disabled={disabled}
          onClick={(event) => {
            onClick?.(event);
            controller.focus(fieldsOrder![0]);
          }}
          onMouseDown={(event) => {
            event.preventDefault();
            onMouseDown?.(event);
          }}
          onFocusCapture={(event) => {
            setDropdownOpened(true);
            onFocusCapture?.(event);
          }}
          onBlurCapture={(event) => {
            if (!dropdownRef.current?.contains(event.relatedTarget)) {
              setDropdownOpened(false);
            }
            onBlurCapture?.(event);
          }}
          rightSection={rightSection}
          __clearSection={
            <CloseButton
              {...clearButtonProps}
              size={size}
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
          labelProps={{ htmlFor: dayInputId, id: labelId, ...labelProps }}
          style={style}
          className={className}
          classNames={resolvedClassNames}
          styles={resolvedStyles}
          attributes={attributes}
          __staticSelector="MaskedDateInput"
          {...restProps}
        >
          <div {...getStyles('fieldsRoot')} dir="ltr">
            <TimePickerProvider
              value={{
                getStyles: getStyles as any,
                maxDropdownContentHeight: 0,
                scrollAreaProps: undefined,
              }}
            >
              <div
                ref={fieldsGroupRef}
                {...getStyles('fieldsGroup')}
                role="group"
                aria-labelledby={label ? labelProps?.id || labelId : undefined}
                onBlur={handleBlur}
                onKeyDown={handleKeyDown}
                onClickCapture={() => setDropdownOpened(true)}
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
                      aria-label={hoursInputLabel}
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
                      aria-label={minutesInputLabel}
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
                          aria-label={secondsInputLabel}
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
                        aria-label={amPmInputLabel}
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
              </div>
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
      <Popover.Dropdown
        {...getStyles('dropdown')}
        ref={dropdownRef}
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
        <div className={unstyled ? undefined : classes.dropdownContent}>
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
                    currentDateValue !== null
                      ? dayjs(date).isSame(currentDateValue, 'year')
                      : false,
                  ...getYearControlProps?.(date),
                })}
                attributes={attributes}
              />
            </Presets>
          </DatesDropdownProvider>
        </div>
      </Popover.Dropdown>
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

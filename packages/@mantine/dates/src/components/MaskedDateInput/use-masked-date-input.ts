import dayjs from 'dayjs';
import { useCallback, useMemo, useRef, useState } from 'react';
import { useCallbackRef, useDidUpdate, useFormField, useLatestRef } from '@mantine/hooks';
import { DateStringValue, DateTimeStringValue } from '../../types';
import { AmPm, to12Hours } from '../TimePicker/utils/convert-hours/convert-hours';
import { buildDateString } from './build-date-string/build-date-string';
import { getDaysInMonth } from './get-days-in-month/get-days-in-month';
import { parseDateString } from './parse-date-string/parse-date-string';
import { parsePastedDate } from './parse-pasted-date/parse-pasted-date';

export type MaskedDateInputField =
  | 'day'
  | 'month'
  | 'year'
  | 'hours'
  | 'minutes'
  | 'seconds'
  | 'amPm';

export type MaskedDateInputValue = DateStringValue | DateTimeStringValue | null;

export type MaskedDateInputFormat = '24h' | '12h';

export interface MaskedDateInputAmPmLabels {
  am: string;
  pm: string;
}

export type MaskedDateInputPasteSplit = (value: string) => {
  day: number | null;
  month: number | null;
  year: number | null;
  hours?: number | null;
  minutes?: number | null;
  seconds?: number | null;
};

export interface MaskedDateInputControllerOptions {
  /** Controlled component value. `YYYY-MM-DD` format when `withTime` is `false`, `YYYY-MM-DD HH:mm:ss` when `withTime` is `true` */
  value?: MaskedDateInputValue;

  /** Uncontrolled component default value */
  defaultValue?: MaskedDateInputValue;

  /** Called when the value changes, called with `null` when the entered value is not complete */
  onChange?: (value: MaskedDateInputValue) => void;

  /** Determines whether time fields are a part of the value @default false */
  withTime?: boolean;

  /** Determines whether the seconds field is a part of the value, requires `withTime` @default false */
  withSeconds?: boolean;

  /** Time format @default '24h' */
  format?: MaskedDateInputFormat;

  /** Labels used for am/pm values @default { am: 'AM', pm: 'PM' } */
  amPmLabels?: MaskedDateInputAmPmLabels;

  /** Minimum possible date, a complete date before it is not reported to `onChange` */
  minDate?: DateStringValue | Date;

  /** Maximum possible date, a complete date after it is not reported to `onChange` */
  maxDate?: DateStringValue | Date;

  /** A function to transform pasted values. By default, dates in the displayed format, `YYYY-MM-DD` or `YYYY-MM-DD HH:mm:ss` are accepted. */
  pasteSplit?: MaskedDateInputPasteSplit;
}

export interface MaskedDateInputController {
  /** Current value, `null` when the entered value is not complete or is outside of `minDate`/`maxDate` */
  value: MaskedDateInputValue;

  /** Day field value, `null` when the field is empty */
  day: number | null;

  /** Month field value (1-12), `null` when the field is empty */
  month: number | null;

  /** Year field value, `null` when the field is empty */
  year: number | null;

  /** Hours field value, `null` when the field is empty */
  hours: number | null;

  /** Minutes field value, `null` when the field is empty */
  minutes: number | null;

  /** Seconds field value, `null` when the field is empty */
  seconds: number | null;

  /** Am/pm field value, always `null` when `format` is `24h` */
  amPm: AmPm | null;

  /** Returns current value, `null` when the entered value is not complete or is outside of `minDate`/`maxDate` */
  getValue: () => MaskedDateInputValue;

  /** Returns day field value, `null` when the field is empty */
  getDay: () => number | null;

  /** Returns month field value (1-12), `null` when the field is empty */
  getMonth: () => number | null;

  /** Returns year field value, `null` when the field is empty */
  getYear: () => number | null;

  /** Returns hours field value, `null` when the field is empty */
  getHours: () => number | null;

  /** Returns minutes field value, `null` when the field is empty */
  getMinutes: () => number | null;

  /** Returns seconds field value, `null` when the field is empty */
  getSeconds: () => number | null;

  /** Returns am/pm field value, always `null` when `format` is `24h` */
  getAmPm: () => AmPm | null;

  /** Returns `true` when at least one field has a value, including values that are not complete */
  hasValue: () => boolean;

  /** Resolved `withTime` option, used internally by `MaskedDateInput` to decide which fields to render */
  withTime: boolean;

  /** Resolved `withSeconds` option, used internally by `MaskedDateInput` to decide which fields to render */
  withSeconds: boolean;

  /** Resolved `format` option, used internally by `MaskedDateInput` to decide which fields to render */
  format: MaskedDateInputFormat;

  /** Resolved `amPmLabels` option, used internally by `MaskedDateInput` to render the am/pm field */
  amPmLabels: MaskedDateInputAmPmLabels;

  /** Resolved `minDate` option in `YYYY-MM-DD` format, used internally by `MaskedDateInput` to limit the calendar dropdown */
  minDate: DateStringValue | undefined;

  /** Resolved `maxDate` option in `YYYY-MM-DD` format, used internally by `MaskedDateInput` to limit the calendar dropdown */
  maxDate: DateStringValue | undefined;

  /** Sets all fields from a date string, `null` clears all fields. A date string without a time part (`YYYY-MM-DD`) keeps the current time fields */
  setValue: (value: MaskedDateInputValue) => void;

  /** Sets day field value, clamped to the current month unless `deferClamp` is set while editing an existing date */
  setDay: (day: number | null, options?: { deferClamp?: boolean }) => void;

  /** Sets month field value (1-12) */
  setMonth: (month: number | null) => void;

  /** Sets year field value */
  setYear: (year: number | null) => void;

  /** Sets hours field value */
  setHours: (hours: number | null) => void;

  /** Sets minutes field value */
  setMinutes: (minutes: number | null) => void;

  /** Sets seconds field value */
  setSeconds: (seconds: number | null) => void;

  /** Sets am/pm field value, ignored when `format` is `24h` */
  setAmPm: (amPm: AmPm | null) => void;

  /** Clears all fields and moves focus to the first date field */
  clear: () => void;

  /** Clamps an out-of-range date to `minDate` or `maxDate`, retaining the time fields */
  clampToRange: () => void;

  /** Moves focus to the given field, no-op until the associated MaskedDateInput is mounted */
  focus: (field: MaskedDateInputField) => void;

  /** Refs of the fields rendered by the associated component, used internally by `MaskedDateInput` */
  refs: {
    day: React.RefObject<HTMLInputElement | null>;
    month: React.RefObject<HTMLInputElement | null>;
    year: React.RefObject<HTMLInputElement | null>;
    hours: React.RefObject<HTMLInputElement | null>;
    minutes: React.RefObject<HTMLInputElement | null>;
    seconds: React.RefObject<HTMLInputElement | null>;
    amPm: React.RefObject<HTMLSelectElement | null>;
  };

  /** Registers the displayed field order and separators, used internally by `MaskedDateInput` for focus and paste handling */
  registerFieldsOrder: (
    fieldsOrder: ('day' | 'month' | 'year')[],
    dateSeparator?: string,
    timeSeparator?: string
  ) => () => void;

  /** Parses pasted date strings, used internally by the fields rendered by `MaskedDateInput` */
  onPaste: (event: React.ClipboardEvent<any>) => void;
}

interface Fields {
  day: number | null;
  month: number | null;
  year: number | null;
  hours: number | null;
  minutes: number | null;
  seconds: number | null;
  amPm: AmPm | null;
}

const DEFAULT_DISPLAY_FORMAT = {
  fieldsOrder: ['day', 'month', 'year'] as ('day' | 'month' | 'year')[],
  dateSeparator: '/',
  timeSeparator: ':',
};

const DEFAULT_AM_PM_LABELS: MaskedDateInputAmPmLabels = { am: 'AM', pm: 'PM' };

const EMPTY_FIELDS: Fields = {
  day: null,
  month: null,
  year: null,
  hours: null,
  minutes: null,
  seconds: null,
  amPm: null,
};

function toDateString(date: DateStringValue | Date | undefined) {
  return date ? (dayjs(date).format('YYYY-MM-DD') as DateStringValue) : undefined;
}

function parseFields(value: string | null | undefined, format: MaskedDateInputFormat): Fields {
  const parsed = parseDateString(value);
  const converted = format === '12h' && parsed.hours !== null ? to12Hours(parsed.hours) : null;

  return {
    day: parsed.day,
    month: parsed.month,
    year: parsed.year,
    hours: converted ? converted.hours : parsed.hours,
    minutes: parsed.minutes,
    seconds: parsed.seconds,
    amPm: converted ? converted.amPm : null,
  };
}

export function useMaskedDateInput(
  options: MaskedDateInputControllerOptions = {}
): MaskedDateInputController {
  const {
    value: valueOption,
    defaultValue,
    onChange,
    withTime = false,
    withSeconds = false,
    format = '24h',
    amPmLabels = DEFAULT_AM_PM_LABELS,
    minDate: minDateOption,
    maxDate: maxDateOption,
    pasteSplit,
  } = options;

  const minDate = toDateString(minDateOption);
  const maxDate = toDateString(maxDateOption);

  const deferDayClamp = useRef(false);
  const handleExternalWrite = useCallbackRef((external: MaskedDateInputValue) => {
    deferDayClamp.current = false;
    commit(external ? parseFields(external, format) : EMPTY_FIELDS, 'never');
  });

  const formField = useFormField<MaskedDateInputValue>(onChange, {
    onExternalWrite: handleExternalWrite,
  });
  const valueProp = formField.subscribed ? formField.value : valueOption;

  const build = (fields: Fields) => buildDateString({ ...fields, withTime, withSeconds, format });

  const isOutOfRange = (dateString: string) => {
    const dateOnly = dateString.split(' ')[0];
    return (
      (!!minDate && dayjs(dateOnly).isBefore(minDate, 'day')) ||
      (!!maxDate && dayjs(dateOnly).isAfter(maxDate, 'day'))
    );
  };

  const [initialFields] = useState(() => parseFields(valueProp ?? defaultValue, format));

  const wasInvalidBefore = useRef(
    (() => {
      const initial = build(initialFields);
      return !initial.valid || isOutOfRange(initial.value);
    })()
  );

  const [day, setDayState] = useState<number | null>(initialFields.day);
  const [month, setMonthState] = useState<number | null>(initialFields.month);
  const [year, setYearState] = useState<number | null>(initialFields.year);
  const [hours, setHoursState] = useState<number | null>(initialFields.hours);
  const [minutes, setMinutesState] = useState<number | null>(initialFields.minutes);
  const [seconds, setSecondsState] = useState<number | null>(initialFields.seconds);
  const [amPm, setAmPmState] = useState<AmPm | null>(initialFields.amPm);

  const dayRef = useRef<HTMLInputElement>(null);
  const monthRef = useRef<HTMLInputElement>(null);
  const yearRef = useRef<HTMLInputElement>(null);
  const hoursRef = useRef<HTMLInputElement>(null);
  const minutesRef = useRef<HTMLInputElement>(null);
  const secondsRef = useRef<HTMLInputElement>(null);
  const amPmRef = useRef<HTMLSelectElement>(null);

  const refs = useMemo(
    () => ({
      day: dayRef,
      month: monthRef,
      year: yearRef,
      hours: hoursRef,
      minutes: minutesRef,
      seconds: secondsRef,
      amPm: amPmRef,
    }),
    []
  );

  const focus = useCallback(
    (field: MaskedDateInputField) => {
      refs[field].current?.focus();
    },
    [refs]
  );

  const displayFormatRef = useRef(DEFAULT_DISPLAY_FORMAT);

  const registerFieldsOrder = useCallback(
    (fieldsOrder: ('day' | 'month' | 'year')[], dateSeparator = '/', timeSeparator = ':') => {
      const displayFormat = { fieldsOrder, dateSeparator, timeSeparator };
      displayFormatRef.current = displayFormat;

      return () => {
        if (displayFormatRef.current === displayFormat) {
          displayFormatRef.current = DEFAULT_DISPLAY_FORMAT;
        }
      };
    },
    []
  );

  const fieldsRef = useRef<Fields>(initialFields);

  const setFields = (fields: Fields) => {
    fieldsRef.current = fields;
    setDayState(fields.day);
    setMonthState(fields.month);
    setYearState(fields.year);
    setHoursState(fields.hours);
    setMinutesState(fields.minutes);
    setSecondsState(fields.seconds);
    setAmPmState(fields.amPm);
  };

  const getEnteredValue = (fields: Fields) => {
    const dateString = build(fields);
    return dateString.valid && !isOutOfRange(dateString.value)
      ? (dateString.value as MaskedDateInputValue)
      : null;
  };

  const commit = useCallbackRef(
    (next: Fields, report: 'dedupe-incomplete' | 'always' | 'never' = 'dedupe-incomplete') => {
      setFields(next);
      const entered = getEnteredValue(next);
      const shouldReport =
        report === 'always' ||
        (report === 'dedupe-incomplete' && (entered !== null || !wasInvalidBefore.current));
      wasInvalidBefore.current = entered === null;

      if (shouldReport) {
        onChange?.(entered);
      }
    }
  );

  const handleFieldChange = useCallbackRef((field: MaskedDateInputField, val: any) => {
    const next: Fields = { ...fieldsRef.current, [field]: val };

    if (
      !deferDayClamp.current &&
      next.day !== null &&
      (field === 'month' || field === 'year' || field === 'day')
    ) {
      const maxDays = getDaysInMonth(next.month, next.year);
      if (next.day > maxDays) {
        next.day = maxDays;
      }
    }

    commit(build(next).valid ? next : { ...fieldsRef.current, [field]: val });
  });

  const setDay = useCallbackRef((val: number | null, options?: { deferClamp?: boolean }) => {
    const { month, year } = fieldsRef.current;
    deferDayClamp.current =
      !!options?.deferClamp && month !== null && year !== null && year >= 1000;
    handleFieldChange('day', val);
  });

  const setMonth = useCallbackRef((val: number | null) => {
    handleFieldChange('month', val);
  });

  const setYear = useCallbackRef((val: number | null) => {
    handleFieldChange('year', val);
  });

  const setHours = useCallbackRef((val: number | null) => {
    handleFieldChange('hours', val);
  });

  const setMinutes = useCallbackRef((val: number | null) => {
    handleFieldChange('minutes', val);
  });

  const setSeconds = useCallbackRef((val: number | null) => {
    handleFieldChange('seconds', val);
  });

  const setAmPm = useCallbackRef((val: AmPm | null) => {
    if (format === '24h') {
      return;
    }

    handleFieldChange('amPm', val);
  });

  const clear = useCallbackRef(() => {
    deferDayClamp.current = false;
    commit(EMPTY_FIELDS, 'always');
    focus(displayFormatRef.current.fieldsOrder[0] ?? 'day');
  });

  const clampToRange = useCallbackRef(() => {
    deferDayClamp.current = false;
    const fields = fieldsRef.current;
    const { day, month, year } = fields;
    const resolvedDay =
      day !== null && month !== null && month > 0 && year !== null && year >= 1000
        ? Math.min(day, getDaysInMonth(month, year))
        : day;
    const next = { ...fields, day: resolvedDay };
    const current = build(next);

    if (!current.valid || !isOutOfRange(current.value)) {
      if (resolvedDay !== day) {
        commit(next);
      }
      return;
    }

    const dateOnly = current.value.split(' ')[0];
    const clampedDate = minDate && dayjs(dateOnly).isBefore(minDate, 'day') ? minDate : maxDate;

    if (clampedDate) {
      const { day, month, year } = parseDateString(clampedDate);
      commit({ ...fieldsRef.current, day, month, year });
    }
  });

  const setValue = useCallbackRef((nextValue: MaskedDateInputValue) => {
    deferDayClamp.current = false;
    if (!nextValue) {
      commit(EMPTY_FIELDS, 'always');
      return;
    }

    const parsed = parseFields(nextValue, format);
    const hasTime = parsed.hours !== null || parsed.minutes !== null || parsed.seconds !== null;
    const next: Fields = hasTime
      ? parsed
      : {
          ...parsed,
          hours: fieldsRef.current.hours,
          minutes: fieldsRef.current.minutes,
          seconds: fieldsRef.current.seconds,
          amPm: fieldsRef.current.amPm,
        };

    commit(next);
  });

  const onPaste = useCallbackRef((event: React.ClipboardEvent<any>) => {
    const pastedValue = event.clipboardData.getData('text');
    const parsed = pasteSplit
      ? pasteSplit(pastedValue)
      : parsePastedDate(pastedValue, {
          ...displayFormatRef.current,
          withTime,
          withSeconds,
          format,
          amPmLabels,
        });

    if (!parsed || parsed.day === null || parsed.month === null || parsed.year === null) {
      const fieldLength = event.target === yearRef.current ? 4 : 2;
      if (!/^\d+$/.test(pastedValue) || pastedValue.length > fieldLength) {
        event.preventDefault();
      }
      return;
    }

    event.preventDefault();

    let resolvedHours = parsed.hours ?? null;
    let resolvedAmPm = fieldsRef.current.amPm;

    if (format === '12h' && resolvedHours !== null) {
      const converted = to12Hours(resolvedHours);
      resolvedHours = converted.hours;
      resolvedAmPm = converted.amPm;
    }

    const next: Fields = {
      day: parsed.day,
      month: parsed.month,
      year: parsed.year,
      hours: resolvedHours,
      minutes: parsed.minutes ?? null,
      seconds: parsed.seconds ?? null,
      amPm: resolvedAmPm,
    };

    if (getEnteredValue(next) !== null) {
      deferDayClamp.current = false;
      commit(next);
    }
  });

  const value = getEnteredValue({ day, month, year, hours, minutes, seconds, amPm });

  useDidUpdate(() => {
    const incoming = valueProp === '' ? null : valueProp;
    const raw = build(fieldsRef.current);
    const isEcho =
      incoming === null
        ? getEnteredValue(fieldsRef.current) === null
        : raw.valid && incoming === raw.value;

    if (incoming === undefined || isEcho) {
      return;
    }

    handleExternalWrite(incoming);
  }, [valueProp]);

  const previousMode = useRef({ withTime, withSeconds });

  useDidUpdate(() => {
    const previous = buildDateString({ ...fieldsRef.current, ...previousMode.current, format });
    const previousValue = previous.valid && !isOutOfRange(previous.value) ? previous.value : null;
    const currentValue = getEnteredValue(fieldsRef.current);
    previousMode.current = { withTime, withSeconds };
    wasInvalidBefore.current = currentValue === null;

    if (previousValue !== currentValue && (valueProp === undefined || valueProp !== currentValue)) {
      onChange?.(currentValue);
    }
  }, [withTime, withSeconds]);

  const latestGetEnteredValue = useLatestRef(getEnteredValue);

  const getValue = useCallback(() => latestGetEnteredValue.current(fieldsRef.current), []);
  const getDay = useCallback(() => fieldsRef.current.day, []);
  const getMonth = useCallback(() => fieldsRef.current.month, []);
  const getYear = useCallback(() => fieldsRef.current.year, []);
  const getHours = useCallback(() => fieldsRef.current.hours, []);
  const getMinutes = useCallback(() => fieldsRef.current.minutes, []);
  const getSeconds = useCallback(() => fieldsRef.current.seconds, []);
  const getAmPm = useCallback(() => fieldsRef.current.amPm, []);
  const hasValue = useCallback(
    () =>
      fieldsRef.current.day !== null ||
      fieldsRef.current.month !== null ||
      fieldsRef.current.year !== null ||
      fieldsRef.current.hours !== null ||
      fieldsRef.current.minutes !== null ||
      fieldsRef.current.seconds !== null ||
      fieldsRef.current.amPm !== null,
    []
  );

  return useMemo(
    () => ({
      value,
      day,
      month,
      year,
      hours,
      minutes,
      seconds,
      amPm,
      getValue,
      getDay,
      getMonth,
      getYear,
      getHours,
      getMinutes,
      getSeconds,
      getAmPm,
      hasValue,
      withTime,
      withSeconds,
      format,
      amPmLabels,
      minDate,
      maxDate,
      setValue,
      setDay,
      setMonth,
      setYear,
      setHours,
      setMinutes,
      setSeconds,
      setAmPm,
      clear,
      clampToRange,
      focus,
      refs,
      registerFieldsOrder,
      onPaste,
    }),
    [
      value,
      day,
      month,
      year,
      hours,
      minutes,
      seconds,
      amPm,
      withTime,
      withSeconds,
      format,
      amPmLabels.am,
      amPmLabels.pm,
      minDate,
      maxDate,
    ]
  );
}

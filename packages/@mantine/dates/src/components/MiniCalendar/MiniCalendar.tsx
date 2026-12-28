import dayjs from 'dayjs';
import { useRef } from 'react';
import {
  AccordionChevron,
  Box,
  BoxProps,
  createVarsResolver,
  DataAttributes,
  ElementProps,
  factory,
  Factory,
  getSize,
  MantineSize,
  StylesApiProps,
  UnstyledButton,
  useProps,
  useStyles,
} from '@mantine/core';
import { useMergedRef, useUncontrolled } from '@mantine/hooks';
import { DateLabelFormat } from '../../types';
import { toDateString } from '../../utils';
import { usePagerFocus } from '../Calendar/use-pager-focus/use-pager-focus';
import { useCalendarPagerLabel } from '../CalendarHeader/use-calendar-pager-label';
import { useDatesContext } from '../DatesProvider';
import classes from './MiniCalendar.module.css';

export type MiniCalendarStylesNames =
  | 'root'
  | 'control'
  | 'days'
  | 'day'
  | 'dayMonth'
  | 'dayNumber';

export type MiniCalendarCssVariables = {
  root: '--mini-calendar-font-size';
};

export interface MiniCalendarProps
  extends BoxProps, StylesApiProps<MiniCalendarFactory>, ElementProps<'div', 'onChange'> {
  /** Controlled component date value, start date of the interval @category state */
  date?: Date | string;

  /** Uncontrolled component default value, start date of the interval @category state */
  defaultDate?: Date | string;

  /** Called with date in `YYYY-MM-DD` format when date internal changes @category state */
  onDateChange?: (date: string) => void;

  /** Selected date, controlled value @category state */
  value?: Date | string | null;

  /** Called with date in `YYYY-MM-DD` format when date changes @category state */
  onChange?: (date: string) => void;

  /** Maximum date that can be selected, date object or date string in `YYYY-MM-DD` format @category behavior */
  maxDate?: Date | string;

  /** Minimum date that can be selected, date object or date string in `YYYY-MM-DD` format @category behavior */
  minDate?: Date | string;

  /** Number of days to display in the calendar @default 7 @category appearance */
  numberOfDays?: number;

  /** `dayjs` format for month label or a function that returns month label based on the date value @default "MMM" @category appearance */
  monthLabelFormat?: DateLabelFormat;

  /** Called when the next button is clicked @category behavior */
  onNext?: () => void;

  /** Called when the previous button is clicked @category behavior */
  onPrevious?: () => void;

  /** Props passed down to the day component */
  getDayProps?: (date: string) => Record<string, any>;

  /** Component size @default 'sm' @category appearance */
  size?: MantineSize;

  /** Props passed to previous control button */
  previousControlProps?: React.ComponentProps<'button'> & DataAttributes;

  /** Props passed to next control button */
  nextControlProps?: React.ComponentProps<'button'> & DataAttributes;

  /** dayjs locale used for formatting @category appearance */
  locale?: string;

  /** Assigns `aria-label` to day buttons based on date, by default the label is the date formatted with `D MMMM YYYY` in the current locale @category accessibility */
  getDayAriaLabel?: (date: string) => string;
}

export type MiniCalendarFactory = Factory<{
  props: MiniCalendarProps;
  ref: HTMLDivElement;
  stylesNames: MiniCalendarStylesNames;
  vars: MiniCalendarCssVariables;
}>;

const defaultProps = {
  size: 'sm',
  numberOfDays: 7,
  monthLabelFormat: 'MMM',
} satisfies Partial<MiniCalendarProps>;

const varsResolver = createVarsResolver<MiniCalendarFactory>((_theme, { size }) => ({
  root: {
    '--mini-calendar-font-size': getSize(size, 'mantine-font-size'),
  },
}));

function getPagerTargets(root: HTMLElement, button: HTMLButtonElement) {
  const controls = Array.from(
    root.querySelectorAll<HTMLButtonElement>(':scope > button, :scope > div > button')
  );
  return button === root.firstElementChild ? controls : controls.reverse();
}

export const MiniCalendar = factory<MiniCalendarFactory>((_props) => {
  const props = useProps('MiniCalendar', defaultProps, _props);
  const {
    classNames,
    className,
    style,
    styles,
    unstyled,
    vars,
    attributes,
    date,
    defaultDate,
    onDateChange,
    value,
    onChange,
    onNext,
    onPrevious,
    ref,
    getDayProps,
    numberOfDays,
    size,
    minDate,
    maxDate,
    monthLabelFormat,
    nextControlProps,
    previousControlProps,
    locale,
    getDayAriaLabel,
    ...others
  } = props;

  const getStyles = useStyles<MiniCalendarFactory>({
    name: 'MiniCalendar',
    classes,
    props,
    className,
    style,
    classNames,
    styles,
    unstyled,
    vars,
    varsResolver,
    attributes,
  });

  const ctx = useDatesContext();
  const _locale = ctx.getLocale(locale);
  const getPagerLabel = useCalendarPagerLabel(attributes?.control);

  const [_date, setDate, controlled] = useUncontrolled({
    value: toDateString(date),
    defaultValue: toDateString(defaultDate),
    finalValue: toDateString(value) || dayjs().format('YYYY-MM-DD'),
    onChange: onDateChange,
  });

  const rootRef = useRef<HTMLDivElement>(null);
  const pager = usePagerFocus({ rootRef, date: _date, getTargets: getPagerTargets });

  const handlePageChange = (
    event: React.MouseEvent<HTMLButtonElement>,
    offset: number,
    onPage?: () => void
  ) => {
    const nextDate = toDateString(dayjs(_date).add(offset, 'days'))!;
    pager.requestPagerFocus(controlled && !onDateChange && !onPage ? undefined : event, nextDate);

    onPage?.();
    setDate(nextDate);
  };

  const previousDisabled = minDate
    ? dayjs(_date).subtract(1, 'days').isBefore(dayjs(minDate))
    : false;

  const nextDisabled = maxDate
    ? dayjs(_date).add(numberOfDays, 'days').isAfter(dayjs(maxDate))
    : false;

  const range = Array(numberOfDays)
    .fill(0)
    .map((_, index) => dayjs(_date).add(index, 'days'))
    .map((date) => {
      const disabled =
        (minDate && date.isBefore(dayjs(minDate), 'day')) ||
        (maxDate && date.isAfter(dayjs(maxDate), 'day')) ||
        false;

      const dateString = toDateString(date)!;
      const dayProps = getDayProps?.(dateString);
      const selected = !!value && dayjs(date).isSame(value, 'day') && !disabled;

      return (
        <UnstyledButton
          key={date.toString()}
          disabled={disabled}
          aria-label={getDayAriaLabel?.(dateString) || date.locale(_locale).format('D MMMM YYYY')}
          aria-pressed={selected}
          aria-current={date.isSame(dayjs(), 'day') ? 'date' : undefined}
          data-disabled={disabled || undefined}
          data-selected={(value && dayjs(date).isSame(value, 'day')) || undefined}
          {...dayProps}
          onClick={(event) => {
            dayProps?.onClick?.(event);
            onChange?.(dateString);
          }}
          {...getStyles('day', {
            active: !disabled,
            className: dayProps?.className,
            style: dayProps?.style,
          })}
        >
          <span {...getStyles('dayMonth')}>
            {typeof monthLabelFormat === 'function'
              ? monthLabelFormat(dateString)
              : date.locale(_locale).format(monthLabelFormat)}
          </span>
          <span {...getStyles('dayNumber')}>{date.date()}</span>
        </UnstyledButton>
      );
    });

  const rootProps: React.ComponentProps<'div'> = { ...getStyles('root'), ...others };

  return (
    <Box
      size={size}
      {...rootProps}
      ref={useMergedRef(rootRef, ref)}
      onBlurCapture={(event) => {
        pager.cancelOnBlur(event.target);
        rootProps.onBlurCapture?.(event);
      }}
    >
      <UnstyledButton
        size={size}
        onClick={(event) => handlePageChange(event, -numberOfDays, onPrevious)}
        disabled={previousDisabled}
        data-disabled={previousDisabled || undefined}
        data-direction="previous"
        aria-label={getPagerLabel(
          'Previous range',
          previousControlProps?.children,
          previousControlProps
        )}
        {...previousControlProps}
        {...getStyles('control', {
          active: !previousDisabled,
          className: previousControlProps?.className,
          style: previousControlProps?.style,
        })}
      >
        {previousControlProps?.children || <AccordionChevron data-chevron size={size} />}
      </UnstyledButton>

      <div {...getStyles('days')}>{range}</div>

      <UnstyledButton
        size={size}
        onClick={(event) => handlePageChange(event, numberOfDays, onNext)}
        disabled={nextDisabled}
        data-disabled={nextDisabled || undefined}
        data-direction="next"
        aria-label={getPagerLabel('Next range', nextControlProps?.children, nextControlProps)}
        {...nextControlProps}
        {...getStyles('control', {
          active: !nextDisabled,
          className: nextControlProps?.className,
          style: nextControlProps?.style,
        })}
      >
        {nextControlProps?.children || <AccordionChevron data-chevron size={size} />}
      </UnstyledButton>
    </Box>
  );
});

MiniCalendar.displayName = '@mantine/dates/MiniCalendar';
MiniCalendar.classes = classes;
MiniCalendar.varsResolver = varsResolver;

export namespace MiniCalendar {
  export type Props = MiniCalendarProps;
  export type StylesNames = MiniCalendarStylesNames;
  export type Factory = MiniCalendarFactory;
  export type CssVariables = MiniCalendarCssVariables;
}

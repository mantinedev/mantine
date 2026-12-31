import { use, useEffect, useRef } from 'react';
import {
  Box,
  BoxProps,
  ElementProps,
  Factory,
  factory,
  StylesApiProps,
  useController,
  useMantineStylesTransform,
  useMantineTheme,
  useProps,
  useResolvedStylesApi,
  useStyles,
} from '@mantine/core';
import { useIsomorphicEffect, useMergedRef } from '@mantine/hooks';
import { useFocusAfterLevelChange } from '../../hooks';
import { CalendarLevel, DateStringValue } from '../../types';
import { getDefaultClampedDate, toDateString } from '../../utils';
import { CalendarHeader, CalendarHeaderStylesNames } from '../CalendarHeader';
import { useDatesContext } from '../DatesProvider';
import { Month, MonthStylesNames } from '../Month';
import {
  DEFAULT_DATES_DROPDOWN,
  useDatesDropdownContext,
} from '../PickerInputBase/DatesDropdown.context';
import {
  CalendarContextValue,
  CalendarControlHandler,
  CalendarProvider,
  CalendarStylesApiProps,
  DEFAULT_CALENDAR_OPTIONS,
  PickerRootContext,
  useCalendarOptions,
  useOptionalCalendarContext,
} from './Calendar.context';
import { DecadeLevelSettings, MonthLevelSettings, YearLevelSettings } from './Calendar.types';
import {
  CalendarLevelsGroup,
  CalendarLevelsGroupStylesNames,
} from './CalendarLevelsGroup/CalendarLevelsGroup';
import { clampLevel } from './clamp-level/clamp-level';
import {
  ControlsList,
  MonthsListStylesNames,
  QuartersListStylesNames,
  YearsListStylesNames,
} from './ControlsList/ControlsList';
import {
  getPeriodBounds,
  isNextDisabled,
  isPreviousDisabled,
} from './get-period-bounds/get-period-bounds';
import { CalendarShiftUnit, shiftCalendarDate } from './shift-calendar-date/shift-calendar-date';
import {
  useCalendar,
  CalendarController,
  CalendarControllerOptions,
} from './use-calendar/use-calendar';
import { useControlsNavigation } from './use-controls-navigation/use-controls-navigation';
import { usePagerFocus } from './use-pager-focus/use-pager-focus';

export type CalendarStylesNames =
  | CalendarLevelsGroupStylesNames
  | CalendarHeaderStylesNames
  | MonthStylesNames
  | MonthsListStylesNames
  | YearsListStylesNames;

export interface CalendarAriaLabels {
  monthLevelControl?: string;
  yearLevelControl?: string;

  nextMonth?: string;
  previousMonth?: string;

  nextYear?: string;
  previousYear?: string;

  nextDecade?: string;
  previousDecade?: string;
}

type OmittedSettings =
  | 'onNext'
  | 'onPrevious'
  | 'onLevelClick'
  | 'withNext'
  | 'withPrevious'
  | 'nextDisabled'
  | 'previousDisabled'
  | 'hasNextLevel';

export interface CalendarSettings
  extends
    Omit<DecadeLevelSettings, OmittedSettings>,
    Omit<YearLevelSettings, OmittedSettings>,
    Omit<MonthLevelSettings, OmittedSettings> {
  /** Initial displayed level in uncontrolled mode @category state */
  defaultLevel?: CalendarLevel;

  /** Current displayed level displayed in controlled mode @category state */
  level?: CalendarLevel;

  /** Called when level changes @category state */
  onLevelChange?: (level: CalendarLevel) => void;

  /** Called when user selects year @category behavior */
  onYearSelect?: (date: DateStringValue) => void;

  /** Called when user selects month @category behavior */
  onMonthSelect?: (date: DateStringValue) => void;

  /** Called when mouse enters year control @category behavior */
  onYearMouseEnter?: (event: React.MouseEvent<HTMLButtonElement>, date: DateStringValue) => void;

  /** Called when mouse enters month control @category behavior */
  onMonthMouseEnter?: (event: React.MouseEvent<HTMLButtonElement>, date: DateStringValue) => void;
}

export interface CalendarBaseProps {
  __staticSelector?: string;

  /** Initial displayed date in uncontrolled mode @category state */
  defaultDate?: DateStringValue | Date;

  /** Displayed date in controlled mode @category state */
  date?: DateStringValue | Date;

  /** Called when date changes @category state */
  onDateChange?: (date: DateStringValue) => void;

  /** Number of columns displayed next to each other @default 1 @category appearance */
  numberOfColumns?: number;

  /** Number of columns to scroll with next/prev buttons, same as `numberOfColumns` if not set explicitly @category behavior */
  columnsToScroll?: number;

  /** `aria-label` attributes for controls on different levels @category accessibility */
  ariaLabels?: CalendarAriaLabels;

  /** Next button `aria-label` @category accessibility */
  nextLabel?: string;

  /** Previous button `aria-label` @category accessibility */
  previousLabel?: string;

  /** Determines whether the calendar should take the full width of its container @default false @category appearance */
  fullWidth?: boolean;

  /** Called when the next decade button is clicked @category behavior */
  onNextDecade?: (date: DateStringValue) => void;

  /** Called when the previous decade button is clicked @category behavior */
  onPreviousDecade?: (date: DateStringValue) => void;

  /** Called when the next year button is clicked @category behavior */
  onNextYear?: (date: DateStringValue) => void;

  /** Called when the previous year button is clicked @category behavior */
  onPreviousYear?: (date: DateStringValue) => void;

  /** Called when the next month button is clicked @category behavior */
  onNextMonth?: (date: DateStringValue) => void;

  /** Called when the previous month button is clicked @category behavior */
  onPreviousMonth?: (date: DateStringValue) => void;
}

export interface CalendarProps
  extends
    BoxProps,
    CalendarSettings,
    CalendarBaseProps,
    StylesApiProps<CalendarFactory>,
    ElementProps<'div'> {
  /** Max level that user can go up to (decade, year, month) @default 'decade' @category behavior */
  maxLevel?: CalendarLevel;

  /** Min level that user can go down to (decade, year, month) @default 'month' @category behavior */
  minLevel?: CalendarLevel;

  /** Determines whether days should be static, static days can be used to display month if it is not expected that user will interact with the component in any way @category behavior */
  static?: boolean;

  /** Enables year and decade navigation with Ctrl/Cmd + ArrowUp/ArrowDown and optional Shift, and level switching with M, Y and D @default true @category behavior */
  enableKeyboardNavigation?: boolean;

  /** Controller returned by the `useCalendar` hook. When provided, the displayed date and level are owned by the controller and `date`, `defaultDate`, `onDateChange`, `level`, `defaultLevel` and `onLevelChange` props are ignored @category state */
  controller?: CalendarController;
}

export type CalendarFactory = Factory<{
  props: CalendarProps;
  ref: HTMLDivElement;
  stylesNames: CalendarStylesNames;
}>;

export type CalendarEngineFactory = Factory<{
  props: CalendarProps;
  ref: HTMLDivElement;
  stylesNames: CalendarStylesNames | QuartersListStylesNames;
}>;

const defaultProps = {
  maxLevel: 'decade',
  minLevel: 'month',
  enableKeyboardNavigation: true,
} satisfies Partial<CalendarProps>;

const levelShortcuts = new Map<string, CalendarLevel>([
  ['m', 'month'],
  ['y', 'year'],
  ['d', 'decade'],
]);

const classes = {
  ...CalendarLevelsGroup.classes,
  ...CalendarHeader.classes,
  ...Month.classes,
  ...ControlsList.classes,
};

export const Calendar = factory<CalendarFactory>((_props) => {
  const props = useProps('Calendar', defaultProps, _props);
  const {
    vars,
    maxLevel,
    minLevel,
    defaultLevel,
    level,
    onLevelChange,
    date,
    defaultDate,
    onDateChange,
    numberOfColumns,
    columnsToScroll,
    ariaLabels,
    nextLabel,
    previousLabel,
    onYearSelect,
    onMonthSelect,
    onYearMouseEnter,
    onMonthMouseEnter,
    headerControlsOrder,
    firstDayOfWeek,
    weekdayFormat,
    weekendDays,
    getDayProps,
    excludeDate,
    renderDay,
    hideOutsideDates,
    hideWeekdays,
    getDayAriaLabel,
    monthLabelFormat,
    nextIcon,
    previousIcon,
    withCellSpacing,
    highlightToday,
    withWeekNumbers,
    monthsListFormat,
    getMonthControlProps,
    yearLabelFormat,
    yearsListFormat,
    getYearControlProps,
    decadeLabelFormat,
    classNames,
    styles,
    unstyled,
    minDate,
    maxDate,
    locale,
    __staticSelector,
    size,
    onNextDecade,
    onPreviousDecade,
    onNextYear,
    onPreviousYear,
    onNextMonth,
    onPreviousMonth,
    static: isStatic,
    enableKeyboardNavigation,
    controller,
    withNativeLevelSelect,
    yearsSelectRange,
    fullWidth,
    attributes,
    ref,
    ...others
  } = props;

  const options = useCalendarOptions();
  const dropdown = useDatesDropdownContext();
  const datesCtx = useDatesContext();
  const yearBody = options.yearBody ?? 'months';

  const { resolvedClassNames, resolvedStyles } = useResolvedStylesApi<CalendarFactory>({
    classNames,
    styles,
    props,
  });

  const getStyles = useStyles<CalendarEngineFactory>({
    name: __staticSelector || 'Calendar',
    classes,
    props,
    classNames,
    styles,
    unstyled,
    attributes,
  });

  const calendar = useController(useCalendar, controller, {
    date,
    defaultDate,
    onDateChange,
    level: level ? clampLevel(level, minLevel, maxLevel) : undefined,
    defaultLevel: clampLevel(defaultLevel, minLevel, maxLevel),
    onLevelChange,
  });

  const _level = clampLevel(calendar.level, minLevel, maxLevel);

  const stylesApiProps: CalendarStylesApiProps = {
    __staticSelector: __staticSelector || 'Calendar',
    styles: resolvedStyles,
    classNames: resolvedClassNames,
    unstyled,
    size,
    attributes,
  };

  const _numberOfColumns = numberOfColumns ?? 1;
  const _columnsToScroll = columnsToScroll || numberOfColumns || 1;

  const fallbackDateRef = useRef<DateStringValue | null>(null);
  if (fallbackDateRef.current === null) {
    fallbackDateRef.current = getDefaultClampedDate({ minDate, maxDate });
  }
  const fallbackDate = fallbackDateRef.current;
  const currentDate = calendar.date || fallbackDate;

  const instanceRef = useRef({});

  useIsomorphicEffect(
    () =>
      calendar.registerCalendar({
        instance: instanceRef.current,
        minLevel,
        maxLevel,
        columnsToScroll: _columnsToScroll,
        fallbackDate,
      }),
    [calendar.registerCalendar, minLevel, maxLevel, _columnsToScroll, fallbackDate]
  );

  const calendarRef = useRef<HTMLDivElement>(null);
  const pager = usePagerFocus({
    rootRef: calendarRef,
    date: currentDate,
    preventFocus: dropdown.preventFocus,
  });

  const createShiftHandler =
    (
      amount: number,
      unit: CalendarShiftUnit,
      onShift: ((date: DateStringValue) => void) | undefined
    ) =>
    (event?: React.MouseEvent<HTMLButtonElement>) => {
      const nextDate = shiftCalendarDate(currentDate, amount, unit, _columnsToScroll);
      pager.requestPagerFocus(calendar.dateReadOnly && !onShift ? undefined : event, nextDate);
      onShift?.(nextDate);
      calendar.setDate(nextDate);
    };

  const handleNextMonth = createShiftHandler(1, 'month', onNextMonth);
  const handlePreviousMonth = createShiftHandler(-1, 'month', onPreviousMonth);
  const handleNextYear = createShiftHandler(1, 'year', onNextYear);
  const handlePreviousYear = createShiftHandler(-1, 'year', onPreviousYear);
  const handleNextDecade = createShiftHandler(10, 'year', onNextDecade);
  const handlePreviousDecade = createShiftHandler(-10, 'year', onPreviousDecade);

  const focusAfterLevelChange = useFocusAfterLevelChange({
    rootRef: calendarRef,
    level: _level,
    disabled: dropdown.preventFocus || isStatic,
  });

  const changeLevel = (nextLevel: CalendarLevel) => {
    focusAfterLevelChange();
    calendar.setLevel(nextLevel);
  };

  const _minDate = toDateString(minDate);
  const _maxDate = toDateString(maxDate);
  const _locale = datesCtx.getLocale(locale);

  const bounds = getPeriodBounds({ level: _level, date: currentDate, columns: _numberOfColumns });
  const previousDisabled = isPreviousDisabled(bounds, _minDate);
  const nextDisabled = isNextDisabled(bounds, _maxDate);

  const levelHandlers = {
    month: {
      onNext: handleNextMonth,
      onPrevious: handlePreviousMonth,
      onLevelClick: () => changeLevel('year'),
      hasNextLevel: maxLevel !== 'month',
      levelControlAriaLabel: ariaLabels?.monthLevelControl,
      nextLabel: ariaLabels?.nextMonth ?? nextLabel,
      previousLabel: ariaLabels?.previousMonth ?? previousLabel,
    },
    year: {
      onNext: handleNextYear,
      onPrevious: handlePreviousYear,
      onLevelClick: () => changeLevel('decade'),
      hasNextLevel: maxLevel !== 'month' && maxLevel !== 'year',
      levelControlAriaLabel: ariaLabels?.yearLevelControl,
      nextLabel: ariaLabels?.nextYear ?? nextLabel,
      previousLabel: ariaLabels?.previousYear ?? previousLabel,
    },
    decade: {
      onNext: handleNextDecade,
      onPrevious: handlePreviousDecade,
      onLevelClick: () => {},
      hasNextLevel: false,
      levelControlAriaLabel: undefined,
      nextLabel: ariaLabels?.nextDecade ?? nextLabel,
      previousLabel: ariaLabels?.previousDecade ?? previousLabel,
    },
  }[_level];

  const shiftCallbacks = {
    month: { previous: onPreviousMonth, next: onNextMonth },
    year: { previous: onPreviousYear, next: onNextYear },
    decade: { previous: onPreviousDecade, next: onNextDecade },
  };
  const canShift = (shiftLevel: CalendarLevel, direction: 'previous' | 'next') =>
    !calendar.dateReadOnly || !!shiftCallbacks[shiftLevel][direction];
  const isReadOnlyShortcut = (
    event: Pick<KeyboardEvent, 'ctrlKey' | 'metaKey' | 'shiftKey' | 'key'>
  ) =>
    (event.ctrlKey || event.metaKey) &&
    (event.key === 'ArrowUp' || event.key === 'ArrowDown') &&
    !canShift(event.shiftKey ? 'decade' : 'year', event.key === 'ArrowUp' ? 'previous' : 'next');

  const navigation = useControlsNavigation({
    level: _level,
    yearBody,
    date: currentDate,
    numberOfColumns: _numberOfColumns,
    columnsToScroll: _columnsToScroll,
    firstDayOfWeek: datesCtx.getFirstDayOfWeek(firstDayOfWeek),
    consistentWeeks: datesCtx.consistentWeeks && !hideOutsideDates,
    minDate: _minDate,
    maxDate: _maxDate,
    previousDisabled,
    nextDisabled,
    isReadOnlyShortcut,
    onPrevious: canShift(_level, 'previous') ? levelHandlers.onPrevious : undefined,
    onNext: canShift(_level, 'next') ? levelHandlers.onNext : undefined,
  });

  useEffect(() => {
    const root = calendarRef.current;
    if (!enableKeyboardNavigation || isStatic || !root) {
      return;
    }

    const scope = root.getRootNode() as Document | ShadowRoot;
    const handleKeyDown = (event: KeyboardEvent) => {
      const active = scope.activeElement as HTMLElement | null;
      if (!root.contains(active) || isReadOnlyShortcut(event)) {
        return;
      }

      const isCtrlOrCmd = event.ctrlKey || event.metaKey;
      const isShift = event.shiftKey;
      const preserveFocus = (years: number) =>
        _level === 'month' &&
        event.composedPath()[0] === active &&
        navigation.preserveDayFocusOnShift((date) =>
          shiftCalendarDate(date, years, 'year', _columnsToScroll)
        );

      switch (event.key) {
        case 'ArrowUp':
          if (isCtrlOrCmd && isShift) {
            event.preventDefault();
            preserveFocus(-10);
            handlePreviousDecade();
          } else if (isCtrlOrCmd) {
            event.preventDefault();
            preserveFocus(-1);
            handlePreviousYear();
          }
          break;

        case 'ArrowDown':
          if (isCtrlOrCmd && isShift) {
            event.preventDefault();
            preserveFocus(10);
            handleNextDecade();
          } else if (isCtrlOrCmd) {
            event.preventDefault();
            preserveFocus(1);
            handleNextYear();
          }
          break;

        default: {
          const nextLevel = levelShortcuts.get(event.key.toLowerCase());
          if (
            !nextLevel ||
            nextLevel === _level ||
            clampLevel(nextLevel, minLevel, maxLevel) !== nextLevel
          ) {
            return;
          }

          if (
            isCtrlOrCmd ||
            event.altKey ||
            event.isComposing ||
            event.defaultPrevented ||
            active?.isContentEditable ||
            active?.matches('input, textarea, select')
          ) {
            return;
          }

          event.preventDefault();
          changeLevel(nextLevel);
        }
      }
    };

    scope.addEventListener('keydown', handleKeyDown as EventListener);

    return () => {
      scope.removeEventListener('keydown', handleKeyDown as EventListener);
    };
  }, [
    enableKeyboardNavigation,
    isStatic,
    _level,
    minLevel,
    maxLevel,
    _columnsToScroll,
    isReadOnlyShortcut,
    handleNextYear,
    handlePreviousYear,
    handleNextDecade,
    handlePreviousDecade,
    navigation,
  ]);

  const monthDescends = clampLevel('month', minLevel, maxLevel) === 'month';
  const yearDescends = clampLevel('year', minLevel, maxLevel) === 'year';

  const handleControlClick: CalendarControlHandler = (event, payload) => {
    if (_level === 'decade') {
      yearDescends && calendar.setDate(payload);
      changeLevel(clampLevel('year', minLevel, maxLevel));
      onYearSelect?.(payload);
      return;
    }

    if (yearBody === 'quarters') {
      options.selection?.onQuarterClick?.(event, payload);
      return;
    }

    monthDescends && calendar.setDate(payload);
    changeLevel(clampLevel('month', minLevel, maxLevel));
    onMonthSelect?.(payload);
  };

  const handleControlMouseEnter: CalendarControlHandler = (event, payload) => {
    if (_level === 'decade') {
      onYearMouseEnter?.(event, payload);
      return;
    }

    if (yearBody === 'quarters') {
      options.selection?.onQuarterMouseEnter?.(event, payload);
      return;
    }

    onMonthMouseEnter?.(event, payload);
  };

  const pickerRoot = use(PickerRootContext);
  const parent = useOptionalCalendarContext();
  const { components } = useMantineTheme();
  const stylesTransform = useMantineStylesTransform();
  const hasStockPickerDefaults = () =>
    !stylesTransform &&
    !components[stylesApiProps.__staticSelector] &&
    !components.Calendar &&
    !components.CalendarHeader &&
    !components.PickerControl &&
    !components.UnstyledButton &&
    (!attributes ||
      (Object.getPrototypeOf(attributes) === Object.prototype &&
        Object.getOwnPropertyNames(attributes).length === 0));
  const withYearDescription =
    _level === 'year' &&
    !parent &&
    (yearBody === 'months'
      ? pickerRoot === 'monthPickerRoot' && __staticSelector === 'MonthPicker'
      : pickerRoot === 'quarterPickerRoot' &&
        (__staticSelector === 'QuarterPicker' ||
          (__staticSelector === 'QuarterPickerInput' && !components.QuarterPicker))) &&
    (yearLabelFormat ?? 'YYYY') === 'YYYY' &&
    !withNativeLevelSelect &&
    levelHandlers.levelControlAriaLabel == null &&
    (!headerControlsOrder || headerControlsOrder.includes('level')) &&
    hasStockPickerDefaults();
  const isYearPickerDecade =
    _level === 'decade' &&
    pickerRoot === 'yearPickerRoot' &&
    __staticSelector === 'YearPicker' &&
    (decadeLabelFormat ?? 'YYYY') === 'YYYY';
  const isStaticMonth =
    _level === 'month' &&
    isStatic &&
    maxLevel === 'month' &&
    !pickerRoot &&
    !__staticSelector &&
    options === DEFAULT_CALENDAR_OPTIONS &&
    dropdown === DEFAULT_DATES_DROPDOWN &&
    (monthLabelFormat ?? 'MMMM YYYY') === 'MMMM YYYY' &&
    levelHandlers.levelControlAriaLabel == null &&
    !('component' in others) &&
    !('renderRoot' in others);
  const withHeaderGroup =
    (isYearPickerDecade || isStaticMonth) &&
    !parent &&
    _numberOfColumns === 1 &&
    !dropdown.preventFocus &&
    !withNativeLevelSelect &&
    !headerControlsOrder &&
    !previousIcon &&
    !nextIcon &&
    !styles &&
    !classNames &&
    hasStockPickerDefaults();

  const contextValue: CalendarContextValue = {
    controller: calendar,
    level: _level,
    withYearDescription,
    columnsToScroll: _columnsToScroll,
    locale: _locale,
    minDate: _minDate,
    maxDate: _maxDate,
    static: !!isStatic,
    getStyles,
    stylesApiProps,
    navigation,
    weekControls: {
      enabled: !!options.weekControls,
      getWeekControlProps: options.weekControls?.getWeekControlProps,
    },
    onDayClick: options.selection?.onDayClick,
    onDayMouseEnter: options.selection?.onDayMouseEnter,
    onControlClick: handleControlClick,
    onControlMouseEnter: handleControlMouseEnter,
  };

  return (
    <CalendarProvider value={contextValue}>
      <Box
        ref={useMergedRef(calendarRef, ref)}
        size={size}
        data-calendar
        data-quarter-picker={yearBody === 'quarters' || undefined}
        data-full-width={fullWidth || undefined}
        {...others}
        onBlurCapture={(event) => {
          pager.cancelOnBlur(event.target);
          navigation.cancelOnBlur(event.target);
          others.onBlurCapture?.(event);
        }}
      >
        <CalendarLevelsGroup
          key={_level}
          date={currentDate}
          numberOfColumns={_numberOfColumns}
          level={_level}
          yearBody={yearBody}
          nextDisabled={nextDisabled}
          previousDisabled={previousDisabled}
          onNext={levelHandlers.onNext}
          onPrevious={levelHandlers.onPrevious}
          onLevelClick={levelHandlers.onLevelClick}
          hasNextLevel={levelHandlers.hasNextLevel}
          levelControlAriaLabel={levelHandlers.levelControlAriaLabel}
          nextLabel={levelHandlers.nextLabel}
          previousLabel={levelHandlers.previousLabel}
          nextIcon={nextIcon}
          previousIcon={previousIcon}
          withHeaderGroup={withHeaderGroup}
          headerControlsOrder={headerControlsOrder}
          withNativeLevelSelect={withNativeLevelSelect}
          yearsSelectRange={yearsSelectRange}
          fullWidth={fullWidth}
          withCellSpacing={withCellSpacing ?? true}
          static={!!isStatic}
          monthLabelFormat={monthLabelFormat ?? 'MMMM YYYY'}
          yearLabelFormat={yearLabelFormat ?? 'YYYY'}
          decadeLabelFormat={decadeLabelFormat ?? 'YYYY'}
          monthsListFormat={monthsListFormat ?? 'MMM'}
          quartersListFormat={options.quartersListFormat ?? '[Q]Q'}
          yearsListFormat={yearsListFormat ?? 'YYYY'}
          getMonthControlProps={getMonthControlProps}
          getQuarterControlProps={options.getQuarterControlProps}
          getYearControlProps={getYearControlProps}
          monthSettings={{
            firstDayOfWeek,
            weekdayFormat,
            weekendDays,
            getDayProps,
            excludeDate,
            renderDay,
            hideOutsideDates,
            hideWeekdays,
            getDayAriaLabel,
            highlightToday,
            withWeekNumbers,
          }}
        />
      </Box>
    </CalendarProvider>
  );
});

Calendar.classes = classes;
Calendar.displayName = '@mantine/dates/Calendar';

export namespace Calendar {
  export type Props = CalendarProps;
  export type Controller = CalendarController;
  export type ControllerOptions = CalendarControllerOptions;
  export type StylesNames = CalendarStylesNames;
  export type AriaLabels = CalendarAriaLabels;
  export type Settings = CalendarSettings;
  export type BaseProps = CalendarBaseProps;
  export type Factory = CalendarFactory;
}

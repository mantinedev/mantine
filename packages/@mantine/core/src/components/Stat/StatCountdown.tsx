import { useCountdown, useMounted } from '@mantine/hooks';
import {
  BoxProps,
  createVarsResolver,
  ElementProps,
  factory,
  Factory,
  StylesApiProps,
  useProps,
} from '../../core';
import { useStylesWithThemeProps } from '../../core/styles-api/use-styles/use-styles';
import { formatCountdown, hasFractionToken } from './format-countdown';
import {
  StatLayout,
  varsResolver as statVarsResolver,
  type StatCssVariables,
  type StatFactory,
  type StatProps,
  type StatStylesNames,
} from './StatBase';
import { StatIcon } from './StatIcon';
import { StatLabel } from './StatLabel';
import { StatValue } from './StatValue';
import classes from './Stat.module.css';

export interface StatCountdownProps
  extends
    BoxProps,
    StylesApiProps<StatCountdownFactory>,
    ElementProps<'div', 'prefix' | 'color'>,
    Pick<StatProps, 'label' | 'prefix' | 'suffix' | 'color' | 'icon' | 'size'> {
  /** Target time to count down to, a `Date` or a timestamp in milliseconds. Keep it stable between renders (`useState` or `useMemo`), a new target restarts the countdown @category state */
  value?: number | Date;

  /** dayjs-style format for the remaining time (`D`, `H`, `m`, `s`, `S`). Larger units roll into the leading token, `S` is tenths, `SS` hundredths and `SSS` milliseconds. Literals can be escaped with square brackets @default 'HH:mm:ss' @category appearance */
  format?: string;

  /** Called once when the target time is reached @category state */
  onFinish?: () => void;

  /** Called on every tick with the remaining time in milliseconds @category state */
  onTick?: (remainingMs: number) => void;
}

export type StatCountdownFactory = Factory<{
  props: StatCountdownProps;
  ref: HTMLDivElement;
  stylesNames: StatStylesNames;
  vars: StatCssVariables;
}>;

const defaultProps = {
  format: 'HH:mm:ss',
  size: 'md',
} satisfies Partial<StatCountdownProps>;

const varsResolver = createVarsResolver<StatCountdownFactory>((theme, { size }, ctx) =>
  statVarsResolver(theme, { size }, ctx)
);

function getInitialRemaining(value: number | Date | undefined) {
  if (value === undefined) {
    return 0;
  }

  const remaining = new Date(value).getTime() - Date.now();
  return Number.isNaN(remaining) ? 0 : Math.max(0, remaining);
}

export const StatCountdown = factory<StatCountdownFactory>((_props) => {
  const statDefaults = useProps<StatProps, null>('Stat', null, {});
  const ownProps = useProps('StatCountdown', null, _props);
  const {
    value: metricValue,
    classNames: inheritedClassNames,
    styles: inheritedStyles,
    vars: inheritedVars,
    decimalScale,
    fixedDecimalScale,
    decimalSeparator,
    thousandSeparator,
    formatter,
    diff,
    diffFormatter,
    diffLabels,
    withDiffIcon,
    animate,
    animationDuration,
    loading,
    children,
    ...sharedDefaults
  } = statDefaults;
  const props = {
    ...defaultProps,
    ...sharedDefaults,
    value: typeof metricValue === 'number' ? metricValue : undefined,
    styles: typeof inheritedStyles === 'function' ? undefined : inheritedStyles,
    classNames: typeof inheritedClassNames === 'function' ? undefined : inheritedClassNames,
    ...ownProps,
  };
  const {
    label,
    value,
    format,
    prefix,
    suffix,
    color,
    icon,
    onFinish,
    onTick,
    classNames,
    className,
    style,
    styles,
    vars,
    unstyled,
    attributes,
    ...others
  } = props;

  const statProps = {
    ...statDefaults,
    ...others,
    label,
    prefix,
    suffix,
    color,
    icon,
    value: typeof value === 'number' ? value : undefined,
    className,
    style,
    unstyled,
    attributes,
  } satisfies StatProps;
  const getStyles = useStylesWithThemeProps<StatCountdownFactory, StatFactory>({
    name: ['Stat', 'StatCountdown'],
    classes,
    props,
    themeProps: { Stat: statProps },
    inherited: {
      props: statProps,
      classNames: 'classNames' in ownProps ? undefined : inheritedClassNames,
      styles: 'styles' in ownProps ? undefined : inheritedStyles,
      vars: 'vars' in ownProps ? undefined : inheritedVars,
    },
    className,
    style,
    classNames,
    styles,
    unstyled,
    attributes,
    vars,
    varsResolver,
  });

  const interval = hasFractionToken(format!) ? Math.ceil(1000 / 30) : 1000;
  const mounted = useMounted();
  const countdown = useCountdown({
    targetDate: value,
    interval,
    onTick,
    onComplete: onFinish,
  });

  const remaining = mounted ? countdown.count : getInitialRemaining(value);

  return (
    <StatLayout
      {...others}
      getStyles={getStyles}
      unstyled={unstyled}
      icon={icon != null && <StatIcon>{icon}</StatIcon>}
    >
      {label != null && <StatLabel>{label}</StatLabel>}
      <StatValue prefix={prefix} suffix={suffix} c={color} aria-live="off">
        <span key={mounted ? 'live' : 'ssr'} suppressHydrationWarning={!mounted}>
          {formatCountdown(remaining, format!)}
        </span>
      </StatValue>
    </StatLayout>
  );
});

StatCountdown.classes = classes;
StatCountdown.varsResolver = varsResolver;
StatCountdown.displayName = '@mantine/core/StatCountdown';

export namespace StatCountdown {
  export type Props = StatCountdownProps;
  export type Factory = StatCountdownFactory;
}

import {
  Box,
  BoxProps,
  createVarsResolver,
  DataAttributes,
  ElementProps,
  factory,
  Factory,
  MantineColor,
  rem,
  StylesApiProps,
  useProps,
  useStyles,
} from '../../core';
import { Curve } from './Curve/Curve';
import { getCurves } from './get-curves/get-curves';
import classes from './RingProgress.module.css';

function getClampedThickness(thickness: number, size: number) {
  return Math.min(thickness || 12, (size || 120) / 4);
}

export interface RingProgressSection extends React.ComponentProps<'circle'>, DataAttributes {
  value: number;
  color: MantineColor;
  tooltip?: React.ReactNode;
}

export type RingProgressStylesNames = 'root' | 'svg' | 'label' | 'curve';
export type RingProgressCssVariables = {
  root: '--rp-size' | '--rp-label-offset' | '--rp-transition-duration';
  svg: '--rp-start-angle';
};

export interface RingProgressProps
  extends BoxProps, StylesApiProps<RingProgressFactory>, ElementProps<'div'> {
  /** Label displayed in the center of the ring */
  label?: React.ReactNode;

  /** Ring thickness in pixels. Cannot exceed size / 4 and will be automatically clamped if necessary @default 12 */
  thickness?: number;

  /** Width and height of the progress ring @default 120 */
  size?: number;

  /** Applies rounded line caps to the start and end of visible sections @default false */
  roundCaps?: boolean;

  /**
   * Array of sections to display in the ring. Each section should have a `value` (0-100),
   * `color`, and optional `tooltip`. Sections can also receive any valid SVG circle element props.
   */
  sections: RingProgressSection[];

  /** Color of the unfilled portion of the ring (background) @default var(--mantine-color-track) */
  rootColor?: MantineColor;

  /** Transition duration in milliseconds for section value and color changes @default 0 */
  transitionDuration?: number;

  /** Gap between sections in degrees. Reduces the visual size of each section @default 0, 4 or less when `segments` is set */
  sectionGap?: number;

  /** Divides the ring into the given number of equal segments separated by `sectionGap`. Each section fills the segments it covers, the other segments use `rootColor` @category appearance */
  segments?: number;

  /** Starting angle in degrees. 0 = right, 90 = bottom, 180 = left, 270 = top @default 270 */
  startAngle?: number;

  /** Determines whether `role="progressbar"` and `aria-*` value attributes should be added to section curves @default true */
  withAria?: boolean;
}

export type RingProgressFactory = Factory<{
  props: RingProgressProps;
  ref: HTMLDivElement;
  stylesNames: RingProgressStylesNames;
  vars: RingProgressCssVariables;
}>;

const defaultProps = {
  size: 120,
  thickness: 12,
  startAngle: 270,
  withAria: true,
} satisfies Partial<RingProgressProps>;

const varsResolver = createVarsResolver<RingProgressFactory>(
  (_, { size, thickness, transitionDuration, startAngle }) => ({
    root: {
      '--rp-size': rem(size),
      '--rp-label-offset': rem(getClampedThickness(thickness!, size!) * 2),
      '--rp-transition-duration': transitionDuration ? `${transitionDuration}ms` : undefined,
    },
    svg: {
      '--rp-start-angle': `${startAngle}deg`,
    },
  })
);

export const RingProgress = factory<RingProgressFactory>((_props) => {
  const props = useProps('RingProgress', defaultProps, _props);
  const {
    classNames,
    className,
    style,
    styles,
    unstyled,
    vars,
    label,
    sections,
    size,
    thickness,
    roundCaps,
    rootColor,
    transitionDuration,
    sectionGap,
    segments,
    startAngle,
    withAria,
    attributes,
    ...others
  } = props;

  const getStyles = useStyles<RingProgressFactory>({
    name: 'RingProgress',
    classes,
    props,
    className,
    style,
    classNames,
    styles,
    unstyled,
    attributes,
    vars,
    varsResolver,
  });

  const clampedThickness = getClampedThickness(thickness, size);

  const sectionsWithAria = withAria
    ? sections.map((section) => {
        const ariaValue = Math.min(Math.max(section.value, 0), 100);
        return {
          role: 'progressbar',
          'aria-valuemin': 0,
          'aria-valuemax': 100,
          'aria-valuenow': ariaValue,
          'aria-valuetext': `${ariaValue}%`,
          ...section,
        };
      })
    : sections;

  const withSegments = !!segments && segments > 0;
  const total = Math.min(
    Math.max(
      sections.reduce((acc, section) => acc + section.value, 0),
      0
    ),
    100
  );
  const rootAria =
    withAria && withSegments
      ? {
          role: 'progressbar',
          'aria-valuemin': 0,
          'aria-valuemax': 100,
          'aria-valuenow': total,
          'aria-valuetext': `${Math.round(total)}%`,
        }
      : undefined;

  const curves = getCurves({
    size,
    thickness: clampedThickness,
    sections: withSegments ? sections : sectionsWithAria,
    renderRoundedLineCaps: roundCaps,
    rootColor,
    sectionGap: withSegments ? (sectionGap ?? Math.min(4, 90 / segments)) : sectionGap,
    segments,
  }).map(({ data, sum, root, lineRoundCaps, offset }, index) => (
    <Curve
      {...data}
      key={index}
      size={size}
      thickness={clampedThickness}
      sum={sum}
      offset={offset}
      color={data?.color}
      root={root}
      lineRoundCaps={lineRoundCaps}
      getStyles={getStyles}
    />
  ));

  return (
    <Box {...getStyles('root')} size={size} {...rootAria} {...others}>
      <svg {...getStyles('svg')} viewBox={`0 0 ${size} ${size}`}>
        {curves}
      </svg>
      {label && <div {...getStyles('label')}>{label}</div>}
    </Box>
  );
});

RingProgress.classes = classes;
RingProgress.varsResolver = varsResolver;
RingProgress.displayName = '@mantine/core/RingProgress';

export namespace RingProgress {
  export type Props = RingProgressProps;
  export type StylesNames = RingProgressStylesNames;
  export type Factory = RingProgressFactory;
  export type CssVariables = RingProgressCssVariables;
  export type Section = RingProgressSection;
}

import { Children, cloneElement, isValidElement } from 'react';
import {
  Box,
  BoxProps,
  createVarsResolver,
  ElementProps,
  factory,
  Factory,
  getContrastColor,
  getRadius,
  getThemeColor,
  MantineColor,
  MantineRadius,
  rem,
  StylesApiProps,
  useProps,
  useStyles,
} from '../../core';
import { TimelineProvider } from './Timeline.context';
import {
  TimelineItem,
  TimelineItemStylesNames,
  TimelineItemProps,
  TimelineItemFactory,
} from './TimelineItem/TimelineItem';
import classes from './Timeline.module.css';
export type TimelineStylesNames = 'root' | TimelineItemStylesNames;
export type TimelineCssVariables = {
  root: '--tl-line-width' | '--tl-bullet-size' | '--tl-color' | '--tl-icon-color' | '--tl-radius';
};

export interface TimelineProps
  extends BoxProps, StylesApiProps<TimelineFactory>, ElementProps<'div'> {
  /** `Timeline.Item` components */
  children?: React.ReactNode;

  /** Index of the active element */
  active?: number;

  /** Key of `theme.colors` or any valid CSS color to control active item colors @default theme.primaryColor */
  color?: MantineColor;

  /** Key of `theme.radius` or any valid CSS value to set `border-radius`, numbers are converted to rem @default '1000px' */
  radius?: MantineRadius;

  /** Size of the bullet @default 20 */
  bulletSize?: number | string;

  /** Position of content relative to the bullet @default 'left' */
  align?: 'right' | 'left';

  /** Control width of the line @default 4 */
  lineWidth?: number | string;

  /** If set, the active items direction is reversed without reversing items order @default false */
  reverseActive?: boolean;

  /** If set, adjusts text color based on background color for `filled` variant @default theme.autoContrast */
  autoContrast?: boolean;
}

export type TimelineFactory = Factory<{
  props: TimelineProps;
  ref: HTMLDivElement;
  stylesNames: TimelineStylesNames;
  vars: TimelineCssVariables;
  staticComponents: {
    Item: typeof TimelineItem;
  };
}>;

const defaultProps = {
  active: -1,
  align: 'left',
} satisfies Partial<TimelineProps>;

const varsResolver = createVarsResolver<TimelineFactory>(
  (theme, { bulletSize, lineWidth, radius, color, autoContrast }) => ({
    root: {
      '--tl-bullet-size': rem(bulletSize),
      '--tl-line-width': rem(lineWidth),
      '--tl-radius': radius === undefined ? undefined : getRadius(radius),
      '--tl-color': color ? getThemeColor(color, theme) : undefined,
      '--tl-icon-color': undefined,
      '--tl-contrast-color': getContrastColor({ color, theme, autoContrast }),
    },
  })
);

export const Timeline = factory<TimelineFactory>((_props) => {
  const props = useProps('Timeline', defaultProps, _props);
  const {
    classNames,
    className,
    style,
    styles,
    unstyled,
    vars,
    children,
    active,
    color,
    radius,
    bulletSize,
    align,
    lineWidth,
    reverseActive,
    mod,
    autoContrast,
    attributes,
    ...others
  } = props;

  const getStyles = useStyles<TimelineFactory>({
    name: 'Timeline',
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

  const activeIndex = active ?? -1;
  const _children = Children.toArray(children).filter(
    isValidElement
  ) as React.ReactElement<TimelineItemProps>[];
  const items = _children.map((item, index) =>
    cloneElement(item, { index: item.props.index ?? index })
  );

  return (
    <TimelineProvider
      value={{
        getStyles,
        active: activeIndex,
        itemsCount: _children.length,
        reverseActive,
        align,
        autoContrast,
      }}
    >
      <Box {...getStyles('root')} mod={[{ align }, mod]} role="list" {...others}>
        {items}
      </Box>
    </TimelineProvider>
  );
});

Timeline.classes = classes;
Timeline.varsResolver = varsResolver;
Timeline.displayName = '@mantine/core/Timeline';
Timeline.Item = TimelineItem;

export namespace Timeline {
  export type Props = TimelineProps;
  export type StylesNames = TimelineStylesNames;
  export type CssVariables = TimelineCssVariables;
  export type Factory = TimelineFactory;

  export namespace Item {
    export type Props = TimelineItemProps;
    export type StylesNames = TimelineItemStylesNames;
    export type Factory = TimelineItemFactory;
  }
}

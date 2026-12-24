import {
  Box,
  BoxProps,
  createVarsResolver,
  ElementProps,
  factory,
  Factory,
  getContrastColor,
  MantineColor,
  monochromeColors,
  parseThemeColor,
  StylesApiProps,
  useProps,
  useStyles,
} from '../../core';
import { getMarkColor } from './get-mark-color';
import classes from './Mark.module.css';

export type MarkStylesNames = 'root';
export type MarkCssVariables = {
  root: '--mark-bg-dark' | '--mark-bg-light' | '--mark-color';
};

export interface MarkProps extends BoxProps, StylesApiProps<MarkFactory>, ElementProps<'mark'> {
  /** Key of `theme.colors` or any valid CSS color @default yellow */
  color?: MantineColor | string;
}

export type MarkFactory = Factory<{
  props: MarkProps;
  ref: HTMLElement;
  stylesNames: MarkStylesNames;
  vars: MarkCssVariables;
}>;

const defaultProps = {
  color: 'yellow',
} satisfies Partial<MarkProps>;

const varsResolver = createVarsResolver<MarkFactory>((theme, { color }) => ({
  root: {
    '--mark-bg-dark': getMarkColor({ color, theme, defaultShade: 5 }),
    '--mark-bg-light': getMarkColor({ color, theme, defaultShade: 2 }),
    '--mark-color':
      theme.colors[parseThemeColor({ color, theme }).color] === monochromeColors
        ? getContrastColor({ color, theme, autoContrast: true })
        : undefined,
  },
}));

export const Mark = factory<MarkFactory>((_props) => {
  const props = useProps('Mark', defaultProps, _props);
  const {
    classNames,
    className,
    style,
    styles,
    unstyled,
    vars,
    color,
    variant,
    attributes,
    ...others
  } = props;

  const getStyles = useStyles<MarkFactory>({
    name: 'Mark',
    props,
    className,
    style,
    classes,
    classNames,
    styles,
    unstyled,
    attributes,
    vars,
    varsResolver,
  });

  return <Box component="mark" variant={variant} {...getStyles('root')} {...others} />;
});

Mark.classes = classes;
Mark.varsResolver = varsResolver;
Mark.displayName = '@mantine/core/Mark';

export namespace Mark {
  export type Props = MarkProps;
  export type StylesNames = MarkStylesNames;
  export type CssVariables = MarkCssVariables;
  export type Factory = MarkFactory;
}

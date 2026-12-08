import {
  Box,
  BoxProps,
  createVarsResolver,
  ElementProps,
  factory,
  Factory,
  getSize,
  getThemeColor,
  MantineColor,
  MantineSize,
  rem,
  StylesApiProps,
  useProps,
  useStyles,
} from '../../core';
import { UnstyledButton } from '../UnstyledButton';
import classes from './Burger.module.css';

export type BurgerStylesNames = 'root' | 'burger';
export type BurgerCssVariables = {
  root:
    | '--burger-color'
    | '--burger-size'
    | '--burger-line-size'
    | '--burger-transition-duration'
    | '--burger-transition-timing-function';
};

export interface BurgerProps
  extends BoxProps, StylesApiProps<BurgerFactory>, ElementProps<'button'> {
  /** Controls burger `width` and `height`, numbers are converted to rem @default 'md' */
  size?: MantineSize | (string & {}) | number;

  /** Controls height of lines, numbers are converted to rem @default `size / 12` */
  lineSize?: string | number;

  /** Key of `theme.colors` or any valid CSS value, by default `theme.white` in dark color scheme and `theme.black` in light */
  color?: MantineColor;

  /** When `true`, the burger transforms into the `closedState` icon. If set, also controls the `aria-expanded` attribute. @default false */
  opened?: boolean;

  /** Icon shown when `opened` is `true` @default 'x' */
  closedState?: 'x' | 'rightArrow' | 'leftArrow';

  /** `transition-duration` property value in ms @default 300 */
  transitionDuration?: number;

  /** `transition-timing-function` property value @default 'ease' */
  transitionTimingFunction?: string;
}

export type BurgerFactory = Factory<{
  props: BurgerProps;
  ref: HTMLButtonElement;
  stylesNames: BurgerStylesNames;
  vars: BurgerCssVariables;
}>;

const defaultProps = {
  closedState: 'x',
} satisfies Partial<BurgerProps>;

const varsResolver = createVarsResolver<BurgerFactory>(
  (theme, { color, size, lineSize, transitionDuration, transitionTimingFunction }) => ({
    root: {
      '--burger-color': color ? getThemeColor(color, theme) : undefined,
      '--burger-size': getSize(size, 'burger-size'),
      '--burger-line-size': lineSize ? rem(lineSize) : undefined,
      '--burger-transition-duration':
        transitionDuration === undefined ? undefined : `${transitionDuration}ms`,
      '--burger-transition-timing-function': transitionTimingFunction,
    },
  })
);

export const Burger = factory<BurgerFactory>((_props) => {
  const props = useProps('Burger', defaultProps, _props);
  const {
    classNames,
    className,
    style,
    styles,
    unstyled,
    vars,
    opened,
    closedState,
    children,
    transitionDuration,
    transitionTimingFunction,
    lineSize,
    attributes,
    ...others
  } = props;

  const getStyles = useStyles<BurgerFactory>({
    name: 'Burger',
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

  return (
    <UnstyledButton aria-expanded={opened} {...getStyles('root')} {...others}>
      <Box mod={['reduce-motion', { opened, closedState }]} {...getStyles('burger')} />
      {children}
    </UnstyledButton>
  );
});

Burger.classes = classes;
Burger.varsResolver = varsResolver;
Burger.displayName = '@mantine/core/Burger';

export namespace Burger {
  export type Props = BurgerProps;
  export type StylesNames = BurgerStylesNames;
  export type CssVariables = BurgerCssVariables;
  export type Factory = BurgerFactory;
}

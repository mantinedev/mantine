import {
  Box,
  BoxProps,
  createVarsResolver,
  getRadius,
  getSize,
  MantineRadius,
  MantineSize,
  polymorphicFactory,
  PolymorphicFactory,
  rem,
  StylesApiProps,
  useProps,
  useStyles,
} from '../../core';
import { ButtonLabel, useUnstyledButtonProps } from '../UnstyledButton/UnstyledButton';
import { CloseIcon } from './CloseIcon';
import classes from './CloseButton.module.css';

export type CloseButtonVariant = 'subtle' | 'transparent';
export type CloseButtonStylesNames = 'root';
export type CloseButtonCssVariables = {
  root: '--cb-icon-size' | '--cb-size' | '--cb-radius';
};

export interface __CloseButtonProps {
  /** If set, applies disabled styles and `aria-disabled` without the native `disabled` attribute, the button stays focusable and receives events */
  'data-disabled'?: boolean;

  /** Controls width and height of the button. Numbers are converted to rem. @default 'md' */
  size?: MantineSize | (string & {}) | number;

  /** Key of `theme.radius` or any valid CSS value to set border-radius. Numbers are converted to rem. @default theme.defaultRadius */
  radius?: MantineRadius;

  /** Sets `disabled` attribute, assigns disabled styles */
  disabled?: boolean | undefined;

  /** `X` icon `width` and `height` @default 70% */
  iconSize?: number | string;

  /** Content rendered inside the button. For example `VisuallyHidden` with label for screen readers. */
  children?: React.ReactNode;

  /** React node to replace the default close icon. If set, `iconSize` prop is ignored. */
  icon?: React.ReactNode;
}

export interface CloseButtonProps
  extends __CloseButtonProps, BoxProps, StylesApiProps<CloseButtonFactory> {
  __staticSelector?: string;
  __defaultLabel?: string;
}

export type CloseButtonFactory = PolymorphicFactory<{
  props: CloseButtonProps;
  defaultComponent: 'button';
  defaultRef: HTMLButtonElement;
  stylesNames: CloseButtonStylesNames;
  variant: CloseButtonVariant;
  vars: CloseButtonCssVariables;
}>;

const defaultProps = {
  variant: 'subtle',
} satisfies Partial<CloseButtonProps>;

const varsResolver = createVarsResolver<CloseButtonFactory>((_, { size, radius, iconSize }) => ({
  root: {
    '--cb-size': getSize(size, 'cb-size'),
    '--cb-radius': radius === undefined ? undefined : getRadius(radius),
    '--cb-icon-size': rem(iconSize),
  },
}));

export const CloseButton = polymorphicFactory<CloseButtonFactory>((_props) => {
  const props = useProps('CloseButton', defaultProps, _props);
  const {
    iconSize,
    children,
    vars,
    radius,
    className,
    classNames,
    style,
    styles,
    unstyled,
    'data-disabled': dataDisabled,
    disabled,
    variant,
    icon,
    mod,
    attributes,
    __staticSelector,
    __defaultLabel,
    ...others
  } = props;

  const getStyles = useStyles<CloseButtonFactory>({
    name: __staticSelector || 'CloseButton',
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

  const buttonProps = useUnstyledButtonProps({
    'aria-disabled': dataDisabled || undefined,
    ...others,
    unstyled,
    variant,
    disabled,
    mod: [{ disabled: disabled || dataDisabled }, mod],
    ...getStyles('root', { variant, active: !disabled && !dataDisabled }),
    children: (
      <>
        {icon || <CloseIcon />}
        {children}
      </>
    ),
  });
  if (
    !__defaultLabel ||
    icon ||
    children != null ||
    'title' in buttonProps ||
    'aria-label' in buttonProps ||
    'aria-labelledby' in buttonProps
  ) {
    return <Box {...buttonProps} />;
  }

  return (
    <Box {...buttonProps}>
      {buttonProps.children}
      <ButtonLabel>{__defaultLabel}</ButtonLabel>
    </Box>
  );
});

CloseButton.classes = classes;
CloseButton.varsResolver = varsResolver;
CloseButton.displayName = '@mantine/core/CloseButton';

export namespace CloseButton {
  export type Props = CloseButtonProps;
  export type StylesNames = CloseButtonStylesNames;
  export type Factory = CloseButtonFactory;
  export type Variant = CloseButtonVariant;
  export type CssVariables = CloseButtonCssVariables;
}

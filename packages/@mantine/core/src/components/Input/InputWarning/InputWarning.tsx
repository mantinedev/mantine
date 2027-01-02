import { use } from 'react';
import {
  Box,
  BoxProps,
  createVarsResolver,
  ElementProps,
  factory,
  Factory,
  getFontSize,
  MantineFontSize,
  rem,
  StylesApiProps,
  useProps,
  useStyles,
} from '../../../core';
import { InputWrapperContext } from '../InputWrapper.context';
import classes from '../Input.module.css';

export type InputWarningStylesNames = 'warning';
export type InputWarningCssVariables = {
  warning: '--input-warning-size';
};

export interface InputWarningProps
  extends BoxProps, StylesApiProps<InputWarningFactory>, ElementProps<'div'> {
  __staticSelector?: string;
  __inheritStyles?: boolean;

  /** Controls warning `font-size` @default 'sm' */
  size?: MantineFontSize;
}

export type InputWarningFactory = Factory<{
  props: InputWarningProps;
  ref: HTMLParagraphElement;
  stylesNames: InputWarningStylesNames;
  vars: InputWarningCssVariables;
}>;

const varsResolver = createVarsResolver<InputWarningFactory>((_, { size }) => ({
  warning: {
    '--input-warning-size':
      size === undefined ? undefined : `calc(${getFontSize(size)} - ${rem(2)})`,
  },
}));

export const InputWarning = factory<InputWarningFactory>((_props) => {
  const props = useProps('InputWarning', null, _props);
  const {
    classNames,
    className,
    style,
    styles,
    unstyled,
    vars,
    attributes,
    __staticSelector,
    __inheritStyles = true,
    ...others
  } = props;

  const _getStyles = useStyles<InputWarningFactory>({
    name: ['InputWrapper', __staticSelector],
    props,
    classes,
    className,
    style,
    classNames,
    styles,
    unstyled,
    attributes,
    rootSelector: 'warning',
    vars,
    varsResolver,
  });

  const ctx = use(InputWrapperContext);
  const getStyles = (__inheritStyles && ctx?.getStyles) || _getStyles;

  return (
    <Box
      component="p"
      {...getStyles('warning', ctx?.getStyles ? { className, style } : undefined)}
      {...others}
    />
  );
});

InputWarning.classes = classes;
InputWarning.varsResolver = varsResolver;
InputWarning.displayName = '@mantine/core/InputWarning';

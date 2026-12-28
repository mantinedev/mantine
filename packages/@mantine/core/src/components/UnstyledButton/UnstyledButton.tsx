import {
  Box,
  BoxComponentProps,
  ElementProps,
  PlaceholderPolymorphicProps,
  polymorphicFactory,
  PolymorphicFactory,
  StylesApiProps,
  useProps,
  useStyles,
} from '../../core';
import classes from './UnstyledButton.module.css';

export type UnstyledButtonStylesNames = 'root';

export interface UnstyledButtonProps
  extends Omit<BoxComponentProps, 'vars' | 'variant'>, StylesApiProps<UnstyledButtonFactory> {
  __staticSelector?: string;
}

const defaultProps = {
  __staticSelector: 'UnstyledButton',
} satisfies Partial<UnstyledButtonProps>;

export type UnstyledButtonFactory = PolymorphicFactory<{
  props: UnstyledButtonProps;
  stylesNames: UnstyledButtonStylesNames;
  defaultComponent: 'button';
  defaultRef: HTMLButtonElement;
}>;

type UnstyledButtonElementProps = ElementProps<'button'> & PlaceholderPolymorphicProps;

export function ButtonLabel({ children }: { children: string }) {
  return (
    <span
      style={{
        position: 'absolute',
        width: 1,
        height: 1,
        overflow: 'hidden',
        clipPath: 'inset(50%)',
        whiteSpace: 'nowrap',
      }}
    >
      {children}
    </span>
  );
}

export function useUnstyledButtonProps(
  _props: UnstyledButtonProps & UnstyledButtonElementProps
): BoxComponentProps & UnstyledButtonElementProps {
  const props = useProps('UnstyledButton', defaultProps, _props);
  const {
    className,
    component = 'button',
    __staticSelector,
    unstyled,
    classNames,
    styles,
    style,
    attributes,
    ...others
  } = props;

  const getStyles = useStyles<UnstyledButtonFactory>({
    name: __staticSelector,
    props,
    classes,
    className,
    style,
    classNames,
    styles,
    unstyled,
    attributes,
  });

  return {
    ...getStyles('root', { focusable: true }),
    component,
    type: component === 'button' ? 'button' : undefined,
    ...others,
  };
}

export const UnstyledButton = polymorphicFactory<UnstyledButtonFactory>((props) => {
  const buttonProps = useUnstyledButtonProps(props);
  return <Box {...buttonProps} />;
});

UnstyledButton.classes = classes;
UnstyledButton.displayName = '@mantine/core/UnstyledButton';

export namespace UnstyledButton {
  export type Props = UnstyledButtonProps;
  export type StylesNames = UnstyledButtonStylesNames;
  export type Factory = UnstyledButtonFactory;
}

import {
  Box,
  BoxProps,
  CompoundStylesApiProps,
  ElementProps,
  factory,
  Factory,
  useProps,
} from '../../../core';
import { useUnstyledButtonProps } from '../../UnstyledButton/UnstyledButton';
import { usePaginationContext } from '../Pagination.context';
import classes from '../Pagination.module.css';

export type PaginationControlStylesNames = 'control';

export interface PaginationControlProps
  extends BoxProps, CompoundStylesApiProps<PaginationControlFactory>, ElementProps<'button'> {
  /** Applies active styles, adds `data-active` attribute */
  active?: boolean;

  /** Applies padding @default true */
  withPadding?: boolean;
}

export type PaginationControlFactory = Factory<{
  props: PaginationControlProps;
  ref: HTMLButtonElement;
  stylesNames: PaginationControlStylesNames;
  compound: true;
}>;

const defaultProps = {
  withPadding: true,
} satisfies Partial<PaginationControlProps>;

export function usePaginationControlProps(
  _props: PaginationControlProps & { ref?: React.Ref<HTMLButtonElement> }
): ReturnType<typeof useUnstyledButtonProps> & { href?: string } {
  const props = useProps('PaginationControl', defaultProps, _props);
  const {
    classNames,
    className,
    style,
    styles,
    vars,
    active,
    disabled,
    withPadding,
    mod,
    ...others
  } = props;

  const ctx = usePaginationContext();
  const _disabled = disabled || ctx.disabled;

  const controlProps = useUnstyledButtonProps({
    disabled: _disabled,
    mod: [{ active, disabled: _disabled, 'with-padding': withPadding }, mod],
    ...ctx.getStyles('control', { className, style, classNames, styles, active: !_disabled }),
    ...others,
  });

  if (controlProps.component === 'a' && (_disabled || controlProps.disabled)) {
    return {
      ...controlProps,
      disabled: undefined,
      href: undefined,
      role: controlProps.role ?? 'link',
      'aria-disabled': true,
      tabIndex: -1,
      onClick: undefined,
      onClickCapture: undefined,
    };
  }

  return controlProps;
}

export const PaginationControl = factory<PaginationControlFactory>((props) => {
  const controlProps = usePaginationControlProps(props);
  return <Box {...controlProps} />;
});

PaginationControl.classes = classes;
PaginationControl.displayName = '@mantine/core/PaginationControl';

import { use } from 'react';
import { useMergedRef } from '@mantine/hooks';
import {
  Box,
  BoxProps,
  ElementProps,
  factory,
  Factory,
  StylesApiProps,
  useProps,
  useStyles,
} from '../../../core';
import { InputWrapperContext } from '../../Input';
import { PillGroupContext } from '../../Pill/PillGroup/PillGroup';
import { PillsInputContext } from '../PillsInput.context';
import classes from '../PillsInput.module.css';

export type PillsInputFieldStylesNames = 'field';

export interface PillsInputFieldProps
  extends BoxProps, StylesApiProps<PillsInputFieldFactory>, ElementProps<'input', 'type'> {
  /** Controls input styles when focused. If `auto` the input is hidden when not focused. If `visible` the input will always remain visible. @default 'visible' */
  type?: 'auto' | 'visible' | 'hidden';

  /** If set, cursor is changed to pointer */
  pointer?: boolean;
}

export type PillsInputFieldFactory = Factory<{
  props: PillsInputFieldProps;
  ref: HTMLInputElement;
  stylesNames: PillsInputFieldStylesNames;
}>;

const defaultProps = {
  type: 'visible',
} satisfies Partial<PillsInputFieldProps>;

export const PillsInputField = factory<PillsInputFieldFactory>((_props) => {
  const props = useProps('PillsInputField', defaultProps, _props);
  const {
    classNames,
    className,
    style,
    styles,
    unstyled,
    vars,
    type,
    disabled,
    id,
    pointer,
    mod,
    attributes,
    ref,
    onMouseDown,
    ...others
  } = props;
  const ctx = use(PillsInputContext);
  const groupCtx = use(PillGroupContext);
  const inputWrapperCtx = use(InputWrapperContext);

  const getStyles = useStyles<PillsInputFieldFactory>({
    name: 'PillsInputField',
    classes,
    props,
    className,
    style,
    classNames,
    styles,
    unstyled,
    attributes,
    rootSelector: 'field',
  });

  const _disabled = disabled || ctx?.disabled;
  const fieldProps = { ...getStyles('field'), ...others };
  const descriptionIds = [inputWrapperCtx?.describedBy, fieldProps['aria-describedby']]
    .join(' ')
    .split(/\s+/)
    .filter(Boolean);
  const ariaRequired = fieldProps['aria-required'] ?? (ctx?.required || undefined);

  return (
    <Box
      component="input"
      ref={useMergedRef(ref, ctx?.fieldRef)}
      data-type={type}
      disabled={_disabled}
      mod={[{ disabled: _disabled, pointer, 'no-wrap': groupCtx?.wrap === false }, mod]}
      {...fieldProps}
      id={inputWrapperCtx?.inputId || id}
      aria-invalid={fieldProps['aria-invalid'] ?? ctx?.hasError}
      aria-describedby={Array.from(new Set(descriptionIds)).join(' ') || undefined}
      aria-required={fieldProps.required ? undefined : ariaRequired}
      aria-busy={fieldProps['aria-busy'] ?? (ctx?.loading || undefined)}
      type="text"
      onMouseDown={(event) => {
        !pointer && event.stopPropagation();
        onMouseDown?.(event);
      }}
    />
  );
});

PillsInputField.classes = classes;
PillsInputField.displayName = '@mantine/core/PillsInputField';

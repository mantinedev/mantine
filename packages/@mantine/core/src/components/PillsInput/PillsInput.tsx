import { useRef } from 'react';
import { BoxProps, ElementProps, factory, Factory, StylesApiProps, useProps } from '../../core';
import { __BaseInputProps, __InputStylesNames } from '../Input';
import { InputBase } from '../InputBase';
import { PillsInputContext, PillsInputContextValue } from './PillsInput.context';
import {
  PillsInputField,
  PillsInputFieldProps,
  PillsInputFieldFactory,
  PillsInputFieldStylesNames,
} from './PillsInputField/PillsInputField';
export interface PillsInputProps
  extends
    BoxProps,
    __BaseInputProps,
    StylesApiProps<PillsInputFactory>,
    ElementProps<'div', 'size'> {
  __stylesApiProps?: Record<string, any>;
  __staticSelector?: string;
}

export type PillsInputFactory = Factory<{
  props: PillsInputProps;
  ref: HTMLDivElement;
  stylesNames: __InputStylesNames;
  staticComponents: {
    Field: typeof PillsInputField;
  };
}>;

const defaultProps = {
  size: 'sm',
} satisfies Partial<PillsInputProps>;

export const PillsInput = factory<PillsInputFactory>((_props) => {
  const props = useProps(['Input', 'InputWrapper', 'PillsInput'], defaultProps, _props);
  const {
    children,
    onMouseDown,
    onClick,
    size,
    disabled,
    required,
    loading,
    __staticSelector,
    error,
    variant,
    ...others
  } = props;

  const fieldRef = useRef<HTMLInputElement>(null);

  return (
    <PillsInputContext
      value={{ fieldRef, size, disabled, required, loading, hasError: !!error, variant }}
    >
      <InputBase
        size={size}
        error={error}
        variant={variant}
        component="div"
        data-no-overflow
        data-pills
        onMouseDown={(event) => {
          event.preventDefault();
          onMouseDown?.(event);
          if (event.button === 0 && !event.ctrlKey) {
            fieldRef.current?.focus();
          }
        }}
        onClick={(event) => {
          const fieldset = event.currentTarget.closest('fieldset');
          if (!fieldset?.disabled) {
            if (
              (event.detail === 0 || event.target !== fieldRef.current) &&
              !event.ctrlKey &&
              !event.defaultPrevented
            ) {
              fieldRef.current?.focus();
            }
            onClick?.(event);
          }
          event.preventDefault();
        }}
        {...others}
        multiline
        disabled={disabled}
        required={required}
        loading={loading}
        __staticSelector={__staticSelector || 'PillsInput'}
        withAria={false}
      >
        {children}
      </InputBase>
    </PillsInputContext>
  );
});

PillsInput.displayName = '@mantine/core/PillsInput';
PillsInput.classes = InputBase.classes;
PillsInput.Field = PillsInputField;

export namespace PillsInput {
  export type Props = PillsInputProps;
  export type Factory = PillsInputFactory;
  export type ContextValue = PillsInputContextValue;

  export namespace Field {
    export type Props = PillsInputFieldProps;
    export type Factory = PillsInputFieldFactory;
    export type StylesNames = PillsInputFieldStylesNames;
  }
}

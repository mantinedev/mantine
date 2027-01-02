import { useId } from 'react';
import { __InputWrapperProps, useProps } from '@mantine/core';

export function useFieldFeedbackProps(
  inputId: string,
  props: __InputWrapperProps,
  fieldIds: (string | undefined)[]
) {
  const prefix = useId();
  const wrapper = useProps<__InputWrapperProps>(
    ['Input', 'InputWrapper', 'InputBase'],
    {},
    {
      errorProps: props.errorProps,
      warningProps: props.warningProps,
      successProps: props.successProps,
    }
  );

  function getMessageProps<T extends { id?: string }>(state: string, messageProps: T | undefined) {
    return !messageProps?.id && fieldIds.includes(`${inputId}-${state}`)
      ? { ...messageProps, id: `${prefix}-${state}` }
      : messageProps;
  }

  return {
    errorProps: getMessageProps('error', wrapper.errorProps),
    warningProps: getMessageProps('warning', wrapper.warningProps),
    successProps: getMessageProps('success', wrapper.successProps),
  };
}

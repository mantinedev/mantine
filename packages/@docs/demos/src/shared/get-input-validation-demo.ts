import { MantineDemo } from '@mantinex/demo';
import { inputValidationControls } from './input-controls';

export interface InputValidationControls {
  state: 'error' | 'warning' | 'success';
  withMessage: boolean;
  withStateTextColor: boolean;
}

interface InputValidationDemoOptions {
  render: (props: {
    error?: string | true;
    warning?: string | true;
    success?: string | true;
    withStateTextColor: boolean;
  }) => React.ReactElement;
  code: string;
  dataCode?: string;
  error: string;
  warning: string;
  success: string;
  minHeight?: number;
}

export function getInputValidationDemo({
  render,
  code,
  dataCode,
  error,
  warning,
  success,
  minHeight = 84,
}: InputValidationDemoOptions): MantineDemo {
  const messages = { error, warning, success };
  const getCode = ({
    state = 'error',
    withMessage,
    withStateTextColor,
  }: Partial<InputValidationControls>) => {
    const stateProp = withMessage ? `${state}="${messages[state]}"` : state;
    return code.replace(
      '{{props}}',
      withStateTextColor ? `${stateProp}\n      withStateTextColor` : stateProp
    );
  };

  return {
    type: 'configurator',
    component: ({ state, withMessage, withStateTextColor }: InputValidationControls) =>
      render({ [state]: withMessage ? messages[state] : true, withStateTextColor }),
    code: dataCode
      ? [
          { fileName: 'Demo.tsx', language: 'tsx', code: getCode },
          { fileName: 'data.ts', language: 'tsx', code: dataCode },
        ]
      : getCode,
    controls: inputValidationControls,
    centered: true,
    maxWidth: 340,
    minHeight,
  };
}

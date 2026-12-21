import { MantineDemo } from '@mantinex/demo';
import { inputValidationControls } from './input-controls';

export interface InputValidationControls {
  state: 'error' | 'success';
  withMessage: boolean;
}

interface InputValidationDemoOptions {
  render: (props: { error?: string | true; success?: string | true }) => React.ReactElement;
  code: string;
  dataCode?: string;
  error: string;
  success: string;
  minHeight?: number;
}

export function getInputValidationDemo({
  render,
  code,
  dataCode,
  error,
  success,
  minHeight = 84,
}: InputValidationDemoOptions): MantineDemo {
  const messages = { error, success };
  const getCode = ({ state = 'error', withMessage }: Partial<InputValidationControls>) =>
    code.replace('{{props}}', withMessage ? `${state}="${messages[state]}"` : state);

  return {
    type: 'configurator',
    component: ({ state, withMessage }: InputValidationControls) =>
      render({ [state]: withMessage ? messages[state] : true }),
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

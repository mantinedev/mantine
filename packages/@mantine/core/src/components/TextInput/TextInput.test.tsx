import { Profiler } from 'react';
import { inputDefaultProps, inputStylesApiSelectors, render, tests } from '@mantine-tests/core';
import { __InputStylesNames } from '../Input';
import { TextInput, TextInputProps } from './TextInput';

const defaultProps: TextInputProps = {
  ...inputDefaultProps,
};

describe('@mantine/core/TextInput', () => {
  tests.axe([
    <TextInput aria-label="test-label" key="1" />,
    <TextInput label="test-label" key="2" />,
    <TextInput label="test-label" error key="3" />,
    <TextInput label="test-label" error="test-error" id="test" key="4" />,
    <TextInput label="test-label" description="test-description" key="5" />,
  ]);

  tests.itSupportsSystemProps<TextInputProps, __InputStylesNames>({
    component: TextInput,
    props: defaultProps,
    displayName: '@mantine/core/TextInput',
    stylesApiSelectors: [...inputStylesApiSelectors],
  });

  tests.itSupportsInputProps<TextInputProps>({
    component: TextInput,
    props: defaultProps,
    selector: 'input',
  });

  tests.itSupportsSharedInputDefaults<TextInputProps>({
    component: TextInput,
    props: defaultProps,
    componentName: 'TextInput',
  });

  it('commits once at mount with static id', () => {
    const phases: string[] = [];
    render(
      <Profiler id="text-input" onRender={(_id, phase) => phases.push(phase)}>
        <TextInput label="Label" id="static-id" />
      </Profiler>
    );
    expect(phases).toEqual(['mount']);
  });
});

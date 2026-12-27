import { use } from 'react';
import { render, screen, tests, userEvent } from '@mantine-tests/core';
import { Radio } from '../Radio';
import {
  RadioGroup,
  RadioGroupContext,
  RadioGroupProps,
  RadioGroupStylesNames,
} from './RadioGroup';

const defaultProps: RadioGroupProps = {
  label: 'test-label',
  description: 'test-description',
  error: 'test-error',
  withAsterisk: true,
  children: [
    <Radio value="test-value-1" label="test-label-1" key={1} />,
    <Radio value="test-value-2" label="test-label-2" key={2} />,
    <Radio value="test-value-3" label="test-label-3" key={3} />,
  ],
};

describe('@mantine/core/RadioGroup', () => {
  tests.axe([
    <RadioGroup key="1">
      <Radio value="test-1" label="test-1" />
      <Radio value="test-2" label="test-2" />
      <Radio value="test-3" label="test-3" />
    </RadioGroup>,
  ]);

  tests.itSupportsSystemProps<RadioGroupProps, RadioGroupStylesNames>({
    component: RadioGroup,
    props: defaultProps,
    children: true,
    displayName: '@mantine/core/RadioGroup',
    stylesApiSelectors: ['root', 'description', 'error', 'label', 'required'],
  });

  it('selects a numeric value without selecting its string equivalent', async () => {
    function Selection() {
      const value = use(RadioGroupContext)?.value;
      return (
        <output>
          {typeof value}:{value}
        </output>
      );
    }

    const onChange = jest.fn();
    render(
      <RadioGroup<number | string> defaultValue="0" onChange={onChange}>
        <Radio value="0" />
        <Radio value={0} />
        <Selection />
      </RadioGroup>
    );
    const [first, second] = screen.getAllByRole('radio');
    await userEvent.click(second);
    expect(onChange).toHaveBeenCalledWith(0);
    expect(second).toBeChecked();
    expect(first).not.toBeChecked();
    expect(screen.getByRole('status')).toHaveTextContent('string:0');
  });

  it('sends the input event to a custom provider for numeric options', async () => {
    const onChange = jest.fn();
    render(
      <RadioGroupContext
        value={{
          value: null,
          size: undefined,
          disabled: undefined,
          name: 'choice',
          onChange: (event) => onChange(typeof event === 'string' ? event : event.currentTarget),
        }}
      >
        <Radio value={2} />
      </RadioGroupContext>
    );
    const radio = screen.getByRole('radio');
    await userEvent.click(radio);
    expect(onChange).toHaveBeenCalledWith(radio);
  });

  it('supports uncontrolled state', async () => {
    render(<RadioGroup {...defaultProps} defaultValue="test-value-1" />);
    expect(screen.getAllByRole('radio')[0]).toBeChecked();
    await userEvent.click(screen.getAllByRole('radio')[1]);
    expect(screen.getAllByRole('radio')[1]).toBeChecked();
  });

  it('supports controlled state', async () => {
    const spy = jest.fn();
    render(<RadioGroup {...defaultProps} value="test-value-2" onChange={spy} />);
    expect(screen.getAllByRole('radio')[1]).toBeChecked();
    await userEvent.click(screen.getAllByRole('radio')[0]);
    expect(screen.getAllByRole('radio')[1]).toBeChecked();
    expect(screen.getAllByRole('radio')[0]).not.toBeChecked();
    expect(spy).toHaveBeenCalledWith('test-value-1');
  });

  it('sets given name to all radio inputs', () => {
    render(<RadioGroup {...defaultProps} name="test-name" />);
    screen.getAllByRole('radio').forEach((radio) => {
      expect(radio).toHaveAttribute('name', 'test-name');
    });
  });

  it('generates unique name if name prop was not set', () => {
    render(<RadioGroup {...defaultProps} />);
    expect(screen.getAllByRole('radio')?.[1]?.getAttribute('name')?.includes('mantine-')).toBe(
      true
    );
  });

  it('prevents value changes when readOnly is true', async () => {
    const spy = jest.fn();
    render(<RadioGroup {...defaultProps} value="test-value-1" onChange={spy} readOnly />);

    expect(screen.getAllByRole('radio')[0]).toBeChecked();
    await userEvent.click(screen.getAllByRole('radio')[1]);

    // Value should not change when readOnly
    expect(screen.getAllByRole('radio')[0]).toBeChecked();
    expect(screen.getAllByRole('radio')[1]).not.toBeChecked();
    expect(spy).not.toHaveBeenCalled();
  });

  it('allows value changes when readOnly is false', async () => {
    const spy = jest.fn();
    render(<RadioGroup {...defaultProps} value="test-value-1" onChange={spy} readOnly={false} />);

    expect(screen.getByRole('radiogroup')).not.toHaveAttribute('aria-readonly');
    expect(screen.getAllByRole('radio')[0]).toBeChecked();
    await userEvent.click(screen.getAllByRole('radio')[1]);

    expect(spy).toHaveBeenCalledWith('test-value-2');
  });

  it('sets aria-readonly only on the radiogroup while readOnly is enabled', () => {
    const { container, rerender } = render(<RadioGroup {...defaultProps} readOnly />);
    const group = screen.getByRole('radiogroup');
    expect(group).toHaveAttribute('aria-readonly', 'true');
    expect(Array.from(container.querySelectorAll('[aria-readonly]'))).toEqual([group]);

    rerender(<RadioGroup {...defaultProps} />);
    expect(screen.getByRole('radiogroup')).not.toHaveAttribute('aria-readonly');
  });

  it('links group to the label with aria-labelledby only when label is rendered', () => {
    const { rerender } = render(
      <RadioGroup label="Group label">
        <Radio value="a" label="A" />
      </RadioGroup>
    );
    expect(screen.getByRole('radiogroup')).toHaveAccessibleName('Group label');

    rerender(
      <>
        <RadioGroup>
          <Radio value="a" label="A" />
        </RadioGroup>
      </>
    );
    expect(screen.getByRole('radiogroup')).not.toHaveAttribute('aria-labelledby');
  });

  it('does not set aria-labelledby when label is excluded from inputWrapperOrder', () => {
    render(
      <RadioGroup label="Group label" inputWrapperOrder={['input']}>
        <Radio value="a" label="A" />
      </RadioGroup>
    );
    expect(screen.getByRole('radiogroup')).not.toHaveAttribute('aria-labelledby');
  });

  it('sets aria-invalid and aria-required on the radiogroup element', () => {
    const { rerender } = render(
      <RadioGroup label="Group label" error="Pick one" required>
        <Radio value="a" label="A" />
      </RadioGroup>
    );
    expect(screen.getByRole('radiogroup')).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByRole('radiogroup')).toHaveAttribute('aria-required', 'true');

    rerender(
      <RadioGroup label="Group label" withAsterisk>
        <Radio value="a" label="A" />
      </RadioGroup>
    );
    expect(screen.getByRole('radiogroup')).not.toHaveAttribute('aria-invalid');
    expect(screen.getByRole('radiogroup')).not.toHaveAttribute('aria-required');
  });
});

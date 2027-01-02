import { cloneElement, isValidElement, use } from 'react';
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

  it('reports a disabled card group until a card opts back into keyboard selection', async () => {
    const onChange = jest.fn();
    const plans = (allowChange: boolean) => (
      <RadioGroup label="Plan" name="plan" disabled defaultValue="basic" onChange={onChange}>
        <Radio.Card value="basic" disabled>
          Basic
        </Radio.Card>
        <Radio.Card value="advanced" disabled={allowChange ? false : undefined}>
          Advanced
        </Radio.Card>
      </RadioGroup>
    );
    const { rerender } = render(plans(false));
    const group = screen.getByRole('radiogroup', { name: 'Plan' });
    const [basic, advanced] = screen.getAllByRole('radio');
    expect(group).toHaveAttribute('aria-disabled', 'true');
    expect(basic).toBeChecked();
    expect(basic).toBeDisabled();
    expect(advanced).toBeDisabled();

    rerender(plans(true));
    expect(group).not.toHaveAttribute('aria-disabled');
    await userEvent.tab();
    expect(advanced).toHaveFocus();
    await userEvent.keyboard(' ');
    expect(onChange).toHaveBeenCalledWith('advanced');
    expect(advanced).toBeChecked();

    rerender(plans(false));
    expect(group).toHaveAttribute('aria-disabled', 'true');
    expect(advanced).toBeDisabled();
    expect(advanced).toBeChecked();
  });

  it('reports a group disabled by the theme with styled and labelled cards', () => {
    render(
      <>
        <div id="details">Current subscription</div>
        <RadioGroup label="Plan" aria-describedby="details">
          <Radio.Card value="basic" aria-label="Basic plan">
            Basic
          </Radio.Card>
        </RadioGroup>
      </>,
      {
        components: {
          RadioGroup: { defaultProps: { disabled: true } },
          RadioCard: { defaultProps: { radius: 'md' } },
          InputWrapper: { defaultProps: { size: 'sm' } },
          UnstyledButton: { defaultProps: { className: 'option' } },
        },
      }
    );
    expect(screen.getByRole('radio', { name: 'Basic plan' })).toBeDisabled();
    expect(screen.getByRole('radiogroup', { name: 'Plan' })).toHaveAttribute(
      'aria-disabled',
      'true'
    );
  });

  it('leaves a themed enabled card outside the group disabled state', () => {
    const { rerender } = render(
      <RadioGroup disabled>
        <Radio.Card value="basic" disabled={undefined}>
          Basic
        </Radio.Card>
      </RadioGroup>,
      { components: { RadioCard: { defaultProps: { disabled: false } } } }
    );
    expect(screen.getByRole('radio')).toBeEnabled();
    expect(screen.getByRole('radiogroup')).not.toHaveAttribute('aria-disabled');
    rerender(
      <RadioGroup disabled>
        <Radio.Card value="basic" disabled>
          Basic
        </Radio.Card>
      </RadioGroup>
    );
    expect(screen.getByRole('radio')).toBeDisabled();
    expect(screen.getByRole('radiogroup')).toHaveAttribute('aria-disabled', 'true');
  });

  it('does not disable extra controls or override an authored state', () => {
    const card = <Radio.Card value="basic">Basic</Radio.Card>;
    const { rerender } = render(
      <RadioGroup disabled>
        {card}
        <button type="button">Manage plans</button>
      </RadioGroup>
    );
    expect(screen.getByRole('radiogroup')).not.toHaveAttribute('aria-disabled');
    expect(screen.getByRole('button')).toBeEnabled();
    rerender(
      <RadioGroup disabled aria-disabled={false}>
        {card}
      </RadioGroup>
    );
    expect(screen.getByRole('radiogroup')).not.toHaveAttribute('aria-disabled');
    rerender(<RadioGroup disabled>{card}</RadioGroup>);
    expect(screen.getByRole('radiogroup')).toHaveAttribute('aria-disabled', 'true');
    rerender(<RadioGroup>{card}</RadioGroup>);
    expect(screen.getByRole('radiogroup')).not.toHaveAttribute('aria-disabled');
  });

  it('does not report a disabled group when inputContainer adds an interactive child', () => {
    render(
      <RadioGroup
        disabled
        inputContainer={(group) =>
          isValidElement<{ children: React.ReactNode }>(group)
            ? cloneElement(
                group,
                {},
                group.props.children,
                <button type="button">Change plan</button>
              )
            : group
        }
      >
        <Radio.Card value="basic">Basic</Radio.Card>
      </RadioGroup>
    );
    const group = screen.getByRole('radiogroup');
    expect(group).toContainElement(screen.getByRole('button', { name: 'Change plan' }));
    expect(group).not.toHaveAttribute('aria-disabled');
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

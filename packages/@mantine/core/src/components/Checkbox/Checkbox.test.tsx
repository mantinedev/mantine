import { createRef, useState } from 'react';
import { render, screen, tests, userEvent } from '@mantine-tests/core';
import { DEFAULT_THEME } from '../../core';
import { Checkbox, CheckboxProps, CheckboxStylesNames } from './Checkbox';

const defaultProps: CheckboxProps = {
  defaultChecked: true,
  label: 'test-label',
  description: 'test-description',
  error: 'test-error',
};

describe('@mantine/core/Checkbox', () => {
  tests.itSupportsSystemProps<CheckboxProps, CheckboxStylesNames>({
    component: Checkbox,
    props: defaultProps,
    varsResolver: true,
    displayName: '@mantine/core/Checkbox',
    stylesApiSelectors: [
      'root',
      'body',
      'description',
      'error',
      'icon',
      'inner',
      'input',
      'label',
      'labelWrapper',
    ],
  });

  it('sets data-checked attribute on the root element if checked prop is true', () => {
    const { container, rerender } = render(<Checkbox checked onChange={() => {}} />);
    expect(container.querySelector('.mantine-Checkbox-root')).toHaveAttribute('data-checked');

    rerender(<Checkbox checked={false} onChange={() => {}} />);
    expect(container.querySelector('.mantine-Checkbox-root')).not.toHaveAttribute('data-checked');
  });

  it('sets data-checked attribute on the root element for uncontrolled checkbox', async () => {
    const { container } = render(<Checkbox label="test" defaultChecked />);
    const root = container.querySelector('.mantine-Checkbox-root');
    expect(root).toHaveAttribute('data-checked');
    await userEvent.click(screen.getByRole('checkbox'));
    expect(root).not.toHaveAttribute('data-checked');
    await userEvent.click(screen.getByRole('checkbox'));
    expect(root).toHaveAttribute('data-checked');
  });

  it('sets aria-invalid on the input when error is set', () => {
    const { rerender } = render(<Checkbox label="test" error="Required" />);
    expect(screen.getByRole('checkbox')).toHaveAttribute('aria-invalid', 'true');
    rerender(<Checkbox label="test" />);
    expect(screen.getByRole('checkbox')).not.toHaveAttribute('aria-invalid');
  });

  it('sets data-checked attribute on the root element if checkbox is checked within Checkbox.Group', () => {
    const { container, rerender } = render(
      <Checkbox.Group value={[]}>
        <Checkbox value="test-value" />
      </Checkbox.Group>
    );

    expect(container.querySelector('.mantine-Checkbox-root')).not.toHaveAttribute('data-checked');

    rerender(
      <Checkbox.Group value={['test-value']}>
        <Checkbox value="test-value" />
      </Checkbox.Group>
    );

    expect(container.querySelector('.mantine-Checkbox-root')).toHaveAttribute('data-checked');
  });

  it('sets checked attribute on input if checkbox is checked within Checkbox.Group', () => {
    const { rerender } = render(
      <Checkbox.Group value={[]}>
        <Checkbox value="test-value" />
      </Checkbox.Group>
    );

    expect(screen.getByRole('checkbox')).not.toBeChecked();

    rerender(
      <Checkbox.Group value={['test-value']}>
        <Checkbox value="test-value" />
      </Checkbox.Group>
    );

    expect(screen.getByRole('checkbox')).toBeChecked();
  });

  it('sets data-indeterminate and indeterminate property based on indeterminate prop', () => {
    const ref = createRef<HTMLInputElement>();

    const { rerender } = render(<Checkbox indeterminate ref={ref} />);
    expect(screen.getByRole('checkbox')).toHaveAttribute('data-indeterminate');
    expect(screen.getByRole('checkbox')).toBePartiallyChecked();
    expect(ref.current).toBePartiallyChecked();

    rerender(<Checkbox indeterminate />);
    expect(screen.getByRole('checkbox')).toHaveAttribute('data-indeterminate');
    expect(screen.getByRole('checkbox')).toBePartiallyChecked();

    rerender(<Checkbox indeterminate={false} />);
    expect(screen.getByRole('checkbox')).not.toHaveAttribute('data-indeterminate');
    expect(screen.getByRole('checkbox')).not.toBePartiallyChecked();
  });

  it('sets data-error attribute based on error prop', () => {
    const { rerender } = render(<Checkbox error="test-error" />);
    expect(screen.getByRole('checkbox')).toHaveAttribute('data-error');

    rerender(<Checkbox error={false} />);
    expect(screen.getByRole('checkbox')).not.toHaveAttribute('data-error');
  });

  it('sets data-label-position attribute on inner element based on labelPosition prop', () => {
    const { container, rerender } = render(<Checkbox labelPosition="left" />);
    expect(container.querySelector('.mantine-Checkbox-inner')).toHaveAttribute(
      'data-label-position',
      'left'
    );

    rerender(<Checkbox labelPosition="right" />);
    expect(container.querySelector('.mantine-Checkbox-inner')).toHaveAttribute(
      'data-label-position',
      'right'
    );
  });

  it('does not override outline variant icon color with auto contrast color', () => {
    const { container } = render(<Checkbox variant="outline" checked onChange={() => {}} />);
    const root = container.querySelector('.mantine-Checkbox-root') as HTMLElement;
    expect(root.style.getPropertyValue('--checkbox-icon-color')).toBe('');
  });

  it('has aria-describedby attribute with id of description element', () => {
    render(<Checkbox description="test-description" />);
    expect(screen.getByRole('checkbox')).toHaveAttribute(
      'aria-describedby',
      screen.getByText('test-description').id
    );
  });

  it('has aria-describedby attribute with id of error element', () => {
    render(<Checkbox error="test-error" />);
    expect(screen.getByRole('checkbox')).toHaveAttribute(
      'aria-describedby',
      screen.getByText('test-error').id
    );
  });

  it('has aria-describedby attribute with description and error ids', () => {
    render(<Checkbox description="test-description" error="test-error" />);
    const description = screen.getByText('test-description');
    const error = screen.getByText('test-error');
    expect(screen.getByRole('checkbox')).toHaveAttribute(
      'aria-describedby',
      `${description.id} ${error.id}`
    );
  });

  it('merges user-supplied aria-describedby with description and error ids', () => {
    render(
      <Checkbox description="test-description" error="test-error" aria-describedby="extra-id" />
    );
    const description = screen.getByText('test-description');
    const error = screen.getByText('test-error');
    expect(screen.getByRole('checkbox')).toHaveAttribute(
      'aria-describedby',
      `${description.id} ${error.id} extra-id`
    );
  });

  it('preserves user-supplied aria-describedby when description and error are not set', () => {
    render(<Checkbox aria-describedby="extra-id" />);
    expect(screen.getByRole('checkbox')).toHaveAttribute('aria-describedby', 'extra-id');
  });

  it('links the rendered feedback and distinct input descriptions in order', () => {
    const { rerender } = render(
      <>
        <Checkbox
          label="Annual billing"
          description="Renews in March"
          error="Confirm your address"
          aria-describedby="renewal terms"
          attributes={{
            description: { id: 'renewal' },
            error: { id: 'address' },
            input: { 'aria-describedby': 'terms policy' },
          }}
        />
        <p id="terms">Pay for twelve months</p>
        <p id="policy">No refunds</p>
      </>
    );
    const input = screen.getByRole('checkbox', { name: 'Annual billing' });
    expect(input).toHaveAttribute('aria-describedby', 'renewal address terms policy');
    expect(input).toHaveAccessibleDescription(
      'Renews in March Confirm your address Pay for twelve months No refunds'
    );

    rerender(
      <>
        <Checkbox
          label="Annual billing"
          error
          attributes={{ input: { 'aria-describedby': 'terms' } }}
        />
        <p id="terms">Pay for twelve months</p>
      </>
    );
    expect(input).toHaveAccessibleDescription('Pay for twelve months');
  });

  it('uses the inline wrapper id for generated feedback references', () => {
    render(<Checkbox description="Details" error="Required" wrapperProps={{ id: 'billing' }} />);
    expect(screen.getByRole('checkbox')).toHaveAccessibleDescription('Details Required');
  });

  it.each([undefined, ''])('keeps generated feedback references when optional ids are %p', (id) => {
    render(
      <Checkbox
        id="billing"
        description="Details"
        error="Required"
        wrapperProps={{ id }}
        attributes={{ description: { id }, error: { id } }}
      />
    );
    const input = screen.getByRole('checkbox');
    expect(input).toHaveAccessibleDescription('Details Required');
    expect(input).toHaveAttribute('aria-describedby', 'billing-description billing-error');
  });

  it('does not set aria-describedby when there is no description, error or user value', () => {
    render(<Checkbox />);
    expect(screen.getByRole('checkbox')).not.toHaveAttribute('aria-describedby');
  });

  it('does not link aria-describedby to error when error is a boolean', () => {
    render(<Checkbox error />);
    expect(screen.getByRole('checkbox')).not.toHaveAttribute('aria-describedby');
  });

  it('sets disabled attribute on input based on disabled prop', () => {
    const { rerender } = render(<Checkbox disabled />);
    expect(screen.getByRole('checkbox')).toBeDisabled();

    rerender(<Checkbox disabled={false} />);
    expect(screen.getByRole('checkbox')).not.toBeDisabled();
  });

  it('supports rootRef', () => {
    const ref = createRef<HTMLDivElement>();
    render(<Checkbox {...defaultProps} rootRef={ref} />);
    expect(ref.current).toBeInstanceOf(HTMLDivElement);
  });

  it('does not toggle controlled checkbox on click when readOnly is set', async () => {
    const spy = jest.fn();
    render(<Checkbox checked={false} readOnly onChange={spy} aria-label="readonly" />);
    const input = screen.getByLabelText('readonly') as HTMLInputElement;
    expect(input).toHaveAttribute('readonly');

    await userEvent.click(input);
    expect(input.checked).toBe(false);
    expect(spy).not.toHaveBeenCalled();
  });

  it('does not toggle uncontrolled checkbox on click when readOnly is set', async () => {
    render(<Checkbox defaultChecked readOnly aria-label="readonly" />);
    const input = screen.getByLabelText('readonly') as HTMLInputElement;

    await userEvent.click(input);
    expect(input.checked).toBe(true);
  });

  it.each([true, false])(
    'retains a read-only mixed state with checked=%s after Space',
    async (checked) => {
      const onChange = jest.fn();
      const onClick = jest.fn();
      const { rerender } = render(
        <Checkbox indeterminate checked={checked} readOnly onChange={onChange} onClick={onClick} />
      );
      const input = screen.getByRole('checkbox');
      await userEvent.tab();
      await userEvent.keyboard(' ');
      expect(input).toHaveFocus();
      expect(input).toBePartiallyChecked();
      expect(input).toHaveProperty('checked', checked);
      expect(onClick).toHaveBeenCalledTimes(1);
      expect(onChange).not.toHaveBeenCalled();

      rerender(<Checkbox checked={!checked} readOnly />);
      expect(input).not.toBePartiallyChecked();
      expect(input).toHaveProperty('checked', !checked);
    }
  );

  it('retains a mixed state after activating a label in a read-only group', async () => {
    const onChange = jest.fn();
    const onGroupChange = jest.fn();
    render(
      <Checkbox.Group defaultValue={['backup']} readOnly onChange={onGroupChange}>
        <Checkbox indeterminate value="backup" label="Folder backup" onChange={onChange} />
      </Checkbox.Group>
    );
    await userEvent.click(screen.getByText('Folder backup'));
    expect(screen.getByRole('checkbox')).toBePartiallyChecked();
    expect(screen.getByRole('checkbox')).toBeChecked();
    expect(onChange).not.toHaveBeenCalled();
    expect(onGroupChange).not.toHaveBeenCalled();
  });

  it('keeps controlled readOnly checkbox in sync with external value changes after a click', async () => {
    function Controlled() {
      const [checked, setChecked] = useState(false);
      return (
        <>
          <Checkbox checked={checked} readOnly aria-label="readonly" />
          <button type="button" onClick={() => setChecked((c) => !c)}>
            toggle
          </button>
        </>
      );
    }

    render(<Controlled />);
    const input = screen.getByLabelText('readonly') as HTMLInputElement;

    await userEvent.click(input);
    expect(input.checked).toBe(false);

    await userEvent.click(screen.getByText('toggle'));
    expect(input.checked).toBe(true);

    await userEvent.click(input);
    expect(input.checked).toBe(true);

    await userEvent.click(screen.getByText('toggle'));
    expect(input.checked).toBe(false);
  });

  it('does not change Checkbox.Group value when a readOnly checkbox is clicked', async () => {
    const spy = jest.fn();
    render(
      <Checkbox.Group value={[]} onChange={spy}>
        <Checkbox value="test-value" readOnly aria-label="readonly" />
      </Checkbox.Group>
    );

    await userEvent.click(screen.getByLabelText('readonly'));
    expect(spy).not.toHaveBeenCalled();
    expect(screen.getByLabelText('readonly')).not.toBeChecked();
  });

  it('resolves light variant colors for theme colors', () => {
    const { container } = render(<Checkbox variant="light" color="blue" />);
    const root = container.querySelector('.mantine-Checkbox-root') as HTMLElement;
    expect(root).toHaveAttribute('data-variant', 'light');
    expect(root.style.getPropertyValue('--checkbox-bg')).toBe('var(--mantine-color-blue-light)');
    expect(root.style.getPropertyValue('--checkbox-color')).toBe(
      'var(--mantine-color-blue-light-color)'
    );
    expect(root.style.getPropertyValue('--checkbox-icon-color')).toBe(
      'var(--mantine-color-blue-light-color)'
    );
  });

  it('resolves light variant colors for css colors', () => {
    const { container } = render(<Checkbox variant="light" color="#e64980" />);
    const root = container.querySelector('.mantine-Checkbox-root') as HTMLElement;
    const background = root.style.getPropertyValue('--checkbox-bg');
    expect(background).toContain('rgba(');
    expect(background).not.toBe(root.style.getPropertyValue('--checkbox-icon-color'));
    expect(root.style.getPropertyValue('--checkbox-icon-color')).toBe('#e64980');
  });

  it('resolves light variant colors for theme colors with shade', () => {
    const { container } = render(<Checkbox variant="light" color="grape.7" />);
    const root = container.querySelector('.mantine-Checkbox-root') as HTMLElement;
    const background = root.style.getPropertyValue('--checkbox-bg');
    expect(background).toBe(DEFAULT_THEME.colors.grape[7]);
    expect(root.style.getPropertyValue('--checkbox-icon-color')).toBe(
      'var(--mantine-color-grape-light-color)'
    );
  });

  it('prefers iconColor over light variant icon color', () => {
    const { container } = render(<Checkbox variant="light" color="#e64980" iconColor="red" />);
    const root = container.querySelector('.mantine-Checkbox-root') as HTMLElement;
    expect(root.style.getPropertyValue('--checkbox-icon-color')).toBe(
      'var(--mantine-color-red-filled)'
    );
  });

  it('uses size from Checkbox.Group for css variables', () => {
    const { container } = render(
      <Checkbox.Group size="md">
        <Checkbox value="test" label="test" />
      </Checkbox.Group>
    );

    expect(container.querySelector('.mantine-Checkbox-root')).toHaveStyle({
      '--checkbox-size': 'var(--checkbox-size-md)',
    });
  });

  it('passes size from Checkbox.Group to classNames callbacks', () => {
    const { container } = render(
      <Checkbox.Group size="xl">
        <Checkbox value="test" label="test" classNames={(_, p) => ({ root: `size-${p.size}` })} />
      </Checkbox.Group>
    );

    const root = container.querySelector('.mantine-Checkbox-root')!;
    expect(root).toHaveClass('size-xl');
    expect(root.className).not.toContain('size-undefined');
  });
});

import { use } from 'react';
import userEvent from '@testing-library/user-event';
import {
  inputDefaultProps,
  inputStylesApiSelectors,
  render,
  screen,
  tests,
} from '@mantine-tests/core';
import { __InputStylesNames, InputWrapperContext } from '../Input';
import { PasswordInput, PasswordInputProps } from './PasswordInput';

const defaultProps: PasswordInputProps = {
  ...inputDefaultProps,
};

describe('@mantine/core/PasswordInput', () => {
  tests.axe([
    <PasswordInput
      aria-label="test-label"
      visibilityToggleButtonProps={{ 'aria-label': 'test' }}
      key="1"
    />,
    <PasswordInput
      label="test-label"
      visibilityToggleButtonProps={{ 'aria-label': 'test' }}
      key="2"
    />,
    <PasswordInput
      label="test-label"
      visibilityToggleButtonProps={{ 'aria-label': 'test' }}
      error
      key="3"
    />,
    <PasswordInput
      label="test-label"
      visibilityToggleButtonProps={{ 'aria-label': 'test' }}
      error="test-error"
      id="test"
      key="4"
    />,
    <PasswordInput
      label="test-label"
      visibilityToggleButtonProps={{ 'aria-label': 'test' }}
      description="test-description"
      key="5"
    />,
  ]);

  tests.itSupportsSystemProps<PasswordInputProps, __InputStylesNames>({
    component: PasswordInput,
    props: defaultProps,
    varsResolver: true,
    displayName: '@mantine/core/PasswordInput',
    stylesApiSelectors: [...inputStylesApiSelectors],
    providerStylesApi: false,
  });

  tests.itSupportsInputProps<PasswordInputProps>({
    component: PasswordInput,
    props: defaultProps,
    selector: 'input',
  });

  tests.itSupportsSharedInputDefaults<PasswordInputProps>({
    component: PasswordInput,
    props: defaultProps,
    componentName: 'PasswordInput',
  });

  it('sets aria-pressed="false" on visibility toggle button when password is hidden', () => {
    render(<PasswordInput label="Password" />);
    const toggleButton = screen.getByRole('button', { name: 'Toggle password visibility' });
    expect(toggleButton).toHaveAttribute('aria-pressed', 'false');
  });

  it('sets aria-pressed="true" on visibility toggle button when password is visible', () => {
    render(<PasswordInput label="Password" defaultVisible />);
    const toggleButton = screen.getByRole('button', { name: 'Toggle password visibility' });
    expect(toggleButton).toHaveAttribute('aria-pressed', 'true');
  });

  it('toggles aria-pressed attribute when visibility toggle button is clicked', async () => {
    const user = userEvent.setup();
    render(<PasswordInput label="Password" />);
    const toggleButton = screen.getByRole('button', { name: 'Toggle password visibility' });

    expect(toggleButton).toHaveAttribute('aria-pressed', 'false');

    await user.click(toggleButton);
    expect(toggleButton).toHaveAttribute('aria-pressed', 'true');

    await user.click(toggleButton);
    expect(toggleButton).toHaveAttribute('aria-pressed', 'false');
  });

  it('allows aria-pressed to be overridden via visibilityToggleButtonProps', () => {
    render(
      <PasswordInput
        label="Password"
        visibilityToggleButtonProps={{
          'aria-label': 'Toggle password visibility',
          'aria-pressed': 'mixed' as any,
        }}
      />
    );
    const toggleButton = screen.getByRole('button', { name: 'Toggle password visibility' });
    expect(toggleButton).toHaveAttribute('aria-pressed', 'mixed');
  });

  it('toggles input type from password to text when visibility is toggled', async () => {
    const user = userEvent.setup();
    render(<PasswordInput label="Password" />);
    const input = screen.getByLabelText('Password') as HTMLInputElement;
    const toggleButton = screen.getByRole('button', { name: 'Toggle password visibility' });

    expect(input.type).toBe('password');

    await user.click(toggleButton);
    expect(input.type).toBe('text');

    await user.click(toggleButton);
    expect(input.type).toBe('password');
  });

  it('supports controlled visible prop', async () => {
    const { rerender } = render(<PasswordInput label="Password" visible={false} />);

    expect(screen.getByLabelText('Password')).toHaveAttribute('type', 'password');
    expect(screen.getByRole('button', { name: 'Toggle password visibility' })).toHaveAttribute(
      'aria-pressed',
      'false'
    );

    rerender(<PasswordInput label="Password" visible />);
    expect(screen.getByLabelText('Password')).toHaveAttribute('type', 'text');
    expect(screen.getByRole('button', { name: 'Toggle password visibility' })).toHaveAttribute(
      'aria-pressed',
      'true'
    );
  });

  it('supports defaultVisible prop for uncontrolled mode', () => {
    render(<PasswordInput label="Password" defaultVisible />);
    const input = screen.getByLabelText('Password') as HTMLInputElement;
    expect(input.type).toBe('text');
  });

  it('passes visibilityToggleButtonProps to toggle button', () => {
    render(
      <PasswordInput
        label="Password"
        visibilityToggleButtonProps={{
          'aria-label': 'Custom toggle label',
          'data-testid': 'custom-toggle-button',
          className: 'custom-class',
        }}
      />
    );
    const toggleButton = screen.getByTestId('custom-toggle-button');
    expect(toggleButton).toHaveAttribute('aria-label', 'Custom toggle label');
    expect(toggleButton).toHaveClass('custom-class');
  });

  it('hides visibility toggle when rightSection prop is provided', () => {
    render(
      <PasswordInput
        label="Password"
        rightSection={<span data-testid="custom-right-section">Custom</span>}
        visibilityToggleButtonProps={{
          'aria-label': 'Toggle password visibility',
          'data-testid': 'toggle-visibility-button',
        }}
      />
    );

    expect(screen.getByTestId('custom-right-section')).toBeInTheDocument();
    expect(screen.queryByTestId('toggle-visibility-button')).not.toBeInTheDocument();
  });

  it('disables visibility toggle button when disabled prop is set', () => {
    render(<PasswordInput label="Password" disabled />);
    const toggleButton = screen.getByRole('button', { name: 'Toggle password visibility' });
    expect(toggleButton).toBeDisabled();
  });

  it('excludes visibility toggle button from tab order by default', () => {
    render(<PasswordInput label="Password" />);
    const toggleButton = screen.getByRole('button', { name: 'Toggle password visibility' });
    expect(toggleButton).toHaveAttribute('tabindex', '-1');
  });

  it('includes visibility toggle button in tab order with visibilityToggleFocusable prop', () => {
    render(<PasswordInput label="Password" visibilityToggleFocusable />);
    const toggleButton = screen.getByRole('button', { name: 'Toggle password visibility' });
    expect(toggleButton).toHaveAttribute('tabindex', '0');
  });

  it('allows tabIndex to be overridden via visibilityToggleButtonProps', () => {
    render(
      <PasswordInput
        label="Password"
        visibilityToggleFocusable
        visibilityToggleButtonProps={{ tabIndex: -1 }}
      />
    );
    const toggleButton = screen.getByRole('button', { name: 'Toggle password visibility' });
    expect(toggleButton).toHaveAttribute('tabindex', '-1');
  });

  it('toggles visibility when Space is pressed on focused visibility toggle button', async () => {
    const user = userEvent.setup();
    render(<PasswordInput label="Password" visibilityToggleFocusable />);
    const input = screen.getByLabelText('Password') as HTMLInputElement;
    screen.getByRole('button', { name: 'Toggle password visibility' }).focus();

    await user.keyboard(' ');
    expect(input.type).toBe('text');

    await user.keyboard(' ');
    expect(input.type).toBe('password');
  });

  it('toggles visibility when Enter is pressed on focused visibility toggle button', async () => {
    const user = userEvent.setup();
    render(<PasswordInput label="Password" visibilityToggleFocusable />);
    const input = screen.getByLabelText('Password') as HTMLInputElement;
    screen.getByRole('button', { name: 'Toggle password visibility' }).focus();

    await user.keyboard('{Enter}');
    expect(input.type).toBe('text');

    await user.keyboard('{Enter}');
    expect(input.type).toBe('password');
  });

  it('forwards dir to the input wrapper when it overrides parent direction (#8905)', () => {
    const { container } = render(
      <div dir="rtl">
        <PasswordInput dir="ltr" aria-label="password" rightSection="X" />
      </div>
    );

    const input = container.querySelector('input')!;
    const wrapper = container.querySelector('.mantine-Input-wrapper')!;
    expect(wrapper).toHaveAttribute('dir', 'ltr');
    expect(input).toHaveAttribute('dir', 'ltr');
  });

  it('sets aria-describedby from description and error', () => {
    render(<PasswordInput label="Password" description="Description" error="Error" />);
    const input = screen.getByLabelText('Password');
    const describedBy = input.getAttribute('aria-describedby')!.split(/\s+/);
    expect(describedBy).toHaveLength(2);
    expect(describedBy.map((id) => document.getElementById(id)?.textContent)).toEqual([
      'Error',
      'Description',
    ]);
  });

  it('keeps external help when there is no wrapper message', () => {
    render(
      <>
        <span id="policy">Use at least twelve characters</span>
        <PasswordInput label="Password" aria-describedby="policy" warning />
      </>
    );
    expect(screen.getByLabelText('Password')).toHaveAccessibleDescription(
      'Use at least twelve characters'
    );
  });

  it('combines wrapper and external descriptions once as validation changes', () => {
    const field = (error?: string) => (
      <>
        <span id="policy">Use a unique phrase</span>
        <PasswordInput
          id="password"
          label="Password"
          description="Spaces are allowed"
          warning="Avoid repeated words"
          error={error}
          aria-describedby="policy password-description"
        />
      </>
    );
    const { rerender } = render(field('Too short'));
    const input = screen.getByLabelText('Password');
    expect(input).toHaveAccessibleDescription('Too short Spaces are allowed Use a unique phrase');

    rerender(field());
    expect(input).toHaveAccessibleDescription(
      'Avoid repeated words Spaces are allowed Use a unique phrase'
    );
    expect(input).toHaveAttribute(
      'aria-describedby',
      'password-warning password-description policy'
    );
  });

  it('takes aria-describedby from InputWrapperContext', () => {
    function DescribedBy({ children }: { children: React.ReactNode }) {
      const ctx = use(InputWrapperContext);
      return (
        <InputWrapperContext value={{ ...ctx, describedBy: 'field-help' }}>
          {children}
        </InputWrapperContext>
      );
    }

    render(
      <PasswordInput
        label="Password"
        description="Description"
        inputContainer={(children) => <DescribedBy>{children}</DescribedBy>}
      />
    );

    expect(screen.getByLabelText('Password')).toHaveAttribute('aria-describedby', 'field-help');
  });

  it('sets aria-invalid on the input when error is set', () => {
    const { rerender } = render(<PasswordInput label="Password" error="Error" />);
    expect(screen.getByLabelText('Password')).toHaveAttribute('aria-invalid', 'true');

    rerender(<PasswordInput label="Password" />);
    expect(screen.getByLabelText('Password')).not.toHaveAttribute('aria-invalid');
  });

  it('renders loader and does not pass loading props to the input', () => {
    const { container, rerender } = render(
      <PasswordInput label="Password" loading loadingPosition="left" inputSize="5" />
    );
    const input = screen.getByLabelText('Password');

    expect(
      container.querySelector(
        '.mantine-PasswordInput-section[data-position="left"] .mantine-Loader-root'
      )
    ).toBeInTheDocument();
    expect(input).toHaveAttribute('aria-busy', 'true');
    expect(input).toHaveAttribute('size', '5');
    expect(input).not.toHaveAttribute('loading');
    expect(input).not.toHaveAttribute('loadingposition');
    expect(input).not.toHaveAttribute('inputsize');

    rerender(<PasswordInput label="Password" />);
    expect(container.querySelector('.mantine-Loader-root')).not.toBeInTheDocument();
    expect(screen.getByLabelText('Password')).not.toHaveAttribute('aria-busy');
  });

  it('displays loader with loaderProps when loading prop is set', () => {
    const { container } = render(
      <PasswordInput loading loaderProps={{ className: 'test-loader' }} />
    );
    expect(container.querySelector('.test-loader')).toBeInTheDocument();
    expect(container.querySelector('input')).not.toHaveAttribute('loading');
  });
});

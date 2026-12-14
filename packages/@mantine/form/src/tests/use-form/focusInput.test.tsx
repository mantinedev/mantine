import { Radio, TextInput } from '@mantine/core';
import { render, screen } from '@mantine-tests/core';
import { UseFormReturnType } from '../../types';
import { useForm } from '../../use-form';

interface Values {
  name: string;
  preference: string;
  custom: string;
  unavailable: string;
}

function TestForm({ onForm }: { onForm: (form: UseFormReturnType<Values>) => void }) {
  const form = useForm<Values>({
    name: 'focus-form',
    initialValues: { name: '', preference: '', custom: '', unavailable: '' },
  });
  onForm(form);

  return (
    <>
      <TextInput label="Name" {...form.getInputProps('name')} />
      <Radio.Group label="Preference" {...form.getInputProps('preference')}>
        <input type="hidden" aria-label="Hidden input" />
        <Radio value="disabled" label="Disabled" disabled />
        <Radio value="first" label="First" />
        <Radio value="second" label="Second" />
      </Radio.Group>
      <div data-path="focus-form-custom">
        <div style={{ display: 'none' }}>
          <button type="button" data-form-focus>
            Hidden button
          </button>
        </div>
        <input aria-label="Fallback input" />
        <button type="button" data-form-focus>
          Preferred button
        </button>
      </div>
      <div data-path="focus-form-unavailable">
        <input type="hidden" />
        <button type="button" disabled>
          Disabled button
        </button>
      </div>
    </>
  );
}

function setup() {
  let form!: UseFormReturnType<Values>;
  render(<TestForm onForm={(value) => (form = value)} />);
  return () => form;
}

it('focuses a native input without changing getInputNode', () => {
  const form = setup();
  const input = screen.getByRole('textbox', { name: 'Name' });

  expect(form().getInputNode('name')).toBe(input);
  form().focusInput('name');
  expect(input).toHaveFocus();
});

it('focuses the first enabled radio in a group instead of its wrapper or hidden input', () => {
  const form = setup();
  const wrapper = form().getInputNode('preference');

  expect(wrapper).not.toBe(screen.getByRole('radio', { name: 'First' }));
  expect(wrapper).toContainElement(screen.getByRole('radio', { name: 'First' }));
  form().focusInput('preference');
  expect(screen.getByRole('radio', { name: 'First' })).toHaveFocus();
});

it('prefers an explicit custom focus target', () => {
  const form = setup();

  form().focusInput('custom');
  expect(screen.getByRole('button', { name: 'Preferred button' })).toHaveFocus();
});

it('does not focus a hidden or disabled control or a missing path', () => {
  const form = setup();
  const input = screen.getByRole('textbox', { name: 'Name' });
  input.focus();

  form().focusInput('unavailable');
  form().focusInput('missing');
  expect(input).toHaveFocus();
});

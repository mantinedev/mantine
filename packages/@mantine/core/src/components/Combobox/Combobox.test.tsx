import { render, screen, tests, userEvent } from '@mantine-tests/core';
import { TextInput } from '../TextInput';
import { Combobox } from './Combobox';
import { useCombobox } from './use-combobox/use-combobox';

function AxeTest() {
  const store = useCombobox({
    defaultOpened: true,
  });

  return (
    <div style={{ padding: 40 }}>
      <Combobox store={store} withinPortal={false}>
        <Combobox.Target>
          <TextInput
            label="Test input"
            onFocus={() => store.openDropdown()}
            onBlur={() => store.closeDropdown()}
          />
        </Combobox.Target>
        <Combobox.Dropdown>
          <Combobox.Options aria-label="test">
            <Combobox.Option value="react">React</Combobox.Option>
            <Combobox.Option value="vue">Vue</Combobox.Option>
          </Combobox.Options>
        </Combobox.Dropdown>
      </Combobox>
    </div>
  );
}

function KeepMountedCombobox() {
  const store = useCombobox();

  return (
    <Combobox store={store} withinPortal={false} keepMounted>
      <Combobox.Target>
        <TextInput label="Pick" onClick={() => store.openDropdown()} />
      </Combobox.Target>
      <Combobox.Dropdown>
        <Combobox.Options>
          <Combobox.Option value="one">One</Combobox.Option>
          <Combobox.Option value="two">Two</Combobox.Option>
        </Combobox.Options>
      </Combobox.Dropdown>
    </Combobox>
  );
}

function KeepMountedComboboxWithResetOnClose() {
  const store = useCombobox({
    onDropdownClose: () => store.resetSelectedOption(),
  });

  return (
    <Combobox store={store} withinPortal={false} keepMounted>
      <Combobox.Target>
        <TextInput label="Pick" onClick={() => store.openDropdown()} />
      </Combobox.Target>
      <Combobox.Dropdown>
        <Combobox.Options>
          <Combobox.Option value="one">One</Combobox.Option>
          <Combobox.Option value="two">Two</Combobox.Option>
        </Combobox.Options>
      </Combobox.Dropdown>
    </Combobox>
  );
}

describe('@mantine/core/Combobox', () => {
  tests.axe([<AxeTest key="1" />]);

  it('keeps aria-activedescendant when reopening with a preserved selection', async () => {
    render(<KeepMountedCombobox />);
    const input = screen.getByRole('textbox', { name: 'Pick' });

    await userEvent.click(input);
    expect(screen.getByRole('listbox')).toBeVisible();

    await userEvent.keyboard('{ArrowDown}{ArrowDown}');
    const secondOption = screen.getByRole('option', { name: 'Two' });
    expect(secondOption).toHaveAttribute('data-combobox-selected');
    expect(input).toHaveAttribute('aria-activedescendant', secondOption.id);

    await userEvent.keyboard('{Escape}');
    expect(input).not.toHaveAttribute('aria-activedescendant');

    await userEvent.click(input);
    expect(screen.getByRole('listbox')).toBeVisible();
    expect(secondOption).toHaveAttribute('data-combobox-selected');
    expect(input).toHaveAttribute('aria-activedescendant', secondOption.id);
  });

  it('clears aria-activedescendant when reopening after resetSelectedOption', async () => {
    render(<KeepMountedComboboxWithResetOnClose />);
    const input = screen.getByRole('textbox', { name: 'Pick' });

    await userEvent.click(input);
    expect(screen.getByRole('listbox')).toBeVisible();

    await userEvent.keyboard('{ArrowDown}{ArrowDown}');
    expect(screen.getByRole('option', { name: 'Two' })).toHaveAttribute('data-combobox-selected');
    expect(input).toHaveAttribute('aria-activedescendant');

    await userEvent.keyboard('{Escape}');
    expect(input).not.toHaveAttribute('aria-activedescendant');

    await userEvent.click(input);
    expect(screen.getByRole('listbox')).toBeVisible();
    expect(input).not.toHaveAttribute('aria-activedescendant');
    expect(screen.queryByRole('option', { selected: true })).toBeNull();
  });
});

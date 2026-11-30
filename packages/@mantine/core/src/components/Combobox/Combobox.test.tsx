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

describe('@mantine/core/Combobox', () => {
  tests.axe([<AxeTest key="1" />]);

  it('clears aria-activedescendant when reopening after resetSelectedOption()', async () => {
    function Demo() {
      const store = useCombobox({
        onDropdownClose: () => store.resetSelectedOption(),
      });

      return (
        <Combobox store={store} withinPortal={false}>
          <Combobox.Target>
            <TextInput label="Test input" onClick={() => store.openDropdown()} />
          </Combobox.Target>
          <Combobox.Dropdown>
            <Combobox.Options aria-label="test">
              <Combobox.Option value="react">React</Combobox.Option>
              <Combobox.Option value="vue">Vue</Combobox.Option>
            </Combobox.Options>
          </Combobox.Dropdown>
        </Combobox>
      );
    }

    render(<Demo />);
    const input = screen.getByRole('textbox');

    await userEvent.click(input);
    expect(input).toHaveAttribute('aria-controls');
    expect(input).not.toHaveAttribute('aria-activedescendant');

    await userEvent.keyboard('{ArrowDown}');
    expect(input).toHaveAttribute('aria-activedescendant');

    await userEvent.keyboard('{Escape}');
    expect(input).not.toHaveAttribute('aria-controls');

    await userEvent.click(input);
    expect(input).toHaveAttribute('aria-controls');
    expect(input).not.toHaveAttribute('aria-activedescendant');

    await userEvent.keyboard('{Escape}');
    await userEvent.keyboard('{ArrowDown}');
    expect(input).toHaveAttribute('aria-controls');
    expect(input).toHaveAttribute('aria-activedescendant');
  });

  it('preserves aria-activedescendant when reopening a keepMounted Combobox without resetting selection', async () => {
    function Demo() {
      const store = useCombobox();

      return (
        <Combobox store={store} withinPortal={false} keepMounted>
          <Combobox.Target>
            <TextInput label="Test input" onClick={() => store.openDropdown()} />
          </Combobox.Target>
          <Combobox.Dropdown>
            <Combobox.Options aria-label="test">
              <Combobox.Option value="react">React</Combobox.Option>
              <Combobox.Option value="vue">Vue</Combobox.Option>
            </Combobox.Options>
          </Combobox.Dropdown>
        </Combobox>
      );
    }

    render(<Demo />);
    const input = screen.getByRole('textbox');

    await userEvent.click(input);
    const secondOption = screen.getByRole('option', { name: 'Vue' });
    await userEvent.keyboard('{ArrowDown}{ArrowDown}');
    expect(input).toHaveAttribute('aria-activedescendant', secondOption.id);

    await userEvent.keyboard('{Escape}');
    expect(input).not.toHaveAttribute('aria-controls');
    expect(input).not.toHaveAttribute('aria-activedescendant');

    await userEvent.click(input);
    expect(input).toHaveAttribute('aria-controls');
    expect(input).toHaveAttribute('aria-activedescendant', secondOption.id);
  });

  it('clears aria-activedescendant when resetSelectedOption is called while open', async () => {
    function Demo() {
      const store = useCombobox();

      return (
        <Combobox store={store} withinPortal={false} resetSelectionOnOptionHover>
          <Combobox.Target>
            <TextInput label="Test input" onClick={() => store.openDropdown()} />
          </Combobox.Target>
          <Combobox.Dropdown>
            <Combobox.Options aria-label="test">
              <Combobox.Option value="react">React</Combobox.Option>
              <Combobox.Option value="vue">Vue</Combobox.Option>
            </Combobox.Options>
          </Combobox.Dropdown>
        </Combobox>
      );
    }

    render(<Demo />);
    const input = screen.getByRole('textbox');

    await userEvent.click(input);
    const secondOption = screen.getByRole('option', { name: 'Vue' });
    await userEvent.keyboard('{ArrowDown}');
    expect(input).toHaveAttribute('aria-activedescendant');

    await userEvent.hover(secondOption);
    expect(input).not.toHaveAttribute('aria-activedescendant');
  });
});

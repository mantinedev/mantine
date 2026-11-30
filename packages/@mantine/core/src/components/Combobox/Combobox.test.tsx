import { useState } from 'react';
import { waitFor } from '@testing-library/react';
import { render, screen, tests, userEvent } from '@mantine-tests/core';
import { TextInput } from '../TextInput';
import { Combobox } from './Combobox';
import { useCombobox } from './use-combobox/use-combobox';
import { useVirtualizedCombobox } from './use-combobox/use-virtualized-combobox';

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

  it('clears aria-activedescendant when resetSelectedOption is called while open without re-rendering parent', async () => {
    let parentRenderCount = 0;

    function Demo() {
      parentRenderCount += 1;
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
    const rendersAfterOpen = parentRenderCount;
    const secondOption = screen.getByRole('option', { name: 'Vue' });

    await userEvent.keyboard('{ArrowDown}');
    expect(input).toHaveAttribute('aria-activedescendant');
    expect(parentRenderCount).toBe(rendersAfterOpen);

    await userEvent.hover(secondOption);
    expect(input).not.toHaveAttribute('aria-activedescendant');
    expect(parentRenderCount).toBe(rendersAfterOpen);
  });

  it('clears aria-activedescendant when selected option is filtered out and updateSelectedOptionIndex is called', async () => {
    const items = ['React', 'Vue'];

    function Demo() {
      const [search, setSearch] = useState('');
      const store = useCombobox();
      const filtered = items.filter((item) => item.toLowerCase().includes(search.toLowerCase()));

      return (
        <Combobox store={store} withinPortal={false}>
          <Combobox.Target>
            <TextInput
              label="Test input"
              value={search}
              onClick={() => store.openDropdown()}
              onChange={(event) => {
                store.updateSelectedOptionIndex();
                setSearch(event.currentTarget.value);
              }}
            />
          </Combobox.Target>
          <Combobox.Dropdown>
            <Combobox.Options aria-label="test">
              {filtered.map((item) => (
                <Combobox.Option value={item} key={item}>
                  {item}
                </Combobox.Option>
              ))}
            </Combobox.Options>
          </Combobox.Dropdown>
        </Combobox>
      );
    }

    render(<Demo />);
    const input = screen.getByRole('textbox');

    await userEvent.click(input);
    await userEvent.keyboard('{ArrowDown}');
    expect(input).toHaveAttribute('aria-activedescendant');

    await userEvent.type(input, 'zzz');
    await waitFor(() => expect(input).not.toHaveAttribute('aria-activedescendant'));
  });

  it('tracks selectedOptionIndex resets and preservation in useVirtualizedCombobox', async () => {
    const data = [
      { value: 'react', label: 'React', id: 'opt-react' },
      { value: 'vue', label: 'Vue', id: 'opt-vue' },
    ];

    function VirtualizedDemo({ resetOnClose }: { resetOnClose: boolean }) {
      const [opened, setOpened] = useState(false);
      const [selectedOptionIndex, setSelectedOptionIndex] = useState(-1);

      const store = useVirtualizedCombobox({
        opened,
        onOpenedChange: setOpened,
        totalOptionsCount: data.length,
        getOptionId: (index) => data[index].id,
        selectedOptionIndex,
        setSelectedOptionIndex,
        onDropdownClose: () => {
          if (resetOnClose) {
            store.resetSelectedOption();
          }
        },
        onSelectedOptionSubmit: () => {},
      });

      return (
        <Combobox store={store} withinPortal={false}>
          <Combobox.Target>
            <TextInput label="Virtualized input" onClick={() => store.openDropdown()} />
          </Combobox.Target>
          <Combobox.Dropdown>
            <Combobox.Options aria-label="test">
              {data.map((item, index) => (
                <Combobox.Option
                  value={item.value}
                  id={item.id}
                  key={item.value}
                  selected={index === selectedOptionIndex}
                >
                  {item.label}
                </Combobox.Option>
              ))}
            </Combobox.Options>
          </Combobox.Dropdown>
        </Combobox>
      );
    }

    const { unmount } = render(<VirtualizedDemo resetOnClose />);
    const input = screen.getByRole('textbox');

    await userEvent.click(input);
    await userEvent.keyboard('{ArrowDown}');
    expect(input).toHaveAttribute('aria-activedescendant', 'opt-react');

    await userEvent.keyboard('{Escape}');
    await userEvent.click(input);
    expect(input).not.toHaveAttribute('aria-activedescendant');

    unmount();

    render(<VirtualizedDemo resetOnClose={false} />);
    const preservedInput = screen.getByRole('textbox');

    await userEvent.click(preservedInput);
    await userEvent.keyboard('{ArrowDown}{ArrowDown}');
    expect(preservedInput).toHaveAttribute('aria-activedescendant', 'opt-vue');

    await userEvent.keyboard('{Escape}');
    await userEvent.click(preservedInput);
    expect(preservedInput).toHaveAttribute('aria-activedescendant', 'opt-vue');
  });
});

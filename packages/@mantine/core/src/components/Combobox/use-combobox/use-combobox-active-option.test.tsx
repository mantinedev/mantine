import { useEffect, useState } from 'react';
import { render, screen, userEvent } from '@mantine-tests/core';
import { TextInput } from '../../TextInput';
import { Combobox, useCombobox } from '../index';

const fruits = ['Apple', 'Banana', 'Cherry'];

function CustomSearchableSelect({ onSubmitForm }: { onSubmitForm: () => void }) {
  const combobox = useCombobox({
    onDropdownClose: () => combobox.resetSelectedOption(),
    onDropdownOpen: () => combobox.updateSelectedOptionIndex('active'),
  });
  const [value, setValue] = useState<string | null>(null);
  const [search, setSearch] = useState('');

  const options = fruits
    .filter((f) => f.toLowerCase().includes(search.toLowerCase().trim()))
    .map((f) => (
      <Combobox.Option value={f} key={f} active={f === value}>
        {f}
      </Combobox.Option>
    ));

  useEffect(() => {
    combobox.selectFirstOption();
  }, [search]);

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSubmitForm();
      }}
    >
      <Combobox
        store={combobox}
        onOptionSubmit={(val) => {
          setValue(val);
          setSearch(val);
          combobox.closeDropdown();
        }}
      >
        <Combobox.Target>
          <TextInput
            label="Fruit"
            value={search}
            onChange={(event) => {
              setSearch(event.currentTarget.value);
              combobox.openDropdown();
            }}
            onClick={() => combobox.openDropdown()}
          />
        </Combobox.Target>
        <Combobox.Dropdown>
          <Combobox.Options>{options}</Combobox.Options>
        </Combobox.Dropdown>
      </Combobox>
      <output data-testid="value">{value ?? ''}</output>
    </form>
  );
}

describe('@mantine/core/Combobox/use-combobox deferred active option lookup', () => {
  it('does not override the option selected right after the dropdown opens', async () => {
    const onSubmitForm = jest.fn();
    render(<CustomSearchableSelect onSubmitForm={onSubmitForm} />);
    const input = screen.getByRole<HTMLInputElement>('textbox');

    await userEvent.click(input);
    await userEvent.keyboard('a{Enter}');
    expect(screen.getByTestId('value')).toHaveTextContent('Apple');

    input.setSelectionRange(0, input.value.length);
    await userEvent.keyboard('b');
    expect(screen.getByRole('option', { name: 'Banana' })).toHaveAttribute(
      'data-combobox-selected',
      'true'
    );
    await userEvent.keyboard('{Enter}');

    expect(onSubmitForm).not.toHaveBeenCalled();
    expect(screen.getByTestId('value')).toHaveTextContent('Banana');
  });
});

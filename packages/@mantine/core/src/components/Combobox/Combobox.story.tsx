import { useState } from 'react';
import { TextInput } from '../TextInput';
import { Combobox } from './Combobox';
import { useCombobox } from './use-combobox/use-combobox';

export default { title: 'Combobox' };

function StoryBase({ children }: { children: React.ReactNode }) {
  const [opened, setOpened] = useState(true);
  const store = useCombobox({ opened, onOpenedChange: setOpened });
  const [value, setValue] = useState('');

  return (
    <div style={{ padding: 40 }}>
      <Combobox
        store={store}
        withinPortal={false}
        onOptionSubmit={(val) => {
          setValue(val);
          store.closeDropdown();
          store.resetSelectedOption();
        }}
      >
        <Combobox.Target>
          <TextInput
            placeholder="Pick a value"
            onFocus={() => store.openDropdown()}
            onBlur={() => store.closeDropdown()}
            value={value}
            onChange={(event) => {
              setValue(event.currentTarget.value);
              store.openDropdown();
            }}
            onClick={() => store.openDropdown()}
          />
        </Combobox.Target>
        <Combobox.Dropdown>
          <Combobox.Header>Header</Combobox.Header>
          <Combobox.Options>{children}</Combobox.Options>
          <Combobox.Footer>Footer</Combobox.Footer>
        </Combobox.Dropdown>
      </Combobox>
    </div>
  );
}

export function Usage() {
  return (
    <StoryBase>
      <Combobox.Option value="react" className="test">
        React
      </Combobox.Option>
      <Combobox.Option value="vue" disabled>
        Vue
      </Combobox.Option>
      <Combobox.Option value="svelte">Svelte</Combobox.Option>
      <Combobox.Option value="angular">Angular</Combobox.Option>
    </StoryBase>
  );
}

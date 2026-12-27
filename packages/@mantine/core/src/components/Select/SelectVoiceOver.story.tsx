import { useEffect, useRef, useState } from 'react';
import { defaultRangeExtractor, useVirtualizer } from '@tanstack/react-virtual';
import { GuestForm, guestProps, VoiceOverStart } from '../../../../../../.storybook/VoiceOverStart';
import { Combobox, ComboboxVirtualizerProps } from '../Combobox';
import { Select } from './Select';

export default { title: 'VoiceOver/Select' };

const libraries = ['React', 'Angular', 'Vue', 'Svelte'];

function Fixture({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ margin: 40, width: 320, display: 'grid', gap: 16 }}>
      <VoiceOverStart />
      {children}
      <input aria-label="After" readOnly />
    </div>
  );
}

export function Basic() {
  return (
    <Fixture>
      <Select label="Library" placeholder="Pick one" data={libraries} name="library" />
    </Fixture>
  );
}

export function Grouped() {
  return (
    <Fixture>
      <Select
        label="City"
        data={[
          {
            group: 'Europe',
            items: [
              { value: 'Paris', label: 'Paris' },
              { value: 'Rome', label: 'Rome', disabled: true },
            ],
          },
          { group: 'Asia', items: ['Tokyo', 'Taipei'] },
        ]}
        renderOption={({ option }) => <strong>{option.label}</strong>}
      />
    </Fixture>
  );
}

export function Clear() {
  return (
    <Fixture>
      <Select
        label="Library"
        name="library"
        data={libraries}
        defaultValue="Angular"
        clearable
        clearButtonProps={{ 'aria-label': 'Clear library' }}
        allowDeselect={false}
      />
    </Fixture>
  );
}

export function Search() {
  return (
    <Fixture>
      <Select
        aria-label="Search library"
        name="library"
        searchable
        data={libraries}
        nothingFoundMessage="No matching libraries"
      />
    </Fixture>
  );
}

export function Filter() {
  const [value, setValue] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  return (
    <Fixture>
      <Select
        label="Filter library"
        name="library"
        searchable
        openOnFocus={false}
        data={libraries}
        value={value}
        onChange={setValue}
        searchValue={search}
        onSearchChange={setSearch}
      />
    </Fixture>
  );
}

export function Automatic() {
  return (
    <Fixture>
      <Select
        label="Library"
        name="library"
        data={libraries}
        searchable
        autoSelectOnBlur
        selectFirstOptionOnDropdownOpen
        selectFirstOptionOnChange
      />
    </Fixture>
  );
}

export function Empty() {
  return (
    <Fixture>
      <Select label="Empty library" data={[]} />
    </Fixture>
  );
}

export function Loading() {
  const [loading, setLoading] = useState(true);
  const [opened, setOpened] = useState(false);
  useEffect(() => {
    if (opened && loading) {
      const timer = window.setTimeout(() => setLoading(false), 3500);
      return () => window.clearTimeout(timer);
    }
    return undefined;
  }, [opened, loading]);
  return (
    <Fixture>
      <Select
        label="Remote library"
        data={loading ? [] : libraries}
        loading={loading}
        nothingFoundMessage="Loading libraries"
        dropdownOpened={opened}
        onDropdownOpen={() => setOpened(true)}
        onDropdownClose={() => setOpened(false)}
      />
    </Fixture>
  );
}

export function Restrictions() {
  return (
    <Fixture>
      <Select label="Disabled library" data={libraries} disabled defaultValue="Svelte" clearable />
      <Select
        label="Fixed library"
        data={libraries}
        readOnly
        defaultValue="Vue"
        searchable
        clearable
      />
    </Fixture>
  );
}

export function Validation() {
  const [value, setValue] = useState<string | null>(null);
  return (
    <Fixture>
      <form onSubmit={(event) => event.preventDefault()}>
        <Select
          label="Library"
          name="library"
          data={libraries}
          required
          description="Choose one framework"
          error={value ? undefined : 'A library is required'}
          value={value}
          onChange={setValue}
        />
        <button type="submit">Submit</button>
      </form>
    </Fixture>
  );
}

export function ExternalLabel() {
  return (
    <Fixture>
      <span id="external-label">Framework</span>
      <Select aria-labelledby="external-label" data={libraries} defaultDropdownOpened />
    </Fixture>
  );
}

export function Replacement() {
  const [updated, setUpdated] = useState(false);
  useEffect(() => {
    if (updated) {
      const timer = window.setTimeout(() => setUpdated(false), 5000);
      return () => window.clearTimeout(timer);
    }
    return undefined;
  }, [updated]);
  return (
    <Fixture>
      <Select
        label="Live library"
        name="library"
        data={updated ? libraries : ['Angular', 'Vue']}
        onDropdownOpen={() => setUpdated(true)}
      />
    </Fixture>
  );
}

function VirtualList({ count, selectedRowIndex, renderRow }: ComboboxVirtualizerProps) {
  const viewport = useRef<HTMLDivElement>(null);
  const virtualizer = useVirtualizer({
    count,
    getScrollElement: () => viewport.current,
    estimateSize: () => 36,
    rangeExtractor: (range) => {
      const indices = defaultRangeExtractor(range);
      return selectedRowIndex >= 0 && !indices.includes(selectedRowIndex)
        ? [...indices, selectedRowIndex].sort((a, b) => a - b)
        : indices;
    },
  });
  useEffect(() => {
    if (selectedRowIndex >= 0) {
      virtualizer.scrollToIndex(selectedRowIndex);
    }
  }, [selectedRowIndex, virtualizer]);
  return (
    <Combobox.ScrollArea mah={220} viewportRef={viewport} scrollbars="y">
      <div style={{ position: 'relative', height: virtualizer.getTotalSize() }}>
        {virtualizer.getVirtualItems().map((row) => (
          <div key={row.key} style={{ position: 'absolute', top: row.start, width: '100%' }}>
            {renderRow(row.index)}
          </div>
        ))}
      </div>
    </Combobox.ScrollArea>
  );
}

export function Virtual() {
  return (
    <Fixture>
      <Select
        label="Number"
        data={Array.from({ length: 100 }, (_, index) => `Number ${index + 1}`)}
        virtualizer={VirtualList}
      />
    </Fixture>
  );
}

const guestOptions = [{ label: 'Ada', value: 'Ada' }];

export function OwnerSingleOutside() {
  return (
    <GuestForm>
      <Select {...guestProps} searchable data={guestOptions} />
    </GuestForm>
  );
}

export function OwnerSingleExplicit() {
  return (
    <GuestForm>
      <Select
        {...guestProps}
        searchable
        data={guestOptions}
        attributes={{ input: { form: 'booking' } }}
      />
    </GuestForm>
  );
}

import { Fragment, useEffect, useState } from 'react';
import { GuestForm, guestProps, VoiceOverStart } from '../../../../../../.storybook/VoiceOverStart';
import type { ComboboxVirtualizerProps } from '../Combobox';
import { MultiSelect } from './MultiSelect';
import { useMultiSelect } from './use-multi-select/use-multi-select';

export default { title: 'VoiceOver/MultiSelect' };

export function FormOutside() {
  return (
    <GuestForm>
      <MultiSelect {...guestProps} searchable data={['Ada']} />
    </GuestForm>
  );
}

export function FormExplicit() {
  return (
    <GuestForm>
      <MultiSelect
        {...guestProps}
        searchable
        data={['Ada']}
        attributes={{ inputField: { form: 'booking' } }}
      />
    </GuestForm>
  );
}

export function ExternalLabel() {
  return (
    <>
      <VoiceOverStart />
      <span id="trees">Tree species</span>
      <MultiSelect aria-labelledby="trees" data={['Maple', 'Cedar']} searchable />
      <input aria-label="After" readOnly />
    </>
  );
}

export function Basic() {
  return (
    <>
      <VoiceOverStart />
      <MultiSelect
        name="picks"
        label="Flavors"
        description="Choose up to two flavors"
        maxValues={2}
        defaultValue={['Mint']}
        data={['Mint', { value: 'Salt', label: 'Salt', disabled: true }, 'Lime', 'Pear']}
      />
      <input aria-label="After" readOnly />
    </>
  );
}

export function Filtered() {
  const [value, setValue] = useState<string[]>([]);
  return (
    <>
      <VoiceOverStart />
      <MultiSelect
        name="picks"
        label="Colors"
        description="Choose at least one color"
        error={value.length === 0 && 'Missing color'}
        success={value.length > 0 && 'Color saved'}
        required
        searchable
        hidePickedOptions
        clearSearchOnChange={false}
        value={value}
        onChange={setValue}
        data={[
          { group: 'Natural', items: ['Sage', { value: 'Salmon', disabled: true }, 'Sand'] },
          { group: 'Bright', items: ['Rose'] },
        ]}
        nothingFoundMessage="No matching colors"
      />
      <input aria-label="After" readOnly />
    </>
  );
}

export function Creatable() {
  const [data, setData] = useState(['mint']);
  const store = useMultiSelect({
    onChange: (items) => setData([...data, ...items.filter((item) => !data.includes(item))]),
  });
  const search = store.getSearch().trim();
  const canCreate = search !== '' && !data.includes(search);

  return (
    <>
      <VoiceOverStart />
      <MultiSelect
        name="picks"
        label="Groceries"
        searchable
        store={store}
        data={canCreate ? [...data, search] : data}
        renderOption={({ option }) =>
          data.includes(option.value) ? option.label : `Create ${option.label}`
        }
      />
      <input aria-label="After" readOnly />
    </>
  );
}

export function Reorder() {
  const [value, setValue] = useState(['Apple', 'Berry', 'Date', 'Fig']);
  return (
    <>
      <VoiceOverStart />
      <MultiSelect
        name="picks"
        label="Fruit order"
        data={['Apple', 'Berry', 'Date', { value: 'Fig', label: 'Fig', disabled: true }]}
        value={value}
        onChange={setValue}
        withPillsReorder
        maxDisplayedValues={2}
        wrapPills={false}
      />
      <input aria-label="After" readOnly />
    </>
  );
}

export function Clear() {
  return (
    <>
      <VoiceOverStart />
      <MultiSelect
        name="picks"
        label="Cities"
        data={['Rome', 'Paris', 'Oslo']}
        defaultValue={['Rome', 'Paris']}
        clearable
      />
      <input aria-label="After" readOnly />
    </>
  );
}

export function TabClear() {
  return (
    <>
      <VoiceOverStart />
      <MultiSelect
        name="picks"
        label="Ports"
        data={['Lima', 'Nice', 'Split']}
        defaultValue={['Lima', 'Nice']}
        searchable
        clearable
        clearButtonProps={{ tabIndex: 0, 'aria-label': 'Clear ports' }}
      />
      <input aria-label="After" readOnly />
    </>
  );
}

export function Locked() {
  return (
    <>
      <VoiceOverStart />
      <MultiSelect
        name="inactive"
        label="Unavailable"
        data={['Stone']}
        defaultValue={['Stone']}
        withPillsReorder
        clearable
        searchable
        disabled
      />
      <MultiSelect
        name="picks"
        label="Saved materials"
        data={['Glass', 'Wood']}
        defaultValue={['Glass']}
        withPillsReorder
        clearable
        searchable
        readOnly
      />
      <input aria-label="After" readOnly />
    </>
  );
}

export function AsyncResults() {
  const [query, setQuery] = useState('');
  const [ready, setReady] = useState(false);
  const loading = query === 'p' && !ready;
  useEffect(() => {
    if (loading) {
      const timeout = window.setTimeout(() => setReady(true), 2400);
      return () => window.clearTimeout(timeout);
    }
    return undefined;
  }, [loading]);

  return (
    <>
      <VoiceOverStart />
      <MultiSelect
        name="picks"
        label="Produce"
        searchable
        searchValue={query}
        onSearchChange={setQuery}
        defaultValue={['m']}
        data={
          loading
            ? []
            : ready
              ? [
                  { value: 'pr', label: 'Pear' },
                  { value: 'pl', label: 'Plum' },
                ]
              : [{ value: 'm', label: 'Mint' }]
        }
        loading={loading}
        loaderProps={{ id: 'pending-produce' }}
        nothingFoundMessage={loading ? 'Finding produce' : 'No produce found'}
      />
      <input aria-label="After" readOnly />
    </>
  );
}

function WindowedRows({ count, selectedRowIndex, renderRow }: ComboboxVirtualizerProps) {
  const start = Math.max(0, selectedRowIndex - 1);
  return Array.from({ length: Math.min(2, count - start) }, (_, index) => (
    <Fragment key={start + index}>{renderRow(start + index)}</Fragment>
  ));
}

export function Virtual() {
  const [refreshing, setRefreshing] = useState(false);
  const [ranked, setRanked] = useState(false);
  useEffect(() => {
    if (refreshing) {
      const timeout = window.setTimeout(() => {
        setRanked(true);
        setRefreshing(false);
      }, 2400);
      return () => window.clearTimeout(timeout);
    }
    return undefined;
  }, [refreshing]);

  return (
    <>
      <VoiceOverStart />
      <MultiSelect
        name="picks"
        label="Places"
        searchable
        hidePickedOptions
        data={[
          { group: 'Inland', items: ['Hill', 'Park', 'Bank'] },
          { group: 'Coast', items: ranked ? ['Pier', 'Dune', 'Cove'] : ['Dune', 'Cove', 'Pier'] },
        ]}
        virtualizer={WindowedRows}
        loading={refreshing}
        loaderProps={{ id: 'pending-places' }}
        onKeyUp={(event) => {
          if (event.key === 'ArrowUp' && !ranked) {
            setRefreshing(true);
          }
        }}
      />
      <input aria-label="After" readOnly />
    </>
  );
}

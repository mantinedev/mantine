import { useState } from 'react';
import { GuestForm, guestProps, VoiceOverStart } from '../../../../../../.storybook/VoiceOverStart';
import { DirectionProvider } from '../../core';
import type { ComboboxVirtualizerProps } from '../Combobox';
import type { TreeNodeData } from '../Tree';
import { TreeSelect } from './TreeSelect';

export default { title: 'VoiceOver/TreeSelect' };

const data: TreeNodeData[] = [
  {
    value: 'fruit',
    label: 'Fruit',
    children: [
      {
        value: 'citrus',
        label: 'Citrus',
        children: [
          { value: 'lemon', label: 'Lemon' },
          { value: 'lime', label: 'Lime' },
        ],
      },
      { value: 'pear', label: 'Pear' },
    ],
  },
  {
    value: 'herbs',
    label: 'Herbs',
    children: [
      { value: 'basil', label: 'Basil' },
      { value: 'mint', label: 'Mint', nodeProps: { disabled: true } },
    ],
  },
  { value: 'rice', label: 'Rice' },
];

export function ExternalLabel() {
  return (
    <>
      <VoiceOverStart />
      <span id="foods">Local produce</span>
      <TreeSelect aria-labelledby="foods" data={data} searchable mode="multiple" />
      <input aria-label="After" readOnly />
    </>
  );
}

export function Branches() {
  return (
    <>
      <VoiceOverStart />
      <TreeSelect label="Ingredient" name="choice" data={data} expandOnClick />
      <input aria-label="After" readOnly />
    </>
  );
}

export function Single() {
  return (
    <>
      <VoiceOverStart />
      <TreeSelect label="Staple" name="choice" data={data} defaultValue="rice" clearable />
      <input aria-label="After" readOnly />
    </>
  );
}

export function Search() {
  const [value, setValue] = useState<string | null>(null);

  return (
    <>
      <VoiceOverStart />
      <TreeSelect
        label="Ingredient search"
        name="choice"
        data={data}
        value={value}
        onChange={setValue}
        searchable
        required
        description="Search by ingredient"
        error={value ? null : 'Choose an ingredient'}
        nothingFoundMessage="No matching ingredients"
      />
      <input aria-label="After" readOnly />
    </>
  );
}

export function Checks() {
  const [value, setValue] = useState<string[]>([]);

  return (
    <>
      <VoiceOverStart />
      <TreeSelect
        label="Groceries"
        name="choice"
        data={data}
        mode="checkbox"
        checkedStrategy="parent"
        defaultExpandAll
        value={value}
        onChange={setValue}
      />
      <input aria-label="After" readOnly />
    </>
  );
}

export function Filtered() {
  return (
    <>
      <VoiceOverStart />
      <TreeSelect
        label="Filtered groceries"
        name="choice"
        data={data}
        mode="checkbox"
        searchable
        defaultValue={['lemon']}
        clearSearchOnChange={false}
        defaultExpandAll
      />
      <input aria-label="After" readOnly />
    </>
  );
}

export function Strict() {
  return (
    <>
      <VoiceOverStart />
      <TreeSelect
        label="Independent checks"
        name="choice"
        mode="checkbox"
        data={data}
        checkStrictly
        expandOnClick
      />
      <input aria-label="After" readOnly />
    </>
  );
}

export function Limited() {
  return (
    <>
      <VoiceOverStart />
      <TreeSelect
        label="One ingredient"
        name="choice"
        data={data}
        mode="checkbox"
        defaultValue={['lemon']}
        maxValues={1}
      />
      <input aria-label="After" readOnly />
    </>
  );
}

export function Cascade() {
  return (
    <>
      <VoiceOverStart />
      <TreeSelect
        label="Shopping list"
        name="choice"
        data={data}
        mode="checkbox"
        checkedStrategy="all"
        defaultExpandAll
      />
      <input aria-label="After" readOnly />
    </>
  );
}

export function Multiple() {
  return (
    <>
      <VoiceOverStart />
      <TreeSelect
        label="Ingredients"
        name="choice"
        data={data}
        mode="multiple"
        defaultValue={['rice', 'mint']}
        maxDisplayedValues={1}
        maxValues={3}
        searchable
        clearable
        nothingFoundMessage="No ingredients left"
      />
      <input aria-label="After" readOnly />
    </>
  );
}

export function LateData() {
  const [options, setOptions] = useState<TreeNodeData[]>([]);

  return (
    <>
      <VoiceOverStart />
      <TreeSelect
        label="Delivery"
        name="choice"
        searchable
        openOnFocus={false}
        defaultValue="pear"
        defaultExpandAll
        data={options}
        loading={!options.length}
        nothingFoundMessage="Loading ingredients"
        onDropdownOpen={() => {
          void Promise.resolve(data).then(setOptions);
        }}
      />
      <input aria-label="After" readOnly />
    </>
  );
}

export function Empty() {
  return (
    <>
      <VoiceOverStart />
      <TreeSelect label="Empty pantry" name="choice" data={[]} />
      <input aria-label="After" readOnly />
    </>
  );
}

function TwoRows({ count, selectedRowIndex, renderRow }: ComboboxVirtualizerProps) {
  const start = Math.max(0, selectedRowIndex - 1);
  return <>{Array.from({ length: Math.min(2, count - start) }, (_, i) => renderRow(start + i))}</>;
}

export function Virtual() {
  const [options, setOptions] = useState(data);

  return (
    <>
      <VoiceOverStart />
      <DirectionProvider initialDirection="rtl" detectDirection={false}>
        <TreeSelect
          label="Pantry"
          name="choice"
          data={options}
          virtualizer={TwoRows}
          onExpandedChange={(expanded) => {
            if (expanded.includes('fruit')) {
              void Promise.resolve([data[2], data[0], data[1]]).then(setOptions);
            }
          }}
        />
      </DirectionProvider>
      <input aria-label="After" readOnly />
    </>
  );
}

export function Unavailable() {
  return (
    <>
      <VoiceOverStart />
      <TreeSelect
        label="Saved ingredient"
        name="saved"
        data={data}
        defaultValue="pear"
        searchable
        clearable
        readOnly
      />
      <TreeSelect
        label="Stored items"
        name="choice"
        data={data}
        mode="multiple"
        defaultValue={['rice', 'lime']}
        clearable
        readOnly
      />
      <TreeSelect
        label="Unavailable item"
        name="locked"
        data={data}
        defaultValue="basil"
        clearable
        disabled
      />
      <input aria-label="After" readOnly />
    </>
  );
}

const guestOptions = [{ label: 'Ada', value: 'Ada' }];

export function OwnerSingleOutside() {
  return (
    <GuestForm>
      <TreeSelect {...guestProps} searchable data={guestOptions} />
    </GuestForm>
  );
}

export function OwnerSingleExplicit() {
  return (
    <GuestForm>
      <TreeSelect
        {...guestProps}
        searchable
        data={guestOptions}
        attributes={{ input: { form: 'booking' } }}
      />
    </GuestForm>
  );
}

export function OwnerMultipleOutside() {
  return (
    <GuestForm>
      <TreeSelect {...guestProps} searchable data={guestOptions} mode="multiple" />
    </GuestForm>
  );
}

export function OwnerMultipleExplicit() {
  return (
    <GuestForm>
      <TreeSelect
        {...guestProps}
        searchable
        data={guestOptions}
        mode="multiple"
        attributes={{ inputField: { form: 'booking' } }}
      />
    </GuestForm>
  );
}

export function OwnerMultipleRequired() {
  const [value, setValue] = useState<string[]>([]);
  return (
    <GuestForm>
      <TreeSelect
        {...guestProps}
        searchable
        data={guestOptions}
        mode="multiple"
        value={value}
        onChange={setValue}
        attributes={{ inputField: { form: 'booking', required: value.length === 0 } }}
      />
    </GuestForm>
  );
}

export function OwnerCheckboxOutside() {
  return (
    <GuestForm>
      <TreeSelect {...guestProps} searchable data={guestOptions} mode="checkbox" />
    </GuestForm>
  );
}

export function OwnerCheckboxExplicit() {
  return (
    <GuestForm>
      <TreeSelect
        {...guestProps}
        searchable
        data={guestOptions}
        mode="checkbox"
        attributes={{ inputField: { form: 'booking' } }}
      />
    </GuestForm>
  );
}

export function OwnerCheckboxRequired() {
  const [value, setValue] = useState<string[]>([]);
  return (
    <GuestForm>
      <TreeSelect
        {...guestProps}
        searchable
        data={guestOptions}
        mode="checkbox"
        value={value}
        onChange={setValue}
        attributes={{ inputField: { form: 'booking', required: value.length === 0 } }}
      />
    </GuestForm>
  );
}

import { Fragment, useEffect, useState } from 'react';
import { GuestForm, guestProps, VoiceOverStart } from '../../../../../../.storybook/VoiceOverStart';
import type { ComboboxVirtualizerProps } from '../Combobox';
import { TagsInput } from './TagsInput';
import { useTagsInput } from './use-tags-input/use-tags-input';

export default { title: 'VoiceOver/TagsInput' };

export function FormOutside() {
  return (
    <GuestForm>
      <TagsInput {...guestProps} />
    </GuestForm>
  );
}

export function FormExplicit() {
  return (
    <GuestForm>
      <TagsInput {...guestProps} attributes={{ inputField: { form: 'booking' } }} />
    </GuestForm>
  );
}

export function ExternalLabel() {
  return (
    <>
      <VoiceOverStart />
      <span id="notes">Travel notes</span>
      <TagsInput aria-labelledby="notes" data={['Rome', 'Berlin']} />
      <input aria-label="After" readOnly />
    </>
  );
}

export function Creation() {
  return (
    <>
      <VoiceOverStart />
      <TagsInput
        name="picks"
        label="Trees"
        description="Press Enter or comma to add a tree"
        required
      />
      <input aria-label="After" readOnly />
    </>
  );
}

export function Validation() {
  const [error, setError] = useState<string | null>(null);
  const store = useTagsInput({
    defaultValue: ['Ruby'],
    maxTags: 2,
    isValidTag: (tag) => tag.length >= 3,
    onInvalidTag: (tag) => setError(`Too short: ${tag}`),
    onDuplicate: (tag) => setError(`Already added: ${tag}`),
    onMaxTags: (tag) => setError(`No room for ${tag}`),
    onSearchChange: (value) => {
      if (value) {
        setError(null);
      }
    },
    onChange: () => setError(null),
  });

  return (
    <>
      <VoiceOverStart />
      <TagsInput
        name="picks"
        label="Gem labels"
        description="Two unique labels, at least three letters each"
        data={['Ruby', 'go', 'gold', 'jade']}
        store={store}
        error={error}
      />
      <input aria-label="After" readOnly />
    </>
  );
}

export function Duplicates() {
  return (
    <>
      <VoiceOverStart />
      <TagsInput
        name="picks"
        label="Repeats"
        allowDuplicates
        defaultValue={['echo']}
        acceptValueOnBlur={false}
        splitChars={[';']}
      />
      <input aria-label="After" readOnly />
    </>
  );
}

export function Suggestions() {
  return (
    <>
      <VoiceOverStart />
      <TagsInput
        name="picks"
        label="Birds"
        data={['Finch', { value: 'Flamingo', disabled: true }, 'Falcon', 'Lark']}
        selectFirstOptionOnDropdownOpen
        selectFirstOptionOnChange
        acceptValueOnBlur={false}
      />
      <input aria-label="After" readOnly />
    </>
  );
}

export function Reorder() {
  return (
    <>
      <VoiceOverStart />
      <TagsInput
        name="picks"
        label="Swatches"
        defaultValue={['Blue', 'Gold', 'Ivory']}
        maxDisplayedValues={2}
        maxDisplayedValuesContent={(count) => `${count} hidden`}
        withPillsReorder
        wrapPills={false}
        acceptValueOnBlur={false}
      />
      <input aria-label="After" readOnly />
    </>
  );
}

export function Rtl() {
  return (
    <>
      <VoiceOverStart />
      <div dir="rtl">
        <TagsInput
          name="picks"
          label="Reading order"
          defaultValue={['North', 'South']}
          withPillsReorder
        />
      </div>
      <input aria-label="After" readOnly />
    </>
  );
}

export function Clear() {
  return (
    <>
      <VoiceOverStart />
      <TagsInput
        name="picks"
        label="Cities"
        defaultValue={['Rome', 'Paris']}
        data={['Rome', 'Paris', 'Oslo']}
        openOnFocus={false}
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
      <TagsInput
        name="picks"
        label="Ports"
        defaultValue={['Lima', 'Nice']}
        data={['Lima', 'Nice', 'Split']}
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
      <TagsInput
        name="inactive"
        label="Unavailable"
        defaultValue={['Stone']}
        disabled
        clearable
        withPillsReorder
      />
      <TagsInput
        name="picks"
        label="Saved materials"
        data={['Glass', 'Wood']}
        defaultValue={['Glass']}
        readOnly
        clearable
        withPillsReorder
      />
      <input aria-label="After" readOnly />
    </>
  );
}

export function LockedDraft() {
  return (
    <>
      <VoiceOverStart />
      <TagsInput
        name="picks"
        label="Saved draft"
        defaultValue={['Glass']}
        defaultSearchValue="wood"
        readOnly
      />
      <input aria-label="After" readOnly />
    </>
  );
}

export function AsyncResults() {
  const [query, setQuery] = useState('');
  const [ready, setReady] = useState(false);
  const loading = query === 'm' && !ready;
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
      <TagsInput
        name="picks"
        label="Herbs"
        searchValue={query}
        onSearchChange={setQuery}
        data={ready ? ['Mint', 'Marjoram'] : []}
        loading={loading}
        loaderProps={{ id: 'pending-herbs' }}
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
  return (
    <>
      <VoiceOverStart />
      <TagsInput
        name="picks"
        label="Harvest"
        data={[
          {
            group: 'Orchard',
            items: ['Pear', { value: 'Peach', disabled: true }, 'Pepper', 'Lemon', 'Persimmon'],
          },
        ]}
        virtualizer={WindowedRows}
      />
      <input aria-label="After" readOnly />
    </>
  );
}

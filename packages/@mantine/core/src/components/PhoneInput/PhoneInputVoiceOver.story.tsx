import { useState } from 'react';
import { VoiceOverStart } from '../../../../../../.storybook/VoiceOverStart';
import type { ComboboxVirtualizerProps } from '../Combobox';
import { PhoneInput } from './PhoneInput';

export default { title: 'VoiceOver/PhoneInput' };

const countries = ['us', 'ca', 'gb', 'de'];

function CountryWindow({ selectedRowIndex, renderRow }: ComboboxVirtualizerProps) {
  return renderRow(Math.max(0, selectedRowIndex));
}

function Picker({
  drawer = false,
  searchable = true,
  excludeCountries,
  updateLog,
}: {
  drawer?: boolean;
  searchable?: boolean;
  excludeCountries?: string[];
  updateLog?: string;
}) {
  const national = !drawer && !searchable;
  const [value, setValue] = useState(national ? '2025550123x07' : '+12025550123x07');

  return (
    <>
      <VoiceOverStart />
      <PhoneInput
        label="Office phone"
        description="Use x for an extension"
        defaultCountry="us"
        onlyCountries={countries}
        excludeCountries={excludeCountries}
        preferredCountries={['de']}
        dropdownType={drawer ? 'drawer' : 'popover'}
        selectCountryLabel="Calling country"
        searchPlaceholder="Find country"
        getCountryLabel={(country) => (country.iso2 === 'de' ? 'Deutschland' : country.name)}
        nothingFoundMessage="No matching countries"
        searchable={searchable}
        virtualizer={drawer && !searchable ? CountryWindow : undefined}
        valueFormat={national ? 'national' : 'international'}
        international={!national}
        withExtension
        value={value}
        onChange={setValue}
      />
      <input type="hidden" name="raw" value={value} />
      <input aria-label="After" readOnly value={updateLog} />
    </>
  );
}

export function Countries() {
  return <Picker />;
}

export function Drawer() {
  return <Picker drawer />;
}

export function National() {
  return <Picker searchable={false} />;
}

export function DrawerList() {
  return <Picker drawer searchable={false} />;
}

function UpdatingPicker({ drawer, searchable }: { drawer?: boolean; searchable?: boolean }) {
  const [excluded, setExcluded] = useState<string[]>([]);
  const [updateLog, setUpdateLog] = useState('');

  return (
    <div
      onKeyDownCapture={(event) => {
        if (event.shiftKey && (event.key === 'PageUp' || event.key === 'PageDown')) {
          event.preventDefault();
          event.stopPropagation();
          setExcluded(event.key === 'PageUp' ? ['de'] : ['de', 'gb']);
          if (event.key === 'PageUp') {
            setUpdateLog('Three countries');
          } else {
            setUpdateLog((previous) =>
              previous === 'Three countries' ? 'Three countries then two' : 'Two countries'
            );
          }
        }
      }}
    >
      <Picker
        drawer={drawer}
        searchable={searchable}
        excludeCountries={excluded}
        updateLog={updateLog}
      />
    </div>
  );
}

export function RefreshSearch() {
  return <UpdatingPicker />;
}

export function RefreshNational() {
  return <UpdatingPicker searchable={false} />;
}

export function RefreshDrawer() {
  return <UpdatingPicker drawer />;
}

export function RefreshList() {
  return <UpdatingPicker drawer searchable={false} />;
}

export function Editing() {
  const [value, setValue] = useState('');

  return (
    <>
      <VoiceOverStart />
      <PhoneInput
        label="Mobile"
        description="Include a country code"
        dropdownType="popover"
        onlyCountries={countries}
        withCountryAutoDetect
        withExtension
        value={value}
        onChange={setValue}
      />
      <input type="hidden" name="raw" value={value} />
      <input aria-label="After" readOnly />
    </>
  );
}

export function Validation() {
  const [value, setValue] = useState('');
  const [checked, setChecked] = useState(false);
  const complete = value.length === 10;

  return (
    <>
      <VoiceOverStart />
      <PhoneInput
        label="Callback"
        description="Enter ten US digits"
        required
        dropdownType="popover"
        defaultCountry="us"
        onlyCountries={['us']}
        international={false}
        valueFormat="national"
        value={value}
        onChange={(nextValue) => {
          setValue(nextValue);
          setChecked(false);
        }}
        onBlur={() => setChecked(true)}
        error={checked && !complete ? 'Incomplete number' : undefined}
        loading={complete && !checked}
        success={checked && complete ? 'Number confirmed' : undefined}
      />
      <input type="hidden" name="raw" value={value} />
      <input aria-label="After" readOnly />
    </>
  );
}

export function Locked() {
  return (
    <>
      <VoiceOverStart />
      <PhoneInput
        label="Previous phone"
        defaultValue="+12025550123"
        dropdownType="popover"
        disabled
      />
      <PhoneInput label="Saved phone" defaultValue="+442079460018" dropdownType="drawer" readOnly />
      <input aria-label="After" readOnly />
    </>
  );
}

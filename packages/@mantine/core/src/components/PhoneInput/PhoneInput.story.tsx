import { PhoneInput } from './PhoneInput';

export default { title: 'PhoneInput' };

const renderFlag = (country: any) => (
  <img
    src={`https://hatscripts.github.io/circle-flags/flags/${country?.iso2 ?? 'xx'}.svg`}
    alt={country?.name ?? 'Select country'}
    style={{ width: 20, height: 20, borderRadius: 20 }}
  />
);

export function Usage() {
  return (
    <div style={{ padding: 40, maxWidth: 340 }}>
      <PhoneInput
        label="Phone number"
        placeholder="Your phone number"
        defaultCountry="us"
        renderFlag={renderFlag}
      />
    </div>
  );
}

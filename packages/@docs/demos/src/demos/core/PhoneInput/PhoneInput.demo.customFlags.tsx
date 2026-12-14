import { PhoneInput } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';

const code = `
import { PhoneInput } from '@mantine/core';

function Demo() {
  return (
    <PhoneInput
      label="Phone number"
      placeholder="Your phone number"
      defaultCountry="us"
      renderFlag={(country) =>
        country ? (
          <img
            src={\`https://purecatamphetamine.github.io/country-flag-icons/3x2/\${country.iso2.toUpperCase()}.svg\`}
            alt=""
            width={21}
            height={14}
            loading="lazy"
          />
        ) : '🌐'
      }
    />
  );
}
`;

function Demo() {
  return (
    <PhoneInput
      label="Phone number"
      placeholder="Your phone number"
      defaultCountry="us"
      renderFlag={(country) =>
        country ? (
          <img
            src={`https://purecatamphetamine.github.io/country-flag-icons/3x2/${country.iso2.toUpperCase()}.svg`}
            alt=""
            width={21}
            height={14}
            loading="lazy"
          />
        ) : (
          '🌐'
        )
      }
    />
  );
}

export const customFlags: MantineDemo = {
  type: 'code',
  component: Demo,
  code,
  maxWidth: 340,
  centered: true,
};

import { useState } from 'react';
import { Code, PhoneInput, PhoneInputProps } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';

const code = `
import { useState } from 'react';
import { Code, PhoneInput } from '@mantine/core';

function Demo() {
  const [value, setValue] = useState('3035551212');

  return (
    <>
      <PhoneInput
        label="Phone number"
        defaultCountry="us"
        valueFormat="national"
        {{props}}
        value={value}
        onChange={setValue}
      />
      <Code block mt="md">Stored value: {value}</Code>
    </>
  );
}
`;

function Wrapper(props: PhoneInputProps) {
  const [value, setValue] = useState('3035551212');

  return (
    <>
      <PhoneInput
        label="Phone number"
        defaultCountry="us"
        valueFormat="national"
        {...props}
        value={value}
        onChange={setValue}
      />
      <Code block mt="md">
        Stored value: {value}
      </Code>
    </>
  );
}

export const nationalValues: MantineDemo = {
  type: 'configurator',
  component: Wrapper,
  code,
  centered: true,
  maxWidth: 340,
  controls: [{ type: 'boolean', prop: 'international', initialValue: false, libraryValue: true }],
};

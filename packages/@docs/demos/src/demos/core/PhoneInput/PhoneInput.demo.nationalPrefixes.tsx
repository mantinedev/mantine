import { PhoneInput, PhoneInputProps } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';

const code = `
import { PhoneInput } from '@mantine/core';

function Demo() {
  return (
    <PhoneInput
      label="Phone number"
      description="Type 8 999 123-45-67 after +7"
      defaultCountry="ru"
      {{props}}
    />
  );
}
`;

function Wrapper(props: PhoneInputProps) {
  return (
    <PhoneInput
      key={props.nationalPrefixBehavior}
      label="Phone number"
      description="Type 8 999 123-45-67 after +7"
      defaultCountry="ru"
      {...props}
    />
  );
}

export const nationalPrefixes: MantineDemo = {
  type: 'configurator',
  component: Wrapper,
  code,
  centered: true,
  maxWidth: 340,
  controls: [
    {
      type: 'segmented',
      prop: 'nationalPrefixBehavior',
      initialValue: 'strip',
      libraryValue: 'auto',
      data: ['auto', 'strip', 'preserve'],
    },
  ],
};

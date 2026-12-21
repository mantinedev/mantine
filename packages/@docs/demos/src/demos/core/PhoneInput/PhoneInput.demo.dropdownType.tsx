import { PhoneInput, Stack } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';

const code = `
import { PhoneInput, Stack } from '@mantine/core';

function Demo() {
  return (
    <Stack>
      <PhoneInput
        label="Drawer below sm (default)"
        placeholder="Your phone number"
        dropdownType={{ base: 'drawer', sm: 'popover' }}
      />
      <PhoneInput
        label="Drawer below 600px"
        placeholder="Your phone number"
        dropdownType={{ base: 'drawer', 600: 'popover' }}
      />
      <PhoneInput
        label="Always use a drawer"
        placeholder="Your phone number"
        dropdownType="drawer"
      />
      <PhoneInput
        label="Always use a popover"
        placeholder="Your phone number"
        dropdownType="popover"
      />
    </Stack>
  );
}
`;

function Demo() {
  return (
    <Stack>
      <PhoneInput
        label="Drawer below sm (default)"
        placeholder="Your phone number"
        dropdownType={{ base: 'drawer', sm: 'popover' }}
      />
      <PhoneInput
        label="Drawer below 600px"
        placeholder="Your phone number"
        dropdownType={{ base: 'drawer', 600: 'popover' }}
      />
      <PhoneInput
        label="Always use a drawer"
        placeholder="Your phone number"
        dropdownType="drawer"
      />
      <PhoneInput
        label="Always use a popover"
        placeholder="Your phone number"
        dropdownType="popover"
      />
    </Stack>
  );
}

export const dropdownType: MantineDemo = {
  type: 'code',
  component: Demo,
  code,
  maxWidth: 340,
  centered: true,
};

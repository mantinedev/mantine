import { PhoneInput } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';
import { VirtualList, virtualListFile } from '../../../shared/VirtualList';

const code = `
import { PhoneInput } from '@mantine/core';
import { VirtualList } from './VirtualList';

function Demo() {
  return (
    <PhoneInput
      label="Phone number"
      placeholder="Enter your phone number"
      defaultCountry="us"
      virtualizer={VirtualList}
    />
  );
}
`;

function Demo() {
  return (
    <PhoneInput
      label="Phone number"
      placeholder="Enter your phone number"
      defaultCountry="us"
      virtualizer={VirtualList}
    />
  );
}

export const virtualized: MantineDemo = {
  type: 'code',
  component: Demo,
  centered: true,
  maxWidth: 340,
  code: [{ fileName: 'Demo.tsx', language: 'tsx', code }, virtualListFile],
};

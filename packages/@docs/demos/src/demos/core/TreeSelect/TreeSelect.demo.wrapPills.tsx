import { TreeSelect } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';
import { data, dataCode } from './data';

const code = `
import { TreeSelect } from '@mantine/core';
import { data } from './data';

function Demo() {
  return (
    <TreeSelect
      label="Your favorite items"
      data={data}
      mode="multiple"
      defaultValue={['books', 'toys', 'apples', 'carrots']}
      maxDisplayedValues={3}
      wrapPills={false}
    />
  );
}
`;

function Demo() {
  return (
    <TreeSelect
      label="Your favorite items"
      data={data}
      mode="multiple"
      defaultValue={['books', 'toys', 'apples', 'carrots']}
      maxDisplayedValues={3}
      wrapPills={false}
    />
  );
}

export const wrapPills: MantineDemo = {
  type: 'code',
  component: Demo,
  code: [
    { fileName: 'Demo.tsx', language: 'tsx', code },
    { fileName: 'data.ts', language: 'tsx', code: dataCode },
  ],
  maxWidth: 340,
  centered: true,
};

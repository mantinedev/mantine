import { Cascader } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';
import { catalog, catalogFile } from '../../../shared/virtual-catalog';
import { VirtualList, virtualListFile } from '../../../shared/VirtualList';

const code = `
import { Cascader } from '@mantine/core';
import { catalog } from './data';
import { VirtualList } from './VirtualList';

function Demo() {
  return (
    <Cascader
      label="Product"
      placeholder="Search by category or product"
      data={catalog}
      withColumns={false}
      searchable
      virtualizer={VirtualList}
    />
  );
}
`;

function Demo() {
  return (
    <Cascader
      label="Product"
      placeholder="Search by category or product"
      data={catalog}
      withColumns={false}
      searchable
      virtualizer={VirtualList}
    />
  );
}

export const virtualized: MantineDemo = {
  type: 'code',
  component: Demo,
  maxWidth: 340,
  centered: true,
  code: [{ fileName: 'Demo.tsx', language: 'tsx', code }, virtualListFile, catalogFile],
};

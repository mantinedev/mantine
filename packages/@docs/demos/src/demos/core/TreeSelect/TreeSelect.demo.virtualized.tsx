import { TreeSelect } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';
import { catalog, catalogFile } from '../../../shared/virtual-catalog';
import { VirtualList, virtualListFile } from '../../../shared/VirtualList';

const code = `
import { TreeSelect } from '@mantine/core';
import { catalog } from './data';
import { VirtualList } from './VirtualList';

function Demo() {
  return (
    <TreeSelect
      label="Browse the catalog"
      placeholder="Choose a product"
      data={catalog}
      defaultExpandAll
      virtualizer={VirtualList}
    />
  );
}
`;

function Demo() {
  return (
    <TreeSelect
      label="Browse the catalog"
      placeholder="Choose a product"
      data={catalog}
      defaultExpandAll
      virtualizer={VirtualList}
    />
  );
}

export const virtualized: MantineDemo = {
  type: 'code',
  component: Demo,
  centered: true,
  maxWidth: 340,
  code: [{ fileName: 'Demo.tsx', language: 'tsx', code }, virtualListFile, catalogFile],
};

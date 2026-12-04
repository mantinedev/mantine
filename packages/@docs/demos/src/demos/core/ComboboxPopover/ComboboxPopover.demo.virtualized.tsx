import { useState } from 'react';
import { Button, ComboboxPopover } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';
import { data, dataCode, VirtualList, virtualListFile } from '../../../shared/VirtualList';

const code = `
import { useState } from 'react';
import { Button, ComboboxPopover } from '@mantine/core';
import { VirtualList } from './VirtualList';

${dataCode}

function Demo() {
  const [value, setValue] = useState<string | null>(null);

  return (
    <ComboboxPopover data={data} value={value} onChange={setValue} searchable virtualizer={VirtualList}>
      <ComboboxPopover.Target>
        <Button variant="default" miw={200}>{value || 'Choose an option'}</Button>
      </ComboboxPopover.Target>
    </ComboboxPopover>
  );
}
`;

function Demo() {
  const [value, setValue] = useState<string | null>(null);
  return (
    <ComboboxPopover
      data={data}
      value={value}
      onChange={setValue}
      searchable
      virtualizer={VirtualList}
    >
      <ComboboxPopover.Target>
        <Button variant="default" miw={200}>
          {value || 'Choose an option'}
        </Button>
      </ComboboxPopover.Target>
    </ComboboxPopover>
  );
}

export const virtualized: MantineDemo = {
  type: 'code',
  component: Demo,
  centered: true,
  code: [{ fileName: 'Demo.tsx', language: 'tsx', code }, virtualListFile],
};

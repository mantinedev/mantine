import { formatBytes, Table } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';

const code = `
import { formatBytes } from '@mantine/core';

formatBytes(1450);
formatBytes(1450, { unitSystem: 'binary' });
formatBytes(8_000_000, { unit: 'bit' });
formatBytes(1450, { locale: 'de-DE' });
`;

function Demo() {
  return (
    <Table
      withColumnBorders
      data={{
        head: ['Function call', 'Result'],
        body: [
          ['formatBytes(1450)', formatBytes(1450)],
          [
            "formatBytes(1450, { unitSystem: 'binary' })",
            formatBytes(1450, { unitSystem: 'binary' }),
          ],
          ["formatBytes(8_000_000, { unit: 'bit' })", formatBytes(8_000_000, { unit: 'bit' })],
          ["formatBytes(1450, { locale: 'de-DE' })", formatBytes(1450, { locale: 'de-DE' })],
        ],
      }}
    />
  );
}

export const functionUsage: MantineDemo = {
  type: 'code',
  component: Demo,
  code,
};

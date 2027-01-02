import { InlineDateTimePicker } from '@mantine/dates';
import { useMediaQuery } from '@mantine/hooks';
import { MantineDemo } from '@mantinex/demo';

const code = `
import { InlineDateTimePicker } from '@mantine/dates';
import { useMediaQuery } from '@mantine/hooks';

function Demo() {
  const wide = useMediaQuery('(min-width: 48em)');
  return (
    <InlineDateTimePicker
      type="range"
      numberOfColumns={wide ? 2 : 1}
      columnsToScroll={1}
    />
  );
}
`;

function Demo() {
  const wide = useMediaQuery('(min-width: 48em)');
  return <InlineDateTimePicker type="range" numberOfColumns={wide ? 2 : 1} columnsToScroll={1} />;
}

export const numberOfColumns: MantineDemo = {
  type: 'code',
  centered: true,
  maxWidth: 560,
  component: Demo,
  code,
};

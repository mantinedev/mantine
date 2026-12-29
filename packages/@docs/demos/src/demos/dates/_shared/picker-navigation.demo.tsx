import { useState } from 'react';
import { Text } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';
import { createPickerDemo } from './create-picker-demo';

function getControlledDateDemo(Component: React.FC<any>, label?: string): MantineDemo {
  const name = Component.displayName!.replace('@mantine/dates/', '');
  const inputProps = label ? { label, placeholder: label } : {};
  const inputCode = label ? `\n        label="${label}"\n        placeholder="${label}"` : '';
  return {
    type: 'code',
    centered: true,
    maxWidth: label ? 400 : 280,
    component: () => {
      const [date, setDate] = useState('2025-01-01');
      return (
        <>
          <Text size="sm" mb="xs">
            Displayed date: {date}
          </Text>
          <Component {...inputProps} date={date} onDateChange={setDate} />
        </>
      );
    },
    code: `
import { useState } from 'react';
import { Text } from '@mantine/core';
import { ${name} } from '@mantine/dates';

function Demo() {
  const [date, setDate] = useState('2025-01-01');
  return (
    <>
      <Text size="sm" mb="xs">Displayed date: {date}</Text>
      <${name}${inputCode}
        date={date}
        onDateChange={setDate}
      />
    </>
  );
}
`,
  };
}

export function getPickerNavigationDemos(Component: React.FC<any>, label?: string) {
  const demo = createPickerDemo(Component, label);
  return {
    controlledDate: getControlledDateDemo(Component, label),
    defaultDate: demo({ defaultDate: '2032-01-01' }, 'defaultDate="2032-01-01"'),
    singleRange: demo(
      { type: 'range', allowSingleDateInRange: true },
      `type="range"
      allowSingleDateInRange`
    ),
  };
}

export function getPickerInputColumnsDemo(Component: React.FC<any>, label: string) {
  return createPickerDemo(Component, label)(
    { type: 'range', numberOfColumns: 2, columnsToScroll: 1 },
    `type="range"
      numberOfColumns={2}
      columnsToScroll={1}`
  );
}

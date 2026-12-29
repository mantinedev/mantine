import { Button, Popover } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';

const code = `
import { Popover, Button } from '@mantine/core';

function Demo() {
  return (
    <Popover width={200} opened position="bottom-start" withArrow{{props}}>
      <Popover.Target>
        <Button>Target element</Button>
      </Popover.Target>
      <Popover.Dropdown>Popover content</Popover.Dropdown>
    </Popover>
  );
}
`;

function Wrapper(props: any) {
  return (
    <Popover width={200} opened position="bottom-start" withArrow {...props}>
      <Popover.Target>
        <Button mb={64}>Target element</Button>
      </Popover.Target>
      <Popover.Dropdown>Popover content</Popover.Dropdown>
    </Popover>
  );
}

export const arrow: MantineDemo = {
  type: 'configurator',
  component: Wrapper,
  code,
  centered: true,
  controls: [
    {
      type: 'segmented',
      prop: 'arrowPosition',
      initialValue: 'side',
      libraryValue: 'side',
      data: ['center', 'side', 'merge'],
    },
    {
      type: 'number',
      prop: 'arrowOffset',
      initialValue: 5,
      libraryValue: 5,
      min: 5,
      max: 50,
    },

    {
      type: 'number',
      prop: 'arrowSize',
      initialValue: 7,
      libraryValue: 7,
      min: 5,
      max: 12,
    },

    {
      type: 'number',
      prop: 'arrowRadius',
      initialValue: 0,
      libraryValue: 0,
      min: 0,
      max: 10,
    },
  ],
};

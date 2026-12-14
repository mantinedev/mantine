import { Button, Drawer, DrawerProps } from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import { MantineDemo } from '@mantinex/demo';

const code = `
import { Button, Drawer } from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';

function Demo() {
  const [opened, { open, close }] = useDisclosure(false);

  return (
    <>
      <Drawer{{props}} opened={opened} onClose={close} position="bottom" title="Drag handle position" withHandle>
        Drag the handle down to close the drawer.
      </Drawer>

      <Button variant="default" onClick={open}>Open Drawer</Button>
    </>
  );
}
`;

function Demo(props: Pick<DrawerProps, 'dragHandlePosition'>) {
  const [opened, { open, close }] = useDisclosure(false);

  return (
    <>
      <Drawer
        {...props}
        opened={opened}
        onClose={close}
        position="bottom"
        title="Drag handle position"
        withHandle
      >
        Drag the handle down to close the drawer.
      </Drawer>

      <Button variant="default" onClick={open}>
        Open Drawer
      </Button>
    </>
  );
}

export const dragHandlePosition: MantineDemo = {
  type: 'configurator',
  code,
  component: Demo,
  centered: true,
  controls: [
    {
      type: 'segmented',
      prop: 'dragHandlePosition',
      data: ['inside', 'outside'],
      initialValue: 'inside',
      libraryValue: '__',
    },
  ],
};

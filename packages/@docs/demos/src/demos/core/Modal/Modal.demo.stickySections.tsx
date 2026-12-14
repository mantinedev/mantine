import { Button, Group, Modal, ScrollArea, Text } from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import { MantineDemo } from '@mantinex/demo';

const code = `
import { useDisclosure } from '@mantine/hooks';
import { Modal, Button, Group, ScrollArea, Text } from '@mantine/core';

function Demo() {
  const [opened, { open, close }] = useDisclosure(false);

  return (
    <>
      <Modal.Root opened={opened} onClose={close} scrollAreaComponent={ScrollArea.Autosize}>
        <Modal.Overlay />
        <Modal.Content>
          <Modal.Header>
            <Modal.Title>Terms of service</Modal.Title>
            <Modal.CloseButton />
          </Modal.Header>

          <Modal.Body>
            {Array.from({ length: 20 }).map((_, index) => (
              <Text key={index} mb="md">
                Scroll the body to see that the header stays pinned to the top and the footer
                stays pinned to the bottom.
              </Text>
            ))}
          </Modal.Body>

          <Modal.Footer>
            <Group justify="flex-end" w="100%">
              <Button variant="default" onClick={close}>
                Decline
              </Button>
              <Button onClick={close}>Accept</Button>
            </Group>
          </Modal.Footer>
        </Modal.Content>
      </Modal.Root>

      <Button variant="default" onClick={open}>
        Open modal
      </Button>
    </>
  );
}
`;

function Demo() {
  const [opened, { open, close }] = useDisclosure(false);

  return (
    <>
      <Modal.Root opened={opened} onClose={close} scrollAreaComponent={ScrollArea.Autosize}>
        <Modal.Overlay />
        <Modal.Content>
          <Modal.Header>
            <Modal.Title>Terms of service</Modal.Title>
            <Modal.CloseButton />
          </Modal.Header>

          <Modal.Body>
            {Array.from({ length: 20 }).map((_, index) => (
              <Text key={index} mb="md">
                Scroll the body to see that the header stays pinned to the top and the footer stays
                pinned to the bottom.
              </Text>
            ))}
          </Modal.Body>

          <Modal.Footer>
            <Group justify="flex-end" w="100%">
              <Button variant="default" onClick={close}>
                Decline
              </Button>
              <Button onClick={close}>Accept</Button>
            </Group>
          </Modal.Footer>
        </Modal.Content>
      </Modal.Root>

      <Button variant="default" onClick={open}>
        Open modal
      </Button>
    </>
  );
}

export const stickySections: MantineDemo = {
  type: 'code',
  code,
  centered: true,
  component: Demo,
};

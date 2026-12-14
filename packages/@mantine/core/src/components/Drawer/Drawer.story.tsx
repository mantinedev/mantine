import { useEffect, useRef, useState } from 'react';
import { useDisclosure } from '@mantine/hooks';
import { MantineThemeProvider } from '../../core';
import { AngleSlider } from '../AngleSlider';
import { Button } from '../Button';
import { ColorPicker } from '../ColorPicker';
import { ColorWheel } from '../ColorWheel';
import { CompareSlider } from '../CompareSlider';
import { Group } from '../Group';
import { Modal, useModal, useModalsStack } from '../Modal';
import { ScrollArea } from '../ScrollArea';
import { RangeSlider, Slider } from '../Slider';
import { Stack as MantineStack } from '../Stack';
import { Tabs } from '../Tabs';
import { Drawer } from './Drawer';
import { useDrawer } from './use-drawer';
import { useDrawerStackContext } from './use-drawer-stack-context';

export default { title: 'Drawer' };

const lorem =
  'Lorem ipsum dolor sit amet consectetur adipisicing elit. Illum tenetur, atque animi ducimus tempora iste distinctio harum nostrum eos tempore voluptatem, voluptas dolorem eveniet fugiat pariatur! Repellendus minus nulla non?';
const content = Array(20)
  .fill(0)
  .map((_, index) => (
    <p key={index} style={{ margin: 0 }}>
      {lorem}
    </p>
  ));

export function Usage() {
  const [opened, { open, close }] = useDisclosure(true);
  return (
    <div style={{ padding: 40 }}>
      <Button onClick={open}>Open modal</Button>
      {content}
      <Button onClick={open}>Open modal</Button>
      <Drawer opened={opened} onClose={close} title="Just a Drawer" size="md" zIndex={73812}>
        <input data-autofocus />
      </Drawer>
    </div>
  );
}

export function FullScreen() {
  return (
    <div style={{ padding: 40 }}>
      <Drawer opened onClose={() => {}} title="Just a Drawer" fullScreen>
        Full screen drawer
      </Drawer>
    </div>
  );
}

export function FullScreenBelow() {
  return (
    <div style={{ padding: 40 }}>
      <Drawer opened onClose={() => {}} title="Just a Drawer" size="md" fullScreenBelow="md">
        Full screen below md breakpoint, resize the viewport to see the change
      </Drawer>
    </div>
  );
}

export function FullScreenBelowBottom() {
  return (
    <div style={{ padding: 40 }}>
      <Drawer
        opened
        onClose={() => {}}
        title="Just a Drawer"
        position="bottom"
        size="md"
        fullScreenBelow="md"
      >
        Full screen below md breakpoint, resize the viewport to see the change
      </Drawer>
    </div>
  );
}

export function ScrollbarWithOffset() {
  const [opened, { open, close }] = useDisclosure(true);
  return (
    <div style={{ padding: 40 }}>
      <Button onClick={open}>Open modal</Button>
      <Button onClick={open}>Open modal</Button>
      <Drawer
        opened={opened}
        onClose={close}
        title="Just a Drawer"
        size="md"
        scrollAreaComponent={ScrollArea.Autosize}
        offset={8}
        radius="md"
      >
        {content}
      </Drawer>
    </div>
  );
}

export function FloatingVariant() {
  const [opened, { open, close }] = useDisclosure(true);
  return (
    <div style={{ padding: 40 }}>
      <Button onClick={open}>Open modal</Button>
      {content}
      <Button onClick={open}>Open modal</Button>
      <Drawer
        opened={opened}
        onClose={close}
        title="Just a Drawer"
        size="md"
        zIndex={73812}
        radius="md"
        offset={8}
        position="right"
      >
        <input data-autofocus />
      </Drawer>
    </div>
  );
}

export function WithTabs() {
  const [opened, { open, close }] = useDisclosure(true);
  return (
    <div style={{ padding: 40 }}>
      <Button onClick={open}>Open drawer</Button>
      <Drawer opened={opened} onClose={close} title="Just a Drawer" zIndex={73812}>
        <Tabs defaultValue="comment">
          <Tabs.List>
            <Tabs.Tab value="comment">Comment</Tabs.Tab>
            <Tabs.Tab value="task">Task</Tabs.Tab>
          </Tabs.List>

          <Tabs.Panel value="comment">
            <input />
          </Tabs.Panel>

          <Tabs.Panel value="task">
            <input />
          </Tabs.Panel>
        </Tabs>
      </Drawer>
    </div>
  );
}

export function Unstyled() {
  const [opened, { open, close }] = useDisclosure(true);
  return (
    <div style={{ padding: 40 }}>
      <Button onClick={open}>Open modal</Button>
      {content}
      <Button onClick={open}>Open modal</Button>
      <Drawer
        opened={opened}
        onClose={close}
        title="Just a Drawer"
        size="md"
        zIndex={73812}
        unstyled
      >
        <input data-autofocus />
      </Drawer>
    </div>
  );
}

export function CustomTransition() {
  const [opened, { open, close }] = useDisclosure(false);
  return (
    <div style={{ padding: 40 }}>
      <Button onClick={open}>Open modal</Button>
      {content}
      <Button onClick={open}>Open modal</Button>
      <Drawer
        opened={opened}
        onClose={close}
        title="Just a Drawer"
        size="md"
        transitionProps={{ transition: 'fade', duration: 200 }}
        overlayProps={{ blur: 10 }}
      >
        Drawer with some content
      </Drawer>
    </div>
  );
}

export function WithScroll() {
  return (
    <div style={{ padding: 40 }}>
      <Drawer opened onClose={() => {}} title="Just a Drawer" size="md">
        {content}
      </Drawer>
    </div>
  );
}

export function AutosizeScrollarea() {
  return (
    <div style={{ padding: 40 }}>
      <Drawer
        opened
        onClose={() => {}}
        title="Just a Drawer"
        size="md"
        scrollAreaComponent={ScrollArea.Autosize}
      >
        {content}
      </Drawer>
    </div>
  );
}

type StackPosition = 'left' | 'right' | 'top' | 'bottom';

export function SnapScrollExtent() {
  const [opened, { open, close }] = useDisclosure(false);
  const [position, setPosition] = useState<StackPosition>('bottom');
  const [customScroll, setCustomScroll] = useState(false);

  return (
    <>
      <label>
        <input
          type="checkbox"
          checked={customScroll}
          onChange={(event) => setCustomScroll(event.currentTarget.checked)}
        />
        Use ScrollArea.Autosize
      </label>
      <Group>
        {(['left', 'right', 'top', 'bottom'] as const).map((edge) => (
          <Button
            key={edge}
            onClick={() => {
              setPosition(edge);
              open();
            }}
          >
            Open {edge}
          </Button>
        ))}
      </Group>
      <Drawer
        opened={opened}
        onClose={close}
        position={position}
        title="Partial snap"
        size="auto"
        offset={16}
        snapPoints={[0.2, 0.5]}
        scrollAreaComponent={customScroll ? ScrollArea.Autosize : undefined}
        withHandle
        dragHandlePosition="inside"
      >
        <MantineStack w="110vw" h="110vh" justify="space-between" align="flex-end">
          <span style={{ alignSelf: 'flex-start' }}>Beginning of content</span>
          <Button onClick={close}>End of content</Button>
        </MantineStack>
      </Drawer>
    </>
  );
}

interface StackDemoProps {
  position?: StackPosition;
  sizes?: [string, string, string];
  offset?: number;
  radius?: string;
}

function StackDemo({ position, sizes = ['md', 'md', 'md'], offset, radius }: StackDemoProps) {
  const stack = useModalsStack(['first', 'second', 'third']);
  const shared = { position, offset, radius, overlayProps: { blur: 3 } };

  return (
    <div style={{ padding: 40 }}>
      <Button onClick={() => stack.open('first')}>Open drawer</Button>
      <Drawer.Stack>
        <Drawer {...stack.register('first')} {...shared} size={sizes[0]} title="First drawer">
          First drawer
          {content}
          <Button onClick={() => stack.open('second')} fullWidth mt="md">
            Open second drawer
          </Button>
        </Drawer>

        <Drawer {...stack.register('second')} {...shared} size={sizes[1]} title="Second drawer">
          Second drawer
          <Button onClick={() => stack.open('third')} fullWidth mt="md">
            Open third drawer
          </Button>
        </Drawer>

        <Drawer {...stack.register('third')} {...shared} size={sizes[2]} title="Third drawer">
          Third drawer
          <Button onClick={() => stack.closeAll()} fullWidth mt="md">
            Close all
          </Button>
        </Drawer>
      </Drawer.Stack>
    </div>
  );
}

export function Stack() {
  return <StackDemo />;
}

export function StackRight() {
  return <StackDemo position="right" />;
}

export function StackBottom() {
  return <StackDemo position="bottom" />;
}

export function StackTop() {
  return <StackDemo position="top" />;
}

export function StackMixedSizes() {
  return <StackDemo sizes={['xl', 'md', 'sm']} />;
}

export function StackFloating() {
  return <StackDemo offset={16} radius="md" />;
}

export function StackWithOffset() {
  return <StackDemo offset={5} radius="md" />;
}

function Timer() {
  const [seconds, setSeconds] = useState(0);
  useEffect(() => {
    const interval = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(interval);
  }, []);
  return (
    <div style={{ padding: 10, background: 'rgba(0,0,0,0.05)', borderRadius: 4 }}>
      Timer running: {seconds}s
    </div>
  );
}

export function KeepMountedMode() {
  const [displayNoneOpened, setDisplayNoneOpened] = useState(false);
  const [activityOpened, setActivityOpened] = useState(false);
  const refDisplayNone = useRef<HTMLInputElement>(null);
  const refActivity = useRef<HTMLInputElement>(null);
  const [refDisplayNoneVal, setRefDisplayNoneVal] = useState<string>('null');
  const [refActivityVal, setRefActivityVal] = useState<string>('null');

  useEffect(() => {
    const interval = setInterval(() => {
      setRefDisplayNoneVal(refDisplayNone.current ? 'active input ref' : 'null');
      setRefActivityVal(refActivity.current ? 'active input ref' : 'null');
    }, 100);
    return () => clearInterval(interval);
  }, []);

  return (
    <div style={{ padding: 40, maxWidth: 600 }}>
      <h3>keepMountedMode="display-none"</h3>
      <p style={{ fontSize: 13, color: 'gray' }}>
        Timer keeps running and refs remain active when the drawer is closed.
      </p>
      <Button onClick={() => setDisplayNoneOpened(true)}>Open display-none Drawer</Button>
      <div style={{ marginTop: 10, fontSize: 14 }}>
        <strong>Current ref state:</strong> {refDisplayNoneVal}
      </div>

      <Drawer
        opened={displayNoneOpened}
        onClose={() => setDisplayNoneOpened(false)}
        title="keepMountedMode='display-none'"
        keepMounted
        keepMountedMode="display-none"
      >
        <MantineStack>
          <Timer />
          <input ref={refDisplayNone} placeholder="Type here..." />
        </MantineStack>
      </Drawer>

      <hr style={{ margin: '40px 0', border: 'none', borderTop: '1px solid #ccc' }} />

      <h3>keepMountedMode="activity" (default)</h3>
      <p style={{ fontSize: 13, color: 'gray' }}>
        Timer pauses/resets and refs are set to null when the drawer is closed.
      </p>
      <Button onClick={() => setActivityOpened(true)}>Open activity Drawer</Button>
      <div style={{ marginTop: 10, fontSize: 14 }}>
        <strong>Current ref state:</strong> {refActivityVal}
      </div>

      <Drawer
        opened={activityOpened}
        onClose={() => setActivityOpened(false)}
        title="keepMountedMode='activity'"
        keepMounted
        keepMountedMode="activity"
      >
        <MantineStack>
          <Timer />
          <input ref={refActivity} placeholder="Type here..." />
        </MantineStack>
      </Drawer>
    </div>
  );
}

function SharedStackDrawers() {
  const [first, firstHandlers] = useDisclosure(false);
  const [second, secondHandlers] = useDisclosure(false);
  const [third, thirdHandlers] = useDisclosure(false);
  const [modal, modalHandlers] = useDisclosure(false);
  const stack = useDrawerStackContext();

  return (
    <div style={{ padding: 40 }}>
      <Button onClick={firstHandlers.open}>Open drawer</Button>
      <p>Opened drawers: {stack.stack.length}</p>

      <Drawer
        opened={first}
        onClose={firstHandlers.close}
        title="First drawer"
        overlayProps={{ blur: 3 }}
      >
        First drawer
        {content}
        <Button onClick={secondHandlers.open} fullWidth mt="md">
          Open second drawer
        </Button>
      </Drawer>

      <Drawer opened={second} onClose={secondHandlers.close} title="Second drawer">
        Second drawer
        <Button onClick={thirdHandlers.open} fullWidth mt="md">
          Open third drawer
        </Button>
        <Button onClick={modalHandlers.open} variant="default" fullWidth mt="md">
          Open modal (separate stack)
        </Button>
      </Drawer>

      <Drawer opened={third} onClose={thirdHandlers.close} title="Third drawer" position="right">
        Third drawer
        <Button onClick={stack.closeAll} fullWidth mt="md">
          Close all
        </Button>
      </Drawer>

      <Modal opened={modal} onClose={modalHandlers.close} title="Modal above drawers" centered>
        Modals and drawers are stacked separately, this modal is not a part of the drawers stack.
      </Modal>
    </div>
  );
}

export function ThemeOverlayStack() {
  return (
    <MantineThemeProvider theme={{ overlayStack: true }}>
      <SharedStackDrawers />
    </MantineThemeProvider>
  );
}

export function SwipeWithSlider() {
  const [opened, { open, close }] = useDisclosure(true);

  return (
    <div style={{ padding: 40 }}>
      <Button onClick={open}>Open drawer</Button>
      <Drawer opened={opened} onClose={close} position="left" title="Swipe with sliders">
        <MantineStack>
          <p data-testid="plain-content" style={{ margin: 0 }}>
            Swipe this text to the left to close the drawer. Dragging sliders below must not move
            the drawer.
          </p>
          <Slider defaultValue={80} />
          <RangeSlider defaultValue={[20, 80]} />
          <ColorPicker />
        </MantineStack>
      </Drawer>
    </div>
  );
}

export function SwipeWithDragWidgets() {
  const [opened, { open, close }] = useDisclosure(true);

  return (
    <div style={{ padding: 40 }}>
      <Button onClick={open}>Open drawer</Button>
      <Drawer opened={opened} onClose={close} position="left" title="Swipe with drag widgets">
        <MantineStack>
          <p data-testid="plain-content" style={{ margin: 0 }}>
            Swipe this text to the left to close the drawer. Dragging the widgets below must not
            move the drawer.
          </p>
          <AngleSlider defaultValue={90} size={120} data-testid="angle-slider" />
          <ColorWheel defaultValue={120} data-testid="color-wheel" />
          <CompareSlider
            data-testid="compare-slider"
            h={160}
            before={<div style={{ height: '100%', background: 'var(--mantine-color-blue-3)' }} />}
            after={<div style={{ height: '100%', background: 'var(--mantine-color-red-3)' }} />}
          />
        </MantineStack>
      </Drawer>
    </div>
  );
}

export function AutoSize() {
  const [opened, setOpened] = useState(false);
  const [position, setPosition] = useState<'bottom' | 'top' | 'left' | 'right'>('bottom');
  return (
    <div style={{ padding: 40 }}>
      <Group>
        {(['bottom', 'top', 'left', 'right'] as const).map((item) => (
          <Button
            key={item}
            variant={position === item ? 'filled' : 'default'}
            onClick={() => setPosition(item)}
          >
            {item}
          </Button>
        ))}
        <Button onClick={() => setOpened(true)}>Open auto size drawer</Button>
      </Group>
      <Drawer
        opened={opened}
        onClose={() => setOpened(false)}
        position={position}
        size="auto"
        withHandle
        title="Auto size"
      >
        <div style={{ width: 240, height: 180, background: 'var(--mantine-color-default-hover)' }}>
          Content sized 240x180
        </div>
      </Drawer>
    </div>
  );
}

function UseDrawerCounter() {
  const [count, setCount] = useState(0);
  const drawer = useDrawer({
    title: `Count: ${count}`,
    position: 'right',
    children: (
      <MantineStack>
        <div>Count inside drawer: {count}</div>
        <Button onClick={() => setCount((c) => c + 1)}>Increment from drawer</Button>
        <UseDrawerNested />
      </MantineStack>
    ),
  });

  return (
    <MantineStack align="flex-start">
      <Button onClick={() => drawer.open()}>Open managed drawer</Button>
      <Button variant="default" onClick={() => drawer.open({ position: 'bottom', size: 'auto' })}>
        Open at the bottom with auto size
      </Button>
      <Button variant="default" onClick={() => setCount((c) => c + 1)}>
        Increment outside ({count})
      </Button>
    </MantineStack>
  );
}

function UseDrawerNested() {
  const drawer = useDrawer({ title: 'Nested', children: 'Nested managed drawer', size: 'xs' });
  return (
    <Button variant="default" onClick={() => drawer.open()}>
      Open nested drawer
    </Button>
  );
}

export function UseDrawerHook() {
  return (
    <div style={{ padding: 40 }}>
      <UseDrawerCounter />
    </div>
  );
}

export function UseDrawerSharedStack() {
  const [opened, { open, close }] = useDisclosure(false);
  return (
    <MantineThemeProvider theme={{ overlayStack: true }}>
      <Drawer.Outlet />
      <div style={{ padding: 40 }}>
        <MantineStack align="flex-start">
          <Button onClick={open}>Open regular drawer</Button>
          <UseDrawerNested />
        </MantineStack>
        <Drawer opened={opened} onClose={close} title="Regular drawer">
          <UseDrawerNested />
        </Drawer>
      </div>
    </MantineThemeProvider>
  );
}

function InlineModalButton() {
  const [opened, { open, close }] = useDisclosure(false);
  return (
    <>
      <Button variant="default" onClick={open}>
        Open inline modal
      </Button>
      <Modal opened={opened} onClose={close} title="Inline modal">
        Inline modal rendered in managed drawer content
      </Modal>
    </>
  );
}

export function UseDrawerWithModal() {
  const confirm = useModal({ title: 'Confirm', children: 'Managed modal opened from a drawer' });
  const drawer = useDrawer({
    title: 'Managed drawer',
    position: 'right',
    children: (
      <MantineStack>
        <Button onClick={() => confirm.open()}>Open managed modal</Button>
        <InlineModalButton />
      </MantineStack>
    ),
  });

  return (
    <div style={{ padding: 40 }}>
      <Button onClick={() => drawer.open()}>Open managed drawer</Button>
    </div>
  );
}

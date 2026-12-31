import { act, fireEvent, screen } from '@testing-library/react';
import { render } from '@mantine-tests/core';
import { HoverCard } from '../../components/HoverCard';
import { Menu } from '../../components/Menu';
import { Tooltip } from '../../components/Tooltip';

const transitionProps = { duration: 100 };

const cases = [
  {
    name: 'Tooltip with interactive prop',
    element: (
      <Tooltip interactive label="test-floating" transitionProps={transitionProps}>
        <button type="button">test-target</button>
      </Tooltip>
    ),
  },
  {
    name: 'HoverCard with interactive prop',
    element: (
      <HoverCard interactive transitionProps={transitionProps}>
        <HoverCard.Target>
          <button type="button">test-target</button>
        </HoverCard.Target>
        <HoverCard.Dropdown>test-floating</HoverCard.Dropdown>
      </HoverCard>
    ),
  },
  {
    name: 'Menu.Sub with safeAreaPolygon prop',
    element: (
      <Menu opened transitionProps={{ duration: 0 }} withinPortal={false}>
        <Menu.Target>
          <button type="button">menu</button>
        </Menu.Target>
        <Menu.Dropdown>
          <Menu.Sub safeAreaPolygon transitionProps={transitionProps}>
            <Menu.Sub.Target>
              <Menu.Sub.Item>test-target</Menu.Sub.Item>
            </Menu.Sub.Target>
            <Menu.Sub.Dropdown>test-floating</Menu.Sub.Dropdown>
          </Menu.Sub>
        </Menu.Dropdown>
      </Menu>
    ),
  },
];

const getTarget = () => screen.getByText('test-target').closest('button')!;

async function settle() {
  for (let i = 0; i < 10; i += 1) {
    await act(async () => {
      jest.advanceTimersByTime(100);
    });
  }
}

function enterTarget() {
  fireEvent.pointerEnter(getTarget(), { pointerType: 'mouse' });
  fireEvent.mouseEnter(getTarget());
}

function leaveTarget() {
  fireEvent.mouseLeave(getTarget(), { clientX: 500, clientY: 500 });
  fireEvent.mouseMove(document.body, { clientX: 510, clientY: 510 });
}

describe('@mantine/core/get-safe-polygon', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.restoreAllMocks();
    jest.useRealTimers();
  });

  it.each(cases)('$name: opens when the target is hovered', async ({ element }) => {
    render(element, undefined, { env: 'default' });
    await settle();
    enterTarget();
    await settle();
    expect(screen.getByText('test-floating')).toBeInTheDocument();
  });

  it.each(cases)(
    '$name: closes when the pointer leaves before the floating element is mounted',
    async ({ element }) => {
      render(element, undefined, { env: 'default' });
      await settle();
      enterTarget();
      expect(screen.queryByText('test-floating')).not.toBeInTheDocument();
      leaveTarget();
      await settle();
      expect(screen.queryByText('test-floating')).not.toBeInTheDocument();
    }
  );

  it('HoverCard: closes when the pointer reaches the dropdown during closeDelay and leaves it through the gap', async () => {
    const rects: Record<string, DOMRect> = {
      'test-target': new DOMRect(100, 100, 100, 40),
      'test-floating': new DOMRect(100, 148, 200, 100),
    };

    jest.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function getRect(
      this: HTMLElement
    ) {
      return rects[this.textContent!] || new DOMRect(0, 0, 1000, 1000);
    });

    render(
      <HoverCard interactive closeDelay={300} transitionProps={transitionProps}>
        <HoverCard.Target>
          <button type="button">test-target</button>
        </HoverCard.Target>
        <HoverCard.Dropdown>test-floating</HoverCard.Dropdown>
      </HoverCard>,
      undefined,
      { env: 'default' }
    );

    await settle();
    enterTarget();
    fireEvent.mouseLeave(getTarget(), { clientX: 150, clientY: 141 });
    await act(async () => {
      jest.advanceTimersByTime(100);
    });

    const dropdown = screen.getByText('test-floating');
    fireEvent.mouseEnter(dropdown);
    fireEvent.mouseMove(dropdown, { clientX: 150, clientY: 160 });
    await settle();
    expect(screen.getByText('test-floating')).toBeInTheDocument();

    fireEvent.mouseLeave(dropdown, { clientX: 150, clientY: 144 });
    fireEvent.mouseMove(document.body, { clientX: 150, clientY: 144 });
    fireEvent.mouseMove(document.body, { clientX: 700, clientY: 700 });
    await settle();
    expect(screen.queryByText('test-floating')).not.toBeInTheDocument();
  });

  it('Menu.Sub: does not call onChange when the pointer leaves before openDelay passes', async () => {
    const onChange = jest.fn();

    render(
      <Menu opened transitionProps={{ duration: 0 }} withinPortal={false}>
        <Menu.Target>
          <button type="button">menu</button>
        </Menu.Target>
        <Menu.Dropdown>
          <Menu.Sub openDelay={200} onChange={onChange}>
            <Menu.Sub.Target>
              <Menu.Sub.Item>test-target</Menu.Sub.Item>
            </Menu.Sub.Target>
            <Menu.Sub.Dropdown>test-floating</Menu.Sub.Dropdown>
          </Menu.Sub>
        </Menu.Dropdown>
      </Menu>,
      undefined,
      { env: 'default' }
    );

    await settle();
    enterTarget();
    leaveTarget();
    await settle();
    expect(onChange).not.toHaveBeenCalled();
  });
});

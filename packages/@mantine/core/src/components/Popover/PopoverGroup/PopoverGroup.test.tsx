import { useState } from 'react';
import { act } from '@testing-library/react';
import { render, screen, userEvent } from '@mantine-tests/core';
import { Popover } from '../Popover';

function Member({ name, children, ...props }: Popover.Props & { name: string }) {
  return (
    <Popover closeOnClickOutside={false} transitionProps={{ duration: 0 }} {...props}>
      <Popover.Target>
        <button type="button">{name}</button>
      </Popover.Target>
      <Popover.Dropdown>{children || name}</Popover.Dropdown>
    </Popover>
  );
}

describe('@mantine/core/Popover.Group', () => {
  it('keeps focus on a sibling activated with Space when outside keydown dismisses the first dropdown', async () => {
    render(
      <Popover.Group>
        <Member name="First" returnFocus closeOnClickOutside clickOutsideEvents={['keydown']} />
        <Member name="Second" />
      </Popover.Group>
    );
    await userEvent.click(screen.getByRole('button', { name: 'First' }));
    await userEvent.tab();
    await userEvent.keyboard(' ');
    expect(screen.queryByRole('dialog', { name: 'First' })).not.toBeInTheDocument();
    expect(screen.getByRole('dialog', { name: 'Second' })).toBeInTheDocument();
    await act(() => new Promise((resolve) => setTimeout(resolve, 25)));
    expect(screen.getByRole('button', { name: 'Second' })).toHaveFocus();
  });

  it('closes the previous sibling without outside press or stealing focus', async () => {
    const onClose = jest.fn();
    render(
      <Popover.Group>
        <Member name="First" returnFocus onClose={onClose} />
        <Member name="Second" />
      </Popover.Group>
    );

    await userEvent.click(screen.getByRole('button', { name: 'First' }));
    await userEvent.tab();
    await userEvent.keyboard('{Enter}');
    expect(screen.queryByRole('dialog', { name: 'First' })).not.toBeInTheDocument();
    expect(screen.getByRole('dialog', { name: 'Second' })).toBeInTheDocument();
    expect(onClose).toHaveBeenCalledTimes(1);
    await act(() => new Promise((resolve) => setTimeout(resolve, 25)));
    expect(screen.getByRole('button', { name: 'Second' })).toHaveFocus();
  });

  it('requests a controlled close when another member opens on hover', async () => {
    function HoverMember({ name }: { name: string }) {
      const [opened, setOpened] = useState(false);
      return (
        <Popover opened={opened} onChange={setOpened}>
          <Popover.Target>
            <button type="button" onMouseEnter={() => setOpened(true)}>
              {name}
            </button>
          </Popover.Target>
          <Popover.Dropdown>{name}</Popover.Dropdown>
        </Popover>
      );
    }
    render(
      <Popover.Group>
        <HoverMember name="First" />
        <HoverMember name="Second" />
      </Popover.Group>
    );
    await userEvent.hover(screen.getByRole('button', { name: 'First' }));
    expect(screen.getByRole('dialog', { name: 'First' })).toBeInTheDocument();
    await userEvent.hover(screen.getByRole('button', { name: 'Second' }));
    expect(screen.queryByRole('dialog', { name: 'First' })).not.toBeInTheDocument();
    expect(screen.getByRole('dialog', { name: 'Second' })).toBeInTheDocument();
  });

  it('isolates nested popovers and independent groups', async () => {
    render(
      <>
        <Popover.Group>
          <Member name="Parent" defaultOpened>
            <Member name="Child" />
          </Member>
          <Member name="Sibling" />
        </Popover.Group>
        <Popover.Group>
          <Member name="Independent" defaultOpened />
        </Popover.Group>
      </>
    );
    await userEvent.click(screen.getByRole('button', { name: 'Child' }));
    expect(screen.getByRole('dialog', { name: 'Child' })).toBeInTheDocument();
    expect(screen.getByRole('dialog', { name: 'Parent' })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Sibling' }));
    expect(screen.queryByRole('dialog', { name: 'Parent' })).not.toBeInTheDocument();
    expect(screen.getByRole('dialog', { name: 'Independent' })).toBeInTheDocument();
  });
});

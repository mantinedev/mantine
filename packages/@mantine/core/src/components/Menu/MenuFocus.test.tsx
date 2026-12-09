import { useRef, useState } from 'react';
import { waitFor } from '@testing-library/react';
import { renderWithAct, screen, userEvent } from '@mantine-tests/core';
import { Modal } from '../Modal';
import { Menu } from './Menu';

function Fixture({ focusParent }: { focusParent: boolean }) {
  const [opened, setOpened] = useState(false);
  const search = useRef<HTMLInputElement>(null);

  return (
    <>
      <Menu defaultOpened closeOnClickOutside={false} trapFocus={false}>
        <Menu.Target>
          <button type="button">Commands</button>
        </Menu.Target>
        <Menu.Dropdown>
          <Menu.Search aria-label="Search commands" ref={search} />
          <Menu withinPortal={false}>
            <Menu.Target>
              <button type="button">Actions</button>
            </Menu.Target>
            <Menu.Dropdown>
              <Menu.Item
                onClick={() => {
                  if (focusParent) {
                    search.current?.focus();
                  }
                  setOpened(true);
                }}
              >
                Rename
              </Menu.Item>
            </Menu.Dropdown>
          </Menu>
        </Menu.Dropdown>
      </Menu>
      <Modal opened={opened} onClose={() => setOpened(false)} title="Rename dialog">
        <button type="button" onClick={() => setOpened(false)}>
          Save
        </button>
      </Modal>
    </>
  );
}

describe('@mantine/core/Menu item focus return', () => {
  it.each([false, true])(
    'restores focus after an item opens a modal (explicit parent focus: %s)',
    async (focusParent) => {
      await renderWithAct(<Fixture focusParent={focusParent} />);
      const target = screen.getByRole('button', { name: 'Actions' });
      await userEvent.click(target);
      await userEvent.click(screen.getByRole('menuitem', { name: 'Rename' }));
      const dialog = screen.getByRole('dialog', { name: 'Rename dialog' });
      await waitFor(() => expect(dialog).toContainElement(document.activeElement as HTMLElement));
      await userEvent.click(screen.getByRole('button', { name: 'Save' }));
      const expected = focusParent
        ? screen.getByRole('searchbox', { name: 'Search commands' })
        : target;
      await waitFor(() => expect(expected).toHaveFocus());
    }
  );
});

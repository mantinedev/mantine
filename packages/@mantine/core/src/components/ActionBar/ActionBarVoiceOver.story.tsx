import { useState } from 'react';
import { VoiceOverStart } from '../../../../../../.storybook/VoiceOverStart';
import { Menu } from '../Menu';
import { Modal } from '../Modal';
import { ActionBar } from './ActionBar';

export default { title: 'VoiceOver/ActionBar' };

export function Counting() {
  const [count, setCount] = useState(0);
  return (
    <>
      <VoiceOverStart />
      <button onClick={() => setCount(count + 1)}>Select another row</button>
      <ActionBar
        opened={count > 0}
        announcement={`${count} selected, bulk actions available`}
        aria-label="Selected rows"
        onClose={() => setCount(0)}
        closeOnEscape
        withinPortal={false}
        keepMounted
      >
        <button>Move rows</button>
        <ActionBar.Divider />
        <ActionBar.CloseButton aria-label="Clear selection" />
      </ActionBar>
      <input aria-label="After" readOnly />
    </>
  );
}

export function Defaults() {
  const [opened, setOpened] = useState(false);
  return (
    <>
      <VoiceOverStart />
      <button onClick={() => setOpened(true)}>Edit tasks</button>
      <ActionBar opened={opened} onClose={() => setOpened(false)}>
        <button>Archive tasks</button>
        <ActionBar.CloseButton />
      </ActionBar>
      <input aria-label="After" readOnly />
    </>
  );
}

export function Layers() {
  const [opened, setOpened] = useState(false);
  const [modal, setModal] = useState(false);
  return (
    <>
      <VoiceOverStart />
      <button onClick={() => setOpened(true)}>Select drafts</button>
      <ActionBar
        opened={opened}
        aria-label="Drafts"
        onClose={() => setOpened(false)}
        closeOnEscape
        withinPortal={false}
      >
        <Menu>
          <Menu.Target>
            <button>More actions</button>
          </Menu.Target>
          <Menu.Dropdown>
            <Menu.Item>Share draft</Menu.Item>
            <Menu.Item>Copy draft</Menu.Item>
          </Menu.Dropdown>
        </Menu>
        <button onClick={() => setModal(true)}>Review drafts</button>
      </ActionBar>
      <Modal title="Review selected drafts" opened={modal} onClose={() => setModal(false)}>
        <button data-autofocus>Approve drafts</button>
      </Modal>
      <input aria-label="After" readOnly />
    </>
  );
}

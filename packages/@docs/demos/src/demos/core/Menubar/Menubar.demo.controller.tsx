import { useRef } from 'react';
import { Button, Menu, Menubar, Stack, Textarea, useMenubar } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';

const code = `
import { useRef } from 'react';
import { Button, Menu, Menubar, Stack, Textarea, useMenubar } from '@mantine/core';

function Demo() {
  const controller = useMenubar();
  const editor = useRef<HTMLTextAreaElement>(null);

  function insertSymbol(symbol: string) {
    const input = editor.current!;
    input.setRangeText(symbol, input.selectionStart, input.selectionEnd, 'end');
    input.focus();
  }

  function openSymbols() {
    controller.openMenu(1);
    controller.focusMenuItem(1, 'first');
  }

  return (
    <Stack gap="xs">
      <Menubar aria-label="Editor menu" controller={controller}>
        <Menubar.Menu width={160}>
          <Menubar.Target>Edit</Menubar.Target>
          <Menubar.Dropdown>
            <Menu.Item onClick={() => editor.current?.select()}>Select all text</Menu.Item>
          </Menubar.Dropdown>
        </Menubar.Menu>
        <Menubar.Menu width={160}>
          <Menubar.Target>Insert</Menubar.Target>
          <Menubar.Dropdown>
            <Menu.Item onClick={() => insertSymbol('©')}>Copyright ©</Menu.Item>
            <Menu.Item onClick={() => insertSymbol('™')}>Trademark ™</Menu.Item>
            <Menu.Item onClick={() => insertSymbol('—')}>Em dash —</Menu.Item>
          </Menubar.Dropdown>
        </Menubar.Menu>
      </Menubar>

      <Textarea ref={editor} label="Draft" placeholder="Write something…" />
      <Button variant="default" onClick={openSymbols} style={{ alignSelf: 'start' }}>
        Insert symbol
      </Button>
    </Stack>
  );
}
`;

function Demo() {
  const controller = useMenubar();
  const editor = useRef<HTMLTextAreaElement>(null);

  function insertSymbol(symbol: string) {
    const input = editor.current!;
    input.setRangeText(symbol, input.selectionStart, input.selectionEnd, 'end');
    input.focus();
  }

  function openSymbols() {
    controller.openMenu(1);
    controller.focusMenuItem(1, 'first');
  }

  return (
    <Stack gap="xs">
      <Menubar aria-label="Editor menu" controller={controller}>
        <Menubar.Menu width={160}>
          <Menubar.Target>Edit</Menubar.Target>
          <Menubar.Dropdown>
            <Menu.Item onClick={() => editor.current?.select()}>Select all text</Menu.Item>
          </Menubar.Dropdown>
        </Menubar.Menu>
        <Menubar.Menu width={160}>
          <Menubar.Target>Insert</Menubar.Target>
          <Menubar.Dropdown>
            <Menu.Item onClick={() => insertSymbol('©')}>Copyright ©</Menu.Item>
            <Menu.Item onClick={() => insertSymbol('™')}>Trademark ™</Menu.Item>
            <Menu.Item onClick={() => insertSymbol('—')}>Em dash —</Menu.Item>
          </Menubar.Dropdown>
        </Menubar.Menu>
      </Menubar>

      <Textarea ref={editor} label="Draft" placeholder="Write something…" />
      <Button variant="default" onClick={openSymbols} style={{ alignSelf: 'start' }}>
        Insert symbol
      </Button>
    </Stack>
  );
}

export const controller: MantineDemo = {
  type: 'code',
  component: Demo,
  code,
};

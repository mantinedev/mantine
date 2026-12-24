import { useState } from 'react';
import { Toolbar } from './Toolbar';

export default { title: 'Toolbar' };

export function Usage() {
  const [formatting, setFormatting] = useState<string[]>([]);
  const [alignment, setAlignment] = useState<string | null>('left');

  return (
    <div style={{ padding: 40 }}>
      <Toolbar>
        <Toolbar.ToggleGroup type="multiple" value={formatting} onChange={setFormatting}>
          <Toolbar.ToggleItem value="bold" aria-label="Bold">
            B
          </Toolbar.ToggleItem>
          <Toolbar.ToggleItem value="italic" aria-label="Italic">
            I
          </Toolbar.ToggleItem>
          <Toolbar.ToggleItem value="underline" aria-label="Underline">
            U
          </Toolbar.ToggleItem>
        </Toolbar.ToggleGroup>

        <Toolbar.Divider />

        <Toolbar.ToggleGroup type="single" value={alignment} onChange={setAlignment}>
          <Toolbar.ToggleItem value="left" aria-label="Align left">
            L
          </Toolbar.ToggleItem>
          <Toolbar.ToggleItem value="center" aria-label="Align center">
            C
          </Toolbar.ToggleItem>
          <Toolbar.ToggleItem value="right" aria-label="Align right">
            R
          </Toolbar.ToggleItem>
        </Toolbar.ToggleGroup>

        <Toolbar.Divider />

        <Toolbar.Toggle
          component="a"
          href="https://mantine.dev"
          target="_blank"
          aria-label="Mantine website"
          autoWidth
        >
          Link
        </Toolbar.Toggle>
      </Toolbar>
    </div>
  );
}

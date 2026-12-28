import { Switch } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';
import classes from './Switch.demo.styles.module.css';

const cssCode = `.root {
  &[data-checked] {
    --switch-color: var(--mantine-color-lime-5);
    --switch-contrast-color: var(--mantine-color-black);
  }
}`;

const code = `
import { Switch } from '@mantine/core';
import classes from './Demo.module.css';

function Demo() {
  return <Switch classNames={classes} size="lg" />;
}
`;

function Demo() {
  return <Switch classNames={classes} size="lg" />;
}

export const styles: MantineDemo = {
  type: 'code',
  component: Demo,
  code: [
    { fileName: 'Demo.module.css', code: cssCode, language: 'scss' },
    { fileName: 'Demo.tsx', code, language: 'tsx' },
  ],
  centered: true,
};

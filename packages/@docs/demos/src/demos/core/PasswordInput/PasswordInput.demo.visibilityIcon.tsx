import { LockIcon, LockOpenIcon } from '@phosphor-icons/react';
import { PasswordInput } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';

const code = `
import { PasswordInput } from '@mantine/core';
import { LockIcon, LockOpenIcon } from '@phosphor-icons/react';

function VisibilityToggleIcon({ reveal }: { reveal: boolean }) {
  const Icon = reveal ? LockOpenIcon : LockIcon;
  return <Icon style={{ width: 'var(--psi-icon-size)', height: 'var(--psi-icon-size)' }} />;
}

function Demo() {
  return (
    <PasswordInput
      maw={320}
      mx="auto"
      label="Change visibility toggle icon"
      placeholder="Change visibility toggle icon"
      defaultValue="secret"
      visibilityToggleIcon={VisibilityToggleIcon}
    />
  );
}
`;

function VisibilityToggleIcon({ reveal }: { reveal: boolean }) {
  const Icon = reveal ? LockOpenIcon : LockIcon;
  return <Icon style={{ width: 'var(--psi-icon-size)', height: 'var(--psi-icon-size)' }} />;
}

function Demo() {
  return (
    <PasswordInput
      maw={320}
      mx="auto"
      label="Change visibility toggle icon"
      placeholder="Change visibility toggle icon"
      defaultValue="secret"
      visibilityToggleIcon={VisibilityToggleIcon}
    />
  );
}

export const visibilityIcon: MantineDemo = {
  type: 'code',
  component: Demo,
  code,
};

import { Persona } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';

function Demo() {
  return (
    <Persona
      name="Vitaly Rtishchev"
      secondaryText="Creator and maintainer of Mantine"
      tertiaryText="Remote, Berlin"
      quaternaryText="Local time 4:32 PM"
      maw={240}
    />
  );
}

const code = `
import { Persona } from '@mantine/core';

function Demo() {
  return (
    <Persona
      name="Vitaly Rtishchev"
      secondaryText="Creator and maintainer of Mantine"
      tertiaryText="Remote, Berlin"
      quaternaryText="Local time 4:32 PM"
      maw={240}
    />
  );
}
`;

export const textLines: MantineDemo = {
  type: 'code',
  component: Demo,
  code,
  centered: true,
};

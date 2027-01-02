import { Persona, PersonaProps } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';

function Wrapper(props: PersonaProps) {
  return (
    <Persona name="Jane Doe" secondaryText="Product designer" textPosition="below" {...props} />
  );
}

const code = `
import { Persona } from '@mantine/core';

function Demo() {
  return (
    <Persona
      name="Jane Doe"
      secondaryText="Product designer"
      textPosition="below"
      {{props}}
    />
  );
}
`;

export const textAlignment: MantineDemo = {
  type: 'configurator',
  component: Wrapper,
  code,
  centered: true,
  controls: [
    {
      prop: 'textAlignment',
      type: 'segmented',
      data: [
        { value: 'start', label: 'Start' },
        { value: 'center', label: 'Center' },
      ],
      initialValue: 'center',
      libraryValue: 'start',
    },
  ],
};

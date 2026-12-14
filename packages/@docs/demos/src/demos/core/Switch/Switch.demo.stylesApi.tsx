import { Switch } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';
import { SwitchStylesApi } from '@docs/styles-api';

const code = `
import { Switch } from '@mantine/core';

function Demo() {
  return <Switch{{props}} label="Switch component" onLabel="ON" offLabel="OFF" description="Switch description" error="Switch error" />;
}
`;

function Demo(props: any) {
  return (
    <Switch
      {...props}
      label="Switch component"
      onLabel="ON"
      offLabel="OFF"
      description="Switch description"
      error="Switch error"
    />
  );
}

export const stylesApi: MantineDemo = {
  type: 'styles-api',
  data: SwitchStylesApi,
  selectors: [
    'root',
    'track',
    'trackLabel',
    'thumb',
    'body',
    'labelWrapper',
    'label',
    'description',
    'error',
  ],
  component: Demo,
  centered: true,
  code,
};

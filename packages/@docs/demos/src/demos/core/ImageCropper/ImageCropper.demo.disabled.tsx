import { ImageCropper } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';

const image = 'https://raw.githubusercontent.com/mantinedev/mantine/master/.demo/images/bg-9.png';

const code = `
import { ImageCropper } from '@mantine/core';

const image = 'https://raw.githubusercontent.com/mantinedev/mantine/master/.demo/images/bg-9.png';

function Demo() {
  return <ImageCropper src={image} maw={360} mx="auto" withControls disabled />;
}
`;

function Demo() {
  return <ImageCropper src={image} maw={360} mx="auto" withControls disabled />;
}

export const disabled: MantineDemo = {
  type: 'code',
  component: Demo,
  code,
};

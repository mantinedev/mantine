import { ImageCropper } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';

const image = 'https://raw.githubusercontent.com/mantinedev/mantine/master/.demo/images/bg-9.png';

const code = `
import { ImageCropper } from '@mantine/core';

function Demo() {
  return <ImageCropper src="${image}" resizable withGrid maw={400} mx="auto" />;
}
`;

function Demo() {
  return <ImageCropper src={image} resizable withGrid maw={400} mx="auto" />;
}

export const resizable: MantineDemo = {
  type: 'code',
  component: Demo,
  code,
};

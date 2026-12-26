import { Tilt } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';
import { Album, albumCode } from '../../../shared/tilt/Album';
import { recordSvg, sleeveSvg } from '../../../shared/tilt/album-art';

const code = `
import { Tilt } from '@mantine/core';
import { Album } from './Album';

function Demo() {
  return (
    <Tilt w={400} maw="100%" my="lg" maxRotate={12} trackWindow>
      <Album />
    </Tilt>
  );
}
`;

function Demo() {
  return (
    <Tilt w={400} maw="100%" my="lg" maxRotate={12} trackWindow>
      <Album />
    </Tilt>
  );
}

export const trackWindow: MantineDemo = {
  type: 'code',
  component: Demo,
  code: [
    { fileName: 'Demo.tsx', code, language: 'tsx' },
    { fileName: 'Album.tsx', code: albumCode, language: 'tsx' },
    { fileName: 'record.svg', code: recordSvg, language: 'html' },
    { fileName: 'sleeve.svg', code: sleeveSvg, language: 'html' },
  ],
  centered: true,
};

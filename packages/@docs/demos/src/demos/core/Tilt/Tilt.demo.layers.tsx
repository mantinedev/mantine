import { Image, Tilt } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';
import { record, recordSvg, sleeve, sleeveSvg } from '../../../shared/tilt/album-art';

const code = `
import { Image, Tilt } from '@mantine/core';
import record from './record.svg';
import sleeve from './sleeve.svg';

function Demo() {
  return (
    <Tilt w={400} maw="100%" my="lg" maxRotate={12} dir="ltr">
      <Tilt.Layer depth={0.2} pos="absolute" top="2%" right={0} w="60%">
        <Image
          src={record}
          alt="Vinyl record"
          draggable={false}
          radius="50%"
          style={{ boxShadow: 'var(--mantine-shadow-md)' }}
        />
      </Tilt.Layer>

      <Tilt.Layer depth={1} w="62.5%">
        <Image
          src={sleeve}
          alt="Parallax by Night Signals"
          draggable={false}
          radius={2}
          style={{ boxShadow: 'var(--mantine-shadow-lg)' }}
        />
      </Tilt.Layer>
    </Tilt>
  );
}
`;

function Demo() {
  return (
    <Tilt w={400} maw="100%" my="lg" maxRotate={12} dir="ltr">
      <Tilt.Layer depth={0.2} pos="absolute" top="2%" right={0} w="60%">
        <Image
          src={record}
          alt="Vinyl record"
          draggable={false}
          radius="50%"
          style={{ boxShadow: 'var(--mantine-shadow-md)' }}
        />
      </Tilt.Layer>

      <Tilt.Layer depth={1} w="62.5%">
        <Image
          src={sleeve}
          alt="Parallax by Night Signals"
          draggable={false}
          radius={2}
          style={{ boxShadow: 'var(--mantine-shadow-lg)' }}
        />
      </Tilt.Layer>
    </Tilt>
  );
}

export const layers: MantineDemo = {
  type: 'code',
  component: Demo,
  code: [
    { fileName: 'Demo.tsx', code, language: 'tsx' },
    { fileName: 'record.svg', code: recordSvg, language: 'html' },
    { fileName: 'sleeve.svg', code: sleeveSvg, language: 'html' },
  ],
  centered: true,
};

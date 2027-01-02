import { Box } from '@mantine/core';
import { clamp, useReducedMotion, useTilt } from '@mantine/hooks';
import { MantineDemo } from '@mantinex/demo';
import { Album, albumCode } from '../../../shared/tilt/Album';
import { recordSvg, sleeveSvg } from '../../../shared/tilt/album-art';

const code = `
import { Box } from '@mantine/core';
import { clamp, useReducedMotion, useTilt } from '@mantine/hooks';
import { Album } from './Album';

function Demo() {
  const { ref, roll, tilt } = useTilt<HTMLDivElement>({ trackWindow: true });
  const degrees = useReducedMotion() ? 0 : 24;
  const rotateX = clamp(roll, -0.5, 0.5) * degrees;
  const rotateY = clamp(tilt, -0.5, 0.5) * degrees;

  return (
    <Box ref={ref} w={400} maw="100%" my="lg" style={{ perspective: 1000 }}>
      <Box
        style={{
          transform: \`rotateX(\${rotateX}deg) rotateY(\${rotateY}deg)\`,
          transition: 'transform 150ms ease-out',
        }}
      >
        <Album />
      </Box>
    </Box>
  );
}
`;

function Demo() {
  const { ref, roll, tilt } = useTilt<HTMLDivElement>({ trackWindow: true });
  const degrees = useReducedMotion() ? 0 : 24;
  const rotateX = clamp(roll, -0.5, 0.5) * degrees;
  const rotateY = clamp(tilt, -0.5, 0.5) * degrees;

  return (
    <Box ref={ref} w={400} maw="100%" my="lg" style={{ perspective: 1000 }}>
      <Box
        style={{
          transform: `rotateX(${rotateX}deg) rotateY(${rotateY}deg)`,
          transition: 'transform 150ms ease-out',
        }}
      >
        <Album />
      </Box>
    </Box>
  );
}

export const page: MantineDemo = {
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

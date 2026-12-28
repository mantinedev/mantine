import { Box, Image } from '@mantine/core';
import { record, sleeve } from './album-art';

export function Album() {
  return (
    <Box pos="relative" dir="ltr">
      <Image
        src={record}
        alt="Vinyl record"
        draggable={false}
        pos="absolute"
        top="2%"
        right={0}
        w="60%"
        radius="50%"
        style={{ boxShadow: 'var(--mantine-shadow-md)' }}
      />
      <Image
        src={sleeve}
        alt="Parallax by Night Signals"
        draggable={false}
        pos="relative"
        w="62.5%"
        radius={2}
        style={{ boxShadow: 'var(--mantine-shadow-lg)' }}
      />
    </Box>
  );
}

export const albumCode = `
import { Box, Image } from '@mantine/core';
import record from './record.svg';
import sleeve from './sleeve.svg';

export function Album() {
  return (
    <Box pos="relative" dir="ltr">
      <Image
        src={record}
        alt="Vinyl record"
        draggable={false}
        pos="absolute"
        top="2%"
        right={0}
        w="60%"
        radius="50%"
        style={{ boxShadow: 'var(--mantine-shadow-md)' }}
      />
      <Image
        src={sleeve}
        alt="Parallax by Night Signals"
        draggable={false}
        pos="relative"
        w="62.5%"
        radius={2}
        style={{ boxShadow: 'var(--mantine-shadow-lg)' }}
      />
    </Box>
  );
}
`;

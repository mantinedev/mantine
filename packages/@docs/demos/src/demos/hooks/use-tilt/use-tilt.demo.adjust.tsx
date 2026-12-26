import { MantineDemo } from '@mantinex/demo';
import { creditCardSvg } from '../../../shared/tilt/credit-card';
import { CardWithValues } from './_card-with-values';

const code = `
import { Box, Group, Image, Stack } from '@mantine/core';
import { useReducedMotion, useTilt } from '@mantine/hooks';
import creditCard from './credit-card.svg';

function Demo() {
  const { ref, roll, tilt, source } = useTilt<HTMLDivElement>({
    mouseRollAdjust: (value) => -value * 1.6,
    mouseTiltAdjust: (value) => -value * 1.6,
  });
  const degrees = useReducedMotion() ? 0 : 20;

  return (
    <Stack w={360} maw="100%" my="md" gap="lg">
      <Box ref={ref} style={{ perspective: 800 }}>
        <Image
          src={creditCard}
          alt="Mantine credit card"
          draggable={false}
          radius="lg"
          style={{
            boxShadow: 'var(--mantine-shadow-lg)',
            transform: \`rotateX(\${roll * degrees}deg) rotateY(\${tilt * degrees}deg)\`,
            transition: 'transform 100ms ease-out',
            pointerEvents: 'none',
          }}
        />
      </Box>
      <Group justify="center" fz="sm" dir="ltr">
        <span>roll: {roll.toFixed(2)}</span>
        <span>tilt: {tilt.toFixed(2)}</span>
        <span>source: {source}</span>
      </Group>
    </Stack>
  );
}
`;

function Demo() {
  return (
    <CardWithValues
      mouseRollAdjust={(value) => -value * 1.6}
      mouseTiltAdjust={(value) => -value * 1.6}
    />
  );
}

export const adjust: MantineDemo = {
  type: 'code',
  component: Demo,
  code: [
    { fileName: 'Demo.tsx', code, language: 'tsx' },
    { fileName: 'credit-card.svg', code: creditCardSvg, language: 'html' },
  ],
  centered: true,
};

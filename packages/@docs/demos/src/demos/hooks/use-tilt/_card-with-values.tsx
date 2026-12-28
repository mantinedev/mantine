import { Box, Group, Image, Stack } from '@mantine/core';
import { useReducedMotion, useTilt, UseTiltOptions } from '@mantine/hooks';
import { creditCard } from '../../../shared/tilt/credit-card';

export function CardWithValues(options: UseTiltOptions) {
  const { ref, roll, tilt, source } = useTilt<HTMLDivElement>(options);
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
            transform: `rotateX(${roll * degrees}deg) rotateY(${tilt * degrees}deg)`,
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

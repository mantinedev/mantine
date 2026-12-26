import { Box, Image } from '@mantine/core';
import { useReducedMotion, useTilt } from '@mantine/hooks';
import { MantineDemo } from '@mantinex/demo';
import { creditCard, creditCardSvg } from '../../../shared/tilt/credit-card';

const code = `
import { Box, Image } from '@mantine/core';
import { useReducedMotion, useTilt } from '@mantine/hooks';
import creditCard from './credit-card.svg';

function Demo() {
  const { ref, roll, tilt } = useTilt<HTMLDivElement>();
  const reduceMotion = useReducedMotion();
  const isNeutral = roll === 0 && tilt === 0;
  const transition = \`transform \${isNeutral ? 300 : 150}ms ease-out\`;

  return (
    <Box ref={ref} w={360} maw="100%" my="md" style={{ perspective: 1000 }}>
      <Box
        pos="relative"
        bdrs="lg"
        style={{
          overflow: 'hidden',
          pointerEvents: 'none',
          boxShadow: 'var(--mantine-shadow-lg)',
          transform: reduceMotion ? 'none' : \`rotateX(\${roll * 30}deg) rotateY(\${tilt * 30}deg)\`,
          transition,
        }}
      >
        <Image src={creditCard} alt="Mantine credit card" draggable={false} />
        <Box
          pos="absolute"
          inset={0}
          style={{
            background: 'radial-gradient(circle, rgba(255, 255, 255, 0.45), transparent 55%)',
            transform: reduceMotion ? 'none' : \`translate(\${tilt * 55}%, \${-roll * 55}%)\`,
            transition,
          }}
        />
      </Box>
    </Box>
  );
}
`;

function Demo() {
  const { ref, roll, tilt } = useTilt<HTMLDivElement>();
  const reduceMotion = useReducedMotion();
  const isNeutral = roll === 0 && tilt === 0;
  const transition = `transform ${isNeutral ? 300 : 150}ms ease-out`;

  return (
    <Box ref={ref} w={360} maw="100%" my="md" style={{ perspective: 1000 }}>
      <Box
        pos="relative"
        bdrs="lg"
        style={{
          overflow: 'hidden',
          pointerEvents: 'none',
          boxShadow: 'var(--mantine-shadow-lg)',
          transform: reduceMotion ? 'none' : `rotateX(${roll * 30}deg) rotateY(${tilt * 30}deg)`,
          transition,
        }}
      >
        <Image src={creditCard} alt="Mantine credit card" draggable={false} />
        <Box
          pos="absolute"
          inset={0}
          style={{
            background: 'radial-gradient(circle, rgba(255, 255, 255, 0.45), transparent 55%)',
            transform: reduceMotion ? 'none' : `translate(${tilt * 55}%, ${-roll * 55}%)`,
            transition,
          }}
        />
      </Box>
    </Box>
  );
}

export const card: MantineDemo = {
  type: 'code',
  component: Demo,
  code: [
    { fileName: 'Demo.tsx', code, language: 'tsx' },
    { fileName: 'credit-card.svg', code: creditCardSvg, language: 'html' },
  ],
  centered: true,
};

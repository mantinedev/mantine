import { MantineDemo } from '@mantinex/demo';
import { creditCardSvg } from '../../../shared/tilt/credit-card';
import { CreditCardDemo } from './_credit-card';

const code = `
import { Image, Tilt } from '@mantine/core';
import creditCard from './credit-card.svg';

function Demo() {
  return (
    <Tilt w={360} maw="100%" my="md" radius="lg">
      <Image
        src={creditCard}
        alt="Mantine credit card"
        draggable={false}
        radius="lg"
        style={{ boxShadow: 'var(--mantine-shadow-lg)' }}
      />
    </Tilt>
  );
}
`;

export const usage: MantineDemo = {
  type: 'code',
  component: CreditCardDemo,
  code: [
    { fileName: 'Demo.tsx', code, language: 'tsx' },
    { fileName: 'credit-card.svg', code: creditCardSvg, language: 'html' },
  ],
  centered: true,
};

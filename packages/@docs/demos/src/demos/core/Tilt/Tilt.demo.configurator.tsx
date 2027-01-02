import { MantineDemo } from '@mantinex/demo';
import { creditCardSvg } from '../../../shared/tilt/credit-card';
import { CreditCardDemo } from './_credit-card';

const code = `
import { Image, Tilt } from '@mantine/core';
import creditCard from './credit-card.svg';

function Demo() {
  return (
    <Tilt w={360} maw="100%" my="md" radius="lg"{{props}}>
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

export const configurator: MantineDemo = {
  type: 'configurator',
  component: CreditCardDemo,
  code: [
    { fileName: 'Demo.tsx', code, language: 'tsx' },
    { fileName: 'credit-card.svg', code: creditCardSvg, language: 'html' },
  ],
  centered: true,
  controls: [
    { prop: 'maxRotate', type: 'number', initialValue: 15, min: 0, max: 40, libraryValue: 15 },
    {
      prop: 'perspective',
      type: 'number',
      initialValue: 1000,
      min: 200,
      max: 2000,
      step: 50,
      libraryValue: 1000,
    },
    { prop: 'withGlare', type: 'boolean', initialValue: true, libraryValue: false },
    { prop: 'resetOnLeave', type: 'boolean', initialValue: true, libraryValue: true },
    { prop: 'trackWindow', type: 'boolean', initialValue: false, libraryValue: false },
  ],
};

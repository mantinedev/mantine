import { Image, Tilt, TiltProps } from '@mantine/core';
import { creditCard } from '../../../shared/tilt/credit-card';

export function CreditCardDemo(props: TiltProps) {
  return (
    <Tilt w={360} maw="100%" my="md" radius="lg" {...props}>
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

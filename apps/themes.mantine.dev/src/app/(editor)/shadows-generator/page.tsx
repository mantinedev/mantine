import type { Metadata } from 'next';
import { ShadowsGenerator } from '@/components/ShadowsGenerator';

export const metadata: Metadata = {
  title: 'Mantine shadows generator',
  description:
    'Generate theme.shadows for Mantine with adjustable opacity, blur, elevation and layers, then edit every shadow layer by hand',
};

export default function ShadowsGeneratorPage() {
  return <ShadowsGenerator />;
}

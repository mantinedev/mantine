import type { Metadata } from 'next';
import { ShadowsGenerator } from '@/components/ShadowsGenerator';

export const metadata: Metadata = {
  title: 'Mantine shadows generator',
  description:
    'Generate theme.shadows for Mantine from presets with adjustable opacity, blur, elevation and layers',
};

export default function ShadowsGeneratorPage() {
  return <ShadowsGenerator />;
}

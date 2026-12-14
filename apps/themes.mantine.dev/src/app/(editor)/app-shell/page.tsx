import type { Metadata } from 'next';
import { AppShellDesigner } from '@/components/AppShellDesigner/AppShellDesigner';

export const metadata: Metadata = {
  title: 'Mantine Layout designer',
  description: 'Design a responsive Mantine AppShell layout and copy the React component.',
};

export default function AppShellPage() {
  return <AppShellDesigner />;
}

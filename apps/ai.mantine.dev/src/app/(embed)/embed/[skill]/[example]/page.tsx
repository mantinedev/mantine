import type { Metadata } from 'next';
import { EmbeddedExample } from '@/components/EmbeddedExample';
import { getEmbeddedExampleRoutes, toExampleTitle } from '@/examples/routes';

interface EmbedRouteProps {
  params: Promise<{ skill: string; example: string }>;
}

export const dynamicParams = false;

export function generateStaticParams() {
  return getEmbeddedExampleRoutes();
}

export async function generateMetadata({ params }: EmbedRouteProps): Promise<Metadata> {
  const { example } = await params;
  return { title: `${toExampleTitle(example)} | Mantine for AI agents` };
}

export default async function EmbedRoute({ params }: EmbedRouteProps) {
  const { skill, example } = await params;
  return <EmbeddedExample skill={skill} example={example} />;
}

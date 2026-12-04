import { Anchor, Box, Breadcrumbs, BreadcrumbsProps } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';

const code = (props: string) => `
import { Anchor, Box, Breadcrumbs } from '@mantine/core';

function Demo() {
  return (
    <Box w={340} maw="100%" py={4} style={{ resize: 'horizontal', overflow: 'auto' }}>
      <Breadcrumbs collapse${props}>
        <Anchor href="/">Mantine</Anchor>
        <Anchor href="/core/package/">Components</Anchor>
        <Anchor href="/core/breadcrumbs/">Breadcrumbs</Anchor>
        <span aria-current="page">Collapsing items</span>
      </Breadcrumbs>
    </Box>
  );
}
`;

function Demo(props: Pick<BreadcrumbsProps, 'collapseFrom' | 'minVisibleItems'>) {
  return (
    <Box w={340} maw="100%" py={4} style={{ resize: 'horizontal', overflow: 'auto' }}>
      <Breadcrumbs collapse {...props}>
        <Anchor href="/">Mantine</Anchor>
        <Anchor href="/core/package/">Components</Anchor>
        <Anchor href="/core/breadcrumbs/">Breadcrumbs</Anchor>
        <span aria-current="page">Collapsing items</span>
      </Breadcrumbs>
    </Box>
  );
}

export const collapse: MantineDemo = {
  type: 'code',
  component: Demo,
  code: code(''),
};

export const collapseFrom: MantineDemo = {
  type: 'code',
  component: () => <Demo collapseFrom="end" minVisibleItems={1} />,
  code: code(' collapseFrom="end" minVisibleItems={1}'),
};

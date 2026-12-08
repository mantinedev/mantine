import { useState } from 'react';
import { Box } from '../../core';
import { Anchor } from '../Anchor';
import { Text } from '../Text';
import { Breadcrumbs, BreadcrumbsProps } from './Breadcrumbs';

export default { title: 'Breadcrumbs' };

export function Usage() {
  return (
    <div style={{ padding: 40 }}>
      <Breadcrumbs>
        <Anchor>Link 1</Anchor>
        <Anchor>Link 2</Anchor>
        <Anchor>Link 3</Anchor>
      </Breadcrumbs>
    </div>
  );
}

const trail = ['Workspace', 'Projects', 'Design system', 'Components', 'Navigation', 'Breadcrumbs'];

function ResizableTrail(props: Omit<BreadcrumbsProps, 'children'>) {
  const [width, setWidth] = useState(360);

  return (
    <Box p="xl">
      <label>
        Container width: {width}px
        <input
          type="range"
          min={64}
          max={800}
          value={width}
          onChange={(event) => setWidth(event.currentTarget.valueAsNumber)}
          style={{ display: 'block', width: 300, maxWidth: '100%' }}
        />
      </label>

      <Box mt="lg" w={width} maw="100%" p="xs" bd="1px solid var(--mantine-color-default-border)">
        <Breadcrumbs collapse {...props}>
          {trail.map((label, index) =>
            index === trail.length - 1 ? (
              <Text key={label} span aria-current="page">
                {label}
              </Text>
            ) : (
              <Anchor key={label} href={`#${label.toLowerCase().replaceAll(' ', '-')}`}>
                {label}
              </Anchor>
            )
          )}
        </Breadcrumbs>
      </Box>
    </Box>
  );
}

export function CollapseFromStart() {
  return <ResizableTrail />;
}

export function CollapseFromEnd() {
  return <ResizableTrail collapseFrom="end" />;
}

export function MinimumVisibleItems() {
  return <ResizableTrail minVisibleItems={2} />;
}

export function CustomOverflow() {
  return (
    <ResizableTrail
      separator="›"
      separatorMargin="sm"
      overflowButtonProps={{ variant: 'light', color: 'teal', 'aria-label': 'Show parent pages' }}
      menuProps={{ withArrow: true, shadow: 'md' }}
    />
  );
}

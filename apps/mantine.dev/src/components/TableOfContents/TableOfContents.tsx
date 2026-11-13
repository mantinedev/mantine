import { useRouter } from 'next/router';
import { Box, ScrollArea, Space, Text } from '@mantine/core';
import { useScrollSpy } from '@mantine/hooks';
import { Frontmatter } from '@/types';
import { TableOfContentsActions } from './TableOfContentsActions';
import classes from './TableOfContents.module.css';

interface TableOfContentsProps {
  withTabs: boolean;
  meta: Frontmatter;
}

export function TableOfContents({ withTabs, meta }: TableOfContentsProps) {
  const router = useRouter();
  const spy = useScrollSpy({
    selector: '#mdx [data-heading]',
    getDepth: (element) => Number(element.getAttribute('data-order')),
    getValue: (element) => element.getAttribute('data-heading') || '',
  });

  const filteredHeadings = spy.data.filter((heading) => heading.depth > 1);

  const items = filteredHeadings.map((heading, index) => (
    <Text
      key={heading.id}
      component="a"
      className={classes.link}
      mod={{ active: spy.active === index }}
      href={`#${heading.id}`}
      __vars={{ '--toc-link-offset': `${heading.depth - 1}` }}
      onClick={(event) => {
        event.preventDefault();
        router.replace(`${router.pathname}#${heading.id}`);
      }}
    >
      {heading.value}
    </Text>
  ));

  return (
    <Box component="nav" mod={{ 'with-tabs': withTabs }} className={classes.wrapper}>
      <div className={classes.inner}>
        <div>
          {items.length > 0 && <Text className={classes.title}>Table of contents</Text>}
          <ScrollArea.Autosize mah="calc(100vh - 172px)" type="never">
            {items.length > 0 && <div className={classes.items}>{items}</div>}
            <TableOfContentsActions key={meta.slug} meta={meta} />
            <Space h="xl" />
          </ScrollArea.Autosize>
        </div>
      </div>
    </Box>
  );
}

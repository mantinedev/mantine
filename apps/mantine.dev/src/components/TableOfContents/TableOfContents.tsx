import { useRouter } from 'next/router';
import {
  Box,
  ScrollArea,
  Space,
  TableOfContents as MantineTableOfContents,
  Text,
} from '@mantine/core';
import { Frontmatter } from '@/types';
import { TableOfContentsActions } from './TableOfContentsActions';
import classes from './TableOfContents.module.css';

interface TableOfContentsProps {
  withTabs: boolean;
  meta: Frontmatter;
}

export function TableOfContents({ withTabs, meta }: TableOfContentsProps) {
  const router = useRouter();

  return (
    <Box component="nav" mod={{ 'with-tabs': withTabs }} className={classes.wrapper}>
      <div className={classes.inner}>
        <div>
          <Text className={classes.title}>Table of contents</Text>
          <ScrollArea.Autosize mah="calc(100vh - 172px)" type="never">
            <MantineTableOfContents
              key={meta.slug}
              className={classes.items}
              classNames={{ control: classes.link }}
              scrollSpyOptions={{
                selector: '#mdx [data-heading][data-order]:not([data-order="1"])',
                getDepth: (element) => Number(element.dataset.order),
                getValue: (element) => element.dataset.heading || '',
              }}
              getControlProps={({ data }) => ({
                component: 'a',
                href: `#${data.id}`,
                children: data.value,
                onClick: (event) => {
                  if (!event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
                    event.preventDefault();
                    router.replace(`${router.pathname}#${data.id}`);
                  }
                },
              })}
            />
            <TableOfContentsActions key={meta.slug} meta={meta} />
            <Space h="xl" />
          </ScrollArea.Autosize>
        </div>
      </div>
    </Box>
  );
}

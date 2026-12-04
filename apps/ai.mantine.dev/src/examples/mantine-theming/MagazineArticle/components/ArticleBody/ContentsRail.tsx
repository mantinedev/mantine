import { TableOfContents } from '@mantine/core';
import { contents } from '../../data/article';
import classes from './ArticleBody.module.css';

/** Sections of the article; follows the scroll on wide screens */
export function ContentsRail() {
  return (
    <aside className={classes.rail} aria-labelledby="contents-title" data-print="hide">
      <div className={classes.railInner}>
        <p className={classes.railTitle} id="contents-title">
          In this article
        </p>
        <TableOfContents
          component="nav"
          aria-labelledby="contents-title"
          initialData={contents.map((item) => ({
            depth: item.type === 'h2' ? 2 : 3,
            value: item.text,
            id: item.id,
          }))}
          scrollSpyOptions={{ selector: '[data-toc-heading]', offset: 120 }}
          getControlProps={({ data, active }) => ({
            component: 'a',
            href: `#${data.id}`,
            children: data.value,
            'aria-current': active ? 'location' : undefined,
          })}
        />
      </div>
    </aside>
  );
}

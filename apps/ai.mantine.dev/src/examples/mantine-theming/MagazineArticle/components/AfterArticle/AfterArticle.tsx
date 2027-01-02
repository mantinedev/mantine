import { Divider } from '@mantine/core';
import { AuthorBio } from './AuthorBio';
import { Newsletter } from './Newsletter';
import { RelatedArticles } from './RelatedArticles';
import { ShareBar } from './ShareBar';
import classes from './AfterArticle.module.css';

export function AfterArticle() {
  return (
    <div className={classes.root} data-print="hide">
      <div className={classes.narrow}>
        <AuthorBio />
        <Divider my="lg" />
        <ShareBar />
      </div>
      <RelatedArticles />
      <div className={classes.narrow}>
        <Newsletter />
      </div>
    </div>
  );
}

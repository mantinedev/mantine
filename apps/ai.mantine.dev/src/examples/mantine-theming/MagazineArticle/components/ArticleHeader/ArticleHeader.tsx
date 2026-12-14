import type { Ref } from 'react';
import { Avatar, Title } from '@mantine/core';
import { article, readingMinutes } from '../../data/article';
import { photoUrl } from '../../data/photos';
import { formatDate } from '../../utils/format';
import { Figure } from '../Figure/Figure';
import classes from './ArticleHeader.module.css';

interface ArticleHeaderProps {
  titleRef: Ref<HTMLHeadingElement>;
}

export function ArticleHeader({ titleRef }: ArticleHeaderProps) {
  const { author } = article;

  return (
    <header className={classes.root}>
      <div className={classes.text}>
        <p className={classes.kicker}>
          <a href="#" onClick={(event) => event.preventDefault()} className={classes.section}>
            {article.section}
          </a>
          <span className={classes.issue}>Issue {article.issueNumber}</span>
        </p>

        <Title order={1} id="article-title" className={classes.title} ref={titleRef}>
          {article.title}
        </Title>

        <p className={classes.standfirst}>{article.standfirst}</p>

        <div className={classes.byline}>
          <Avatar
            src={photoUrl(author.photo, 160)}
            name={author.name}
            color="initials"
            size={48}
            alt=""
          />
          <div className={classes.bylineText}>
            <p className={classes.author}>
              By <a href="#author">{author.name}</a>
            </p>
            <p className={classes.meta}>
              <time dateTime={article.publishedAt.toISOString().slice(0, 10)}>
                {formatDate(article.publishedAt)}
              </time>
              <span aria-hidden> · </span>
              <span className={classes.nowrap}>{readingMinutes}&nbsp;min read</span>
            </p>
          </div>
        </div>
      </div>

      <div className={classes.lead}>
        <Figure
          photo={article.leadPhoto}
          caption={article.leadCaption}
          layout="lead"
          sizes="(min-width: 1280px) 1200px, 100vw"
          priority
        />
      </div>
    </header>
  );
}

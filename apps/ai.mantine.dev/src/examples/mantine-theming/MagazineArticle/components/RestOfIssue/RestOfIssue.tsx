import { Title } from '@mantine/core';
import { article, currentIssueArticles } from '../../data/article';
import { issue } from '../../data/issue';
import classes from './RestOfIssue.module.css';

export function RestOfIssue() {
  const others = currentIssueArticles.filter((item) => item.id !== article.id);

  return (
    <section className={classes.root} aria-labelledby="issue-title" data-print="hide">
      <div className={classes.inner}>
        <header className={classes.header}>
          <p className={classes.eyebrow}>
            Also in issue {issue.number} · {issue.season}
          </p>
          <Title order={2} id="issue-title" className={classes.title}>
            {issue.theme}
          </Title>
        </header>

        <ol className={classes.list}>
          {others.map((item) => (
            <li key={item.id}>
              <a href="#" className={classes.row} onClick={(event) => event.preventDefault()}>
                <span className={classes.section}>{item.section}</span>
                <span className={classes.main}>
                  <span className={classes.articleTitle}>{item.title}</span>
                  <span className={classes.dek}>{item.dek}</span>
                  <span className={classes.byline}>{item.author}</span>
                </span>
                <span className={classes.time}>{item.readingMinutes}&nbsp;min</span>
              </a>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

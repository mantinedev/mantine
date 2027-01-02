import { Image, Title } from '@mantine/core';
import { relatedArticles } from '../../data/issue';
import { photoSrcSet, photoUrl } from '../../data/photos';
import classes from './AfterArticle.module.css';

export function RelatedArticles() {
  return (
    <section className={classes.related} aria-labelledby="related-title">
      <Title order={2} id="related-title" className={classes.sectionTitle}>
        From earlier issues
      </Title>
      <ul className={classes.relatedList}>
        {relatedArticles.map((item) => (
          <li key={item.id}>
            <a href="#" className={classes.card} onClick={(event) => event.preventDefault()}>
              <Image
                src={photoUrl(item.photo, 600)}
                srcSet={photoSrcSet(item.photo, [300, 600, 900])}
                sizes="(min-width: 48em) 320px, 112px"
                alt=""
                width={600}
                height={400}
                loading="lazy"
                className={classes.cardImage}
              />
              <div className={classes.cardText}>
                <span className={classes.kicker}>{item.section}</span>
                <span className={classes.cardTitle}>{item.title}</span>
                <span className={classes.cardMeta}>
                  Issue {item.issueNumber} · {item.season}
                </span>
              </div>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}

import { Anchor, Avatar, Text, Title } from '@mantine/core';
import { article } from '../../data/article';
import { photoUrl } from '../../data/photos';
import classes from './AfterArticle.module.css';

export function AuthorBio() {
  const { author } = article;

  return (
    <section className={classes.author} id="author" aria-labelledby="author-title">
      <Avatar
        src={photoUrl(author.photo, 200)}
        name={author.name}
        color="initials"
        size={72}
        alt=""
      />
      <div>
        <p className={classes.label}>About the author</p>
        <Title order={2} id="author-title" className={classes.authorName}>
          {author.name}
        </Title>
        <Text className={classes.bio}>{author.bio}</Text>
        <Anchor
          href="#"
          size="sm"
          mt="xs"
          display="inline-block"
          onClick={(event) => event.preventDefault()}
        >
          More from {author.name}
        </Anchor>
      </div>
    </section>
  );
}

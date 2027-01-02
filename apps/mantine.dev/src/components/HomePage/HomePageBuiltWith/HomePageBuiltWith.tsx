import { ArrowSquareOutIcon, StarIcon } from '@phosphor-icons/react';
import { Image, Text, VisuallyHidden } from '@mantine/core';
import { HomePageContainer } from '../shared/HomePageContainer/HomePageContainer';
import { HomePageDescription } from '../shared/HomePageDescription/HomePageDescription';
import { HomePageTitle } from '../shared/HomePageTitle/HomePageTitle';
import { projects, projectsStarsUpdatedAt } from './projects-data';
import classes from './HomePageBuiltWith.module.css';

export function HomePageBuiltWith() {
  const items = projects.map((project) => (
    <li key={project.repository}>
      <a
        href={`https://github.com/${project.repository}`}
        target="_blank"
        rel="noreferrer"
        className={classes.project}
      >
        <Image
          src={`/images/built-with-mantine/${project.logo}`}
          alt=""
          width={48}
          height={48}
          loading="lazy"
          className={classes.logo}
        />
        <div className={classes.details}>
          <div className={classes.projectHeader}>
            <Text component="h3" className={classes.name}>
              {project.name}
            </Text>
            <ArrowSquareOutIcon size={16} className={classes.externalIcon} aria-hidden />
          </div>
          <Text className={classes.description}>{project.description}</Text>
          <span className={classes.stars}>
            <StarIcon size={14} weight="fill" className={classes.starIcon} aria-hidden />
            <span aria-hidden>{(project.stars / 1000).toFixed(1)}k</span>
            <VisuallyHidden>{project.stars} GitHub stars</VisuallyHidden>
          </span>
        </div>
      </a>
    </li>
  ));

  return (
    <section className={classes.root} aria-labelledby="built-with-mantine-title">
      <HomePageContainer>
        <HomePageTitle order={2} id="built-with-mantine-title">
          Built with Mantine
        </HomePageTitle>
        <HomePageDescription>
          Apps built with Mantine. Ordered by GitHub stars. Counts as of{' '}
          <time dateTime={projectsStarsUpdatedAt}>November 14, 2026</time>.
        </HomePageDescription>
        <ul className={classes.projects}>{items}</ul>
      </HomePageContainer>
    </section>
  );
}

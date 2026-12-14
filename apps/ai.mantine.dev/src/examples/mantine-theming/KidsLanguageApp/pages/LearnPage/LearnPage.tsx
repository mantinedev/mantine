import { Avatar, Text, Title } from '@mantine/core';
import { BadgesCard } from '../../components/BadgesCard/BadgesCard';
import { CoursePath } from '../../components/CoursePath/CoursePath';
import { DailyGoal } from '../../components/DailyGoal/DailyGoal';
import { LeaderboardCard } from '../../components/LeaderboardCard/LeaderboardCard';
import { TodayLesson } from '../../components/TodayLesson/TodayLesson';
import { CHILD, levelOf } from '../../data/profile';
import { useApp } from '../../state/app-state';
import classes from './LearnPage.module.css';

function greeting() {
  const hour = new Date().getHours();
  if (hour < 12) {
    return 'Buenos días';
  }
  if (hour < 19) {
    return 'Buenas tardes';
  }
  return 'Buenas noches';
}

export function LearnPage() {
  const { state } = useApp();
  const { level, toNext } = levelOf(state.xp);

  return (
    <div className={classes.layout}>
      <header className={classes.greeting}>
        <Avatar color={CHILD.avatarColor} size={64} className={classes.avatar}>
          <span className="emoji" aria-hidden>
            {CHILD.avatar}
          </span>
        </Avatar>
        <div className={classes.greetingText}>
          <Title order={1} className={classes.title}>
            ¡{greeting()}, {CHILD.name}!
          </Title>
          <Text size="sm">
            Level {level} in {CHILD.language} · {toNext} XP to level {level + 1}
          </Text>
        </div>
      </header>

      <div className={classes.today}>
        <TodayLesson />
      </div>

      <section className={classes.path} aria-labelledby="course-title">
        <Title order={2} id="course-title" className={classes.sectionTitle}>
          Your {CHILD.language} path
        </Title>
        <CoursePath />
      </section>

      <aside className={classes.side}>
        <div className={classes.goal}>
          <DailyGoal />
        </div>
        <div className={classes.badges}>
          <BadgesCard />
        </div>
        <div className={classes.leaders}>
          <LeaderboardCard />
        </div>
      </aside>
    </div>
  );
}

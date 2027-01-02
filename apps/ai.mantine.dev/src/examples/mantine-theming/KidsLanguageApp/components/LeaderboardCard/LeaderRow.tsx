import { Avatar, Text } from '@mantine/core';
import classes from './LeaderRow.module.css';

export interface LeaderEntry {
  id: string;
  name: string;
  avatar: string;
  color: string;
  weekXp: number;
  rank: number;
  isMe: boolean;
}

const MEDALS = ['🥇', '🥈', '🥉'];

export function LeaderRow({ entry }: { entry: LeaderEntry }) {
  return (
    <div className={classes.row} data-me={entry.isMe || undefined}>
      <span className={classes.rank} aria-label={`Place ${entry.rank}`}>
        {entry.rank <= 3 ? <span className="emoji">{MEDALS[entry.rank - 1]}</span> : entry.rank}
      </span>
      <Avatar color={entry.color} size={40} className={classes.avatar}>
        <span className="emoji" aria-hidden>
          {entry.avatar}
        </span>
      </Avatar>
      <Text className={classes.name} truncate>
        {entry.isMe ? `${entry.name} (you)` : entry.name}
      </Text>
      <Text className={classes.xp}>{entry.weekXp}&nbsp;XP</Text>
    </div>
  );
}

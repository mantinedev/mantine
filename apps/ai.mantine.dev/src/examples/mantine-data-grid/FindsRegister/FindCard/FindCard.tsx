import { Text } from '@mantine/core';
import { FindActions } from '../FindActions';
import { Find } from '../types';
import { capitalize, formatWeight } from '../utils';
import classes from './FindCard.module.css';

export function FindCard({ find }: { find: Find }) {
  return (
    <div className={classes.root}>
      <div className={classes.body}>
        <Text fw={500}>{find.number}</Text>
        <Text size="sm">{capitalize(find.material)}</Text>
        <Text size="sm">{find.description}</Text>
      </div>
      <div className={classes.side}>
        <Text size="sm" className={classes.weight}>
          {formatWeight(find.weight)}
        </Text>
        <FindActions find={find} />
      </div>
    </div>
  );
}

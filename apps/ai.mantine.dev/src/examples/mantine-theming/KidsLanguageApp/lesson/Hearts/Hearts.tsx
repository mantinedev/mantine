import { IconHeartFilled } from '@tabler/icons-react';
import classes from './Hearts.module.css';

export function Hearts({ value, max }: { value: number; max: number }) {
  return (
    <div className={classes.root} role="img" aria-label={`${value} of ${max} hearts left`}>
      {Array.from({ length: max }, (_, index) => (
        <IconHeartFilled
          key={index}
          size={28}
          className={classes.heart}
          data-lost={index >= value || undefined}
          aria-hidden
        />
      ))}
    </div>
  );
}

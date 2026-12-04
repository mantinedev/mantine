import classes from './TypingIndicator.module.css';

export function TypingIndicator() {
  return (
    <div className={classes.root} role="status" aria-label="Atlas is typing">
      <span className={classes.dot} />
      <span className={classes.dot} />
      <span className={classes.dot} />
    </div>
  );
}

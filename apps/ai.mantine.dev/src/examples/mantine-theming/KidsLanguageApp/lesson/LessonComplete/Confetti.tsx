import classes from './Confetti.module.css';

const PIECES = 36;

/** A short burst of falling paper pieces, hidden when the user prefers reduced motion */
export function Confetti() {
  return (
    <div className={classes.root} aria-hidden>
      {Array.from({ length: PIECES }, (_, index) => (
        <span
          key={index}
          className={classes.piece}
          data-color={index % 5}
          data-lane={index % 12}
          data-delay={index % 6}
        />
      ))}
    </div>
  );
}

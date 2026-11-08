import classes from './Logo.module.css';

interface LogoProps {
  size?: 'sm' | 'lg';
}

/** Margins wordmark: the name set in the display serif, with a brick red bar in the left margin */
export function Logo({ size = 'lg' }: LogoProps) {
  return (
    <span className={classes.root} data-size={size}>
      <span className={classes.bar} aria-hidden />
      Margins
    </span>
  );
}

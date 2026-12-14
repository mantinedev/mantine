import classes from './Logo.module.css';

interface LogoProps {
  compact?: boolean;
}

export function Logo({ compact }: LogoProps) {
  return (
    <a
      className={classes.root}
      data-compact={compact || undefined}
      href="#top"
      aria-label="Northbound, back to top"
    >
      <svg viewBox="0 0 34 34" aria-hidden="true">
        <rect x="1" y="1" width="32" height="32" rx="9" fill="var(--sw-route-on)" />
        <path
          d="M9 25V10l8 10V10M17 25l8-15v15"
          fill="none"
          stroke="var(--sw-band)"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span className={classes.text}>Northbound</span>
    </a>
  );
}

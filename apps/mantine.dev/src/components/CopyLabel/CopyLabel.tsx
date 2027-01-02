import classes from './CopyLabel.module.css';

export function CopyLabel({ copied, children }: { copied: boolean; children: string }) {
  return (
    <span className={classes.label} aria-live="polite">
      <span className={classes.text} data-hidden={copied || undefined}>
        {children}
      </span>
      <span className={classes.text} data-hidden={!copied || undefined}>
        Copied
      </span>
    </span>
  );
}

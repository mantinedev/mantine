import { issue } from '../../data/issue';
import { Logo } from '../Logo/Logo';
import classes from './PageFooter.module.css';

const YEAR = new Date().getFullYear();
const LINKS = ['About', 'Back issues', 'Write for us', 'Contact', 'Privacy'];

export function PageFooter() {
  return (
    <footer className={classes.root} data-print="hide">
      <div className={classes.inner}>
        <div>
          <Logo size="sm" />
          <p className={classes.tagline}>
            A quarterly about cities, architecture and the people who live in them. Issue{' '}
            {issue.number}, {issue.season}.
          </p>
        </div>
        <nav aria-label="About Margins" className={classes.links}>
          {LINKS.map((link) => (
            <a key={link} href="#" onClick={(event) => event.preventDefault()}>
              {link}
            </a>
          ))}
        </nav>
      </div>
      <p className={classes.copy}>© {YEAR} Margins</p>
    </footer>
  );
}

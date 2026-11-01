import classes from './Footer.module.css';

const columns = [
  {
    title: 'Get involved',
    links: [
      { label: 'Donate', href: '#donate' },
      { label: 'Volunteer', href: '#volunteer' },
      { label: 'Leave a gift in your will', href: '#' },
    ],
  },
  {
    title: 'About us',
    links: [
      { label: 'Our history', href: '#' },
      { label: 'Trustees and accounts', href: '#' },
      { label: 'Contact', href: '#' },
    ],
  },
];

export function Footer() {
  return (
    <footer className={classes.root}>
      <div className={classes.brand}>
        <a className={classes.logo} href="#">
          Friends of the Union Canal
        </a>
        <p>
          A volunteer charity looking after the canal between Edinburgh and the Falkirk Wheel since
          1987.
        </p>
      </div>
      {columns.map((column) => (
        <div key={column.title}>
          <h4 className={classes.heading}>{column.title}</h4>
          <ul className={classes.links}>
            {column.links.map((link) => (
              <li key={link.label}>
                <a href={link.href}>{link.label}</a>
              </li>
            ))}
          </ul>
        </div>
      ))}
      <p className={classes.credits}>
        Photos from Wikimedia Commons:{' '}
        <a href="https://commons.wikimedia.org/wiki/File:Union_Canal_-_geograph.org.uk_-_8007401.jpg">
          Fountainbridge
        </a>{' '}
        by Richard Webb;{' '}
        <a href="https://commons.wikimedia.org/wiki/File:Boats_on_the_Union_Canal,_Edinburgh_-_geograph.org.uk_-_3540907.jpg">
          Edinburgh Quay
        </a>{' '}
        by John Lord;{' '}
        <a href="https://commons.wikimedia.org/wiki/File:Union_Canal,_Wester_Hailes,_Edinburgh_-_geograph.org.uk_-_5171589.jpg">
          Wester Hailes
        </a>{' '}
        by Clive Nicholson;{' '}
        <a href="https://commons.wikimedia.org/wiki/File:Narrowboat_on_Union_Canal_-_geograph.org.uk_-_7921170.jpg">
          Narrowboat
        </a>{' '}
        by Jim Smillie (all{' '}
        <a href="https://creativecommons.org/licenses/by-sa/2.0/">CC BY-SA 2.0</a>);{' '}
        <a href="https://commons.wikimedia.org/wiki/File:Union_Canal,_Kingsknowe,_Edinburgh.jpg">
          Kingsknowe
        </a>{' '}
        by Rosser1954 (<a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>).
      </p>
      <div className={classes.legal}>
        <span>Scottish charity SC041871</span>
        <span>Registered office: 14 Gilmore Park, Edinburgh</span>
      </div>
    </footer>
  );
}
